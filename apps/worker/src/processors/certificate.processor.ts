import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import fontkit from '@pdf-lib/fontkit';
import { CertificateStatus, MedalType } from '@versport/database';
import { formatThaiDate, QUEUE_NAMES } from '@versport/shared';
import type { Job } from 'bullmq';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PDFDocument, type PDFFont, rgb, StandardFonts } from 'pdf-lib';
import { WorkerPrismaService } from '../infrastructure/worker-prisma.service';

export interface CertificateJobData {
  eventId: string;
  certificateId: string;
  placementId: string;
  athleteId?: string | null;
}

export interface CertificateRenderData {
  verifyCode: string;
  verifyUrl: string;
  institutionName: string;
  eventName: string;
  recipientName: string;
  teamName: string;
  sportName: string;
  divisionName: string;
  rank: number;
  medalType: MedalType;
  issuedAt: Date;
}

/**
 * Zero-Chromium E-Certificate PDF Processor (SRS-IF-SW-04, FR-08.4, Guardrail #1, SRS-ERR-10).
 *
 * Uses `pdf-lib` + `@pdf-lib/fontkit` with embedded Thai TTF fonts (Sarabun/Prompt) — NO Puppeteer!
 * Uploads rendered PDF into the private S3/R2/MinIO bucket and updates `certificates.pdfUrl` idempotently.
 */
