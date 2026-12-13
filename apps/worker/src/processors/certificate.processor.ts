import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import fontkit from '@pdf-lib/fontkit';
import { CertificateStatus, MedalType } from '@versport/database';
import { formatThaiDate, QUEUE_NAMES } from '@versport/shared';
import type { Job } from 'bullmq';
import { PDFDocument, type PDFFont, rgb, StandardFonts } from 'pdf-lib';
import QRCode from 'qrcode';
import { WorkerPrismaService } from '../infrastructure/worker-prisma.service';
import { loadThaiFonts } from '../utils/thai-font.util';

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
 * Uses `pdf-lib` + `@pdf-lib/fontkit` with embedded Thai Sarabun TTF fonts + ISO/IEC 18004 QR Code
 * (`qrcode`) pointing directly to `/verify/:verifyCode` — strictly NO Puppeteer/Chromium!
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

    const fonts = loadThaiFonts(this.configService);
    this.regularFontBytes = fonts.regular;
    this.boldFontBytes = fonts.bold;

    if (!this.regularFontBytes) {
      this.logger.warn(
        'Thai TTF font (Sarabun-Regular.ttf) not found; falling back to Helvetica for E-Certificate PDFs',
      );
    }
  }

  onModuleDestroy(): void {
    this.s3Client.destroy();
  }

  get hasThaiFontLoaded(): boolean {
    return this.regularFontBytes !== null;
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
   * Renders a landscape A4 certificate using `pdf-lib` + `@pdf-lib/fontkit` + ISO/IEC 18004 QR Code.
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

    drawCentered(data.institutionName, height - 95, 16, boldFont, slate);
    drawCentered(
      supportsUnicode ? 'เกียรติบัตรรับรองผลการแข่งขัน' : 'CERTIFICATE OF ACHIEVEMENT',
      height - 140,
      30,
      boldFont,
      navy,
    );
    drawCentered(data.eventName, height - 178, 18, regularFont, gold);

    drawCentered(
      supportsUnicode ? 'ขอมอบเกียรติบัตรฉบับนี้เพื่อแสดงว่า' : 'This certificate is proudly presented to',
      height - 228,
      14,
      regularFont,
      slate,
    );
    drawCentered(data.recipientName, height - 276, 28, boldFont, navy);
    drawCentered(data.teamName, height - 310, 16, regularFont, slate);

    const medalLabel =
      data.medalType !== MedalType.none ? ` (${data.medalType.toUpperCase()} MEDAL)` : '';
    const awardLine = supportsUnicode
      ? `ได้รับรางวัลอันดับที่ ${data.rank}${medalLabel} — ${data.sportName} (${data.divisionName})`
      : `Rank #${data.rank}${medalLabel} — ${data.sportName} (${data.divisionName})`;
    drawCentered(awardLine, height - 365, 17, boldFont, gold);

    const thaiDate = formatThaiDate(data.issuedAt);
    const issuedLabel = supportsUnicode
      ? `ออกให้ ณ วันที่ ${thaiDate}`
      : `Issued on ${data.issuedAt.toISOString().slice(0, 10)}`;
    drawCentered(issuedLabel, height - 415, 14, regularFont, slate);

    // Verification footer + real scannable ISO/IEC 18004 QR code on bottom-right
    page.drawText(safe(`Verify Code: ${data.verifyCode}`), {
      x: 64,
      y: 86,
      size: 11,
      font: boldFont,
      color: navy,
    });
    page.drawText(safe(`Verify Online: ${data.verifyUrl}`), {
      x: 64,
      y: 66,
      size: 10,
      font: regularFont,
      color: slate,
    });

    this.drawScannableQrCode(page, data.verifyUrl, width - 146, 52, 86);

    return pdfDoc.save();
  }

  /**
   * Draws a real ISO/IEC 18004 scannable QR code directly in vector PDF rectangles
   * with a standard 2-module white quiet zone so mobile cameras scan `/verify/:code` reliably.
   */
  private drawScannableQrCode(
    page: ReturnType<PDFDocument['addPage']>,
    content: string,
    x: number,
    y: number,
    boxSize: number,
  ): void {
    const qr = QRCode.create(content, { errorCorrectionLevel: 'M' });
    const moduleCount = qr.modules.size;
    const quietModules = 2;
    const totalModules = moduleCount + quietModules * 2;
    const cellSize = boxSize / totalModules;

    // White quiet zone background + crisp border
    page.drawRectangle({
      x,
      y,
      width: boxSize,
      height: boxSize,
      color: rgb(1, 1, 1),
      borderColor: rgb(0.08, 0.16, 0.34),
      borderWidth: 0.75,
    });

    const dark = rgb(0, 0, 0);
    for (let row = 0; row < moduleCount; row += 1) {
      for (let col = 0; col < moduleCount; col += 1) {
        if (qr.modules.get(row, col)) {
          page.drawRectangle({
            x: x + (col + quietModules) * cellSize,
            y: y + (moduleCount - 1 - row + quietModules) * cellSize,
            width: cellSize,
            height: cellSize,
            color: dark,
          });
        }
      }
    }
  }
}