@Processor(QUEUE_NAMES.CERTIFICATES)
export class CertificateProcessor extends WorkerHost implements OnModuleDestroy {
  private readonly logger = new Logger(CertificateProcessor.name);
  private readonly s3Client: S3Client;
  private readonly privateBucket: string;
  private readonly appBaseUrl: string;
  private readonly regularFontBytes: Buffer | null;
  private readonly boldFontBytes: Buffer | null;

  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: WorkerPrismaService,
  ) {
    super();

    const endpoint = this.configService.get<string>('S3_ENDPOINT');
    const region = this.configService.get<string>('S3_REGION', 'auto');
    const accessKeyId = this.configService.get<string>('S3_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>('S3_SECRET_ACCESS_KEY');
    const forcePathStyle =
      String(this.configService.get<string>('S3_FORCE_PATH_STYLE', 'true')).toLowerCase() ===
      'true';

    this.privateBucket = this.configService.get<string>('S3_BUCKET_PRIVATE', 'versport-private');
    this.appBaseUrl = this.configService
      .get<string>('APP_BASE_URL', 'http://localhost:3000')
      .replace(/\/+$/, '');

    this.s3Client = new S3Client({
      region,
      endpoint: endpoint || undefined,
      forcePathStyle,
      credentials: accessKeyId && secretAccessKey ? { accessKeyId, secretAccessKey } : undefined,
    });

    const fontsDir = join(process.cwd(), 'assets', 'fonts');
    const regularPath =
      this.configService.get<string>('CERTIFICATE_FONT_REGULAR_PATH') ??
      join(fontsDir, 'Sarabun-Regular.ttf');
    const boldPath =
      this.configService.get<string>('CERTIFICATE_FONT_BOLD_PATH') ??
      join(fontsDir, 'Sarabun-Bold.ttf');

    this.regularFontBytes = existsSync(regularPath) ? readFileSync(regularPath) : null;
    this.boldFontBytes = existsSync(boldPath) ? readFileSync(boldPath) : this.regularFontBytes;

    if (!this.regularFontBytes) {
      this.logger.warn(
        `Thai TTF font not found at ${regularPath}; falling back to Helvetica (install Sarabun-Regular.ttf for full Thai glyph rendering)`,
      );
    }
  }

  onModuleDestroy(): void {
    this.s3Client.destroy();
  }

  async process(job: Job<CertificateJobData>): Promise<void> {
    const { eventId, certificateId } = job.data;

    const cert = await this.prisma.withTenant(eventId, (tx) =>
      tx.certificate.findFirst({
        where: { id: certificateId, eventId },
        include: {
          event: { select: { name: true, institutionName: true } },
          athlete: { select: { fullName: true } },
          placement: {
            include: {
              division: {
                include: { sport: { select: { name: true } } },
              },
              entry: {
                include: { team: { select: { name: true } } },
              },
            },
          },
        },
      }),
    );

    if (!cert) {
      this.logger.warn(`Certificate ${certificateId} not found in event ${eventId}; skipping`);
      return;
    }

    if (cert.status === CertificateStatus.revoked) {
      this.logger.log(`Certificate ${certificateId} is already revoked; skipping PDF render`);
      return;
    }

    // Idempotency guard (SRS-ERR-10)
    if (cert.pdfUrl) {
      this.logger.debug(`Certificate ${certificateId} already has pdfUrl=${cert.pdfUrl}; skipping`);
      return;
    }

    const verifyUrl = `${this.appBaseUrl}/verify/${cert.verifyCode}`;
    const pdfBytes = await this.renderCertificatePdf({
      verifyCode: cert.verifyCode,
      verifyUrl,
      institutionName: cert.event.institutionName,
      eventName: cert.event.name,
      recipientName: cert.athlete?.fullName ?? cert.placement.entry.team.name,
      teamName: cert.placement.entry.team.name,
      sportName: cert.placement.division.sport.name,
      divisionName: cert.placement.division.name,
      rank: cert.placement.rank,
      medalType: cert.placement.medalType,
      issuedAt: cert.issuedAt,
    });

    const objectKey = `events/${eventId}/certificates/${certificateId}.pdf`;
    await this.s3Client.send(
      new PutObjectCommand({
        Bucket: this.privateBucket,
        Key: objectKey,
        Body: Buffer.from(pdfBytes),
        ContentType: 'application/pdf',
        CacheControl: 'private, no-store',
        ContentDisposition: `attachment; filename="certificate-${cert.verifyCode}.pdf"`,
      }),
    );

    await this.prisma.withTenant(eventId, (tx) =>
      tx.certificate.updateMany({
        where: { id: certificateId, eventId, status: CertificateStatus.active },
        data: { pdfUrl: objectKey },
      }),
    );

    this.logger.log(
      `Generated E-Certificate PDF ${objectKey} (${Math.ceil(pdfBytes.length / 1024)}KB)`,
    );
  }

  /**
   * Renders a landscape A4 certificate using `pdf-lib` + `@pdf-lib/fontkit`.
   */
  async renderCertificatePdf(data: CertificateRenderData): Promise<Uint8Array> {
    const pdfDoc = await PDFDocument.create();
    pdfDoc.setTitle(`Certificate - ${data.eventName}`);
    pdfDoc.setAuthor(data.institutionName);
    pdfDoc.setCreator('Versport Platform (Zero-Chromium pdf-lib)');

    let regularFont: PDFFont;
    let boldFont: PDFFont;
    let supportsUnicode = false;

    if (this.regularFontBytes) {
      pdfDoc.registerFontkit(fontkit);
      regularFont = await pdfDoc.embedFont(this.regularFontBytes, { subset: true });
      boldFont = this.boldFontBytes
        ? await pdfDoc.embedFont(this.boldFontBytes, { subset: true })
        : regularFont;
      supportsUnicode = true;
    } else {
      regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
      boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    }

    const safe = (text: string): string =>
      supportsUnicode ? text : text.replace(/[^\x20-\x7E]/g, '?');

    // A4 Landscape (841.89 x 595.28 pt)
    const width = 841.89;
    const height = 595.28;
    const page = pdfDoc.addPage([width, height]);

    const navy = rgb(0.08, 0.16, 0.34);
    const gold = rgb(0.76, 0.58, 0.16);
    const slate = rgb(0.32, 0.38, 0.48);

    // Outer & inner ceremonial border
    page.drawRectangle({
      x: 24,
      y: 24,
      width: width - 48,
      height: height - 48,
      borderColor: navy,
      borderWidth: 3,
    });
    page.drawRectangle({
      x: 34,
      y: 34,
      width: width - 68,
      height: height - 68,
      borderColor: gold,
      borderWidth: 1.5,
    });

    const drawCentered = (text: string, y: number, size: number, font: PDFFont, color = navy) => {
      const rendered = safe(text);
      const textWidth = font.widthOfTextAtSize(rendered, size);
      page.drawText(rendered, {
        x: Math.max(50, (width - textWidth) / 2),
        y,
        size,
        font,
        color,
      });
    };

    drawCentered(data.institutionName.toUpperCase(), height - 95, 16, boldFont, slate);
    drawCentered('CERTIFICATE OF ACHIEVEMENT', height - 140, 32, boldFont, navy);
    drawCentered(data.eventName, height - 178, 18, regularFont, gold);

    drawCentered('This certificate is proudly presented to', height - 230, 14, regularFont, slate);
    drawCentered(data.recipientName, height - 278, 30, boldFont, navy);
    drawCentered(data.teamName, height - 310, 16, regularFont, slate);

    const medalLabel =
      data.medalType !== MedalType.none ? ` (${data.medalType.toUpperCase()} MEDAL)` : '';
    const awardLine = `Rank #${data.rank}${medalLabel} — ${data.sportName} (${data.divisionName})`;
    drawCentered(awardLine, height - 365, 18, boldFont, gold);

    const thaiDate = formatThaiDate(data.issuedAt);
    const issuedLabel = supportsUnicode
      ? `ออกให้ ณ วันที่ ${thaiDate}`
      : `Issued on ${data.issuedAt.toISOString().slice(0, 10)}`;
    drawCentered(issuedLabel, height - 415, 14, regularFont, slate);

    // Verification footer + deterministic QR visual marker on bottom-right
    page.drawText(safe(`Verify Code: ${data.verifyCode}`), {
      x: 64,
      y: 82,
      size: 11,
      font: boldFont,
      color: navy,
    });
    page.drawText(safe(`Verify Online: ${data.verifyUrl}`), {
      x: 64,
      y: 64,
      size: 10,
      font: regularFont,
      color: slate,
    });

    this.drawVerificationMatrix(page, data.verifyCode, width - 134, 56, 72);

    return pdfDoc.save();
  }

  /**
   * Draws a compact deterministic verification matrix stamp on the certificate corner.
   */
  private drawVerificationMatrix(
    page: ReturnType<PDFDocument['addPage']>,
    code: string,
    x: number,
    y: number,
    size: number,
  ): void {
    const grid = 11;
    const cell = size / grid;
    const digest = createHash('sha256').update(code).digest();
    const dark = rgb(0.08, 0.16, 0.34);

    page.drawRectangle({
      x: x - 4,
      y: y - 4,
      width: size + 8,
      height: size + 8,
      borderColor: dark,
      borderWidth: 1,
    });

    for (let row = 0; row < grid; row += 1) {
      for (let col = 0; col < grid; col += 1) {
        const isFinderCorner =
          (row < 3 && col < 3) || (row < 3 && col >= grid - 3) || (row >= grid - 3 && col < 3);
        const bitIndex = row * grid + col;
        const byte = digest[bitIndex % digest.length]!;
        const bit = (byte >> (bitIndex % 8)) & 1;

        if (isFinderCorner || bit === 1) {
          page.drawRectangle({
            x: x + col * cell,
            y: y + (grid - 1 - row) * cell,
            width: cell,
            height: cell,
            color: dark,
          });
        }
      }
    }
  }
}
