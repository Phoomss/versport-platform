import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import fontkit from '@pdf-lib/fontkit';
import { MatchStatus, MedalType, ResultStatus } from '@versport/database';
import { formatThaiDateTime, QUEUE_NAMES } from '@versport/shared';
import type { Job } from 'bullmq';
import ExcelJS from 'exceljs';
import Redis from 'ioredis';
import { PDFDocument, type PDFFont, rgb, StandardFonts } from 'pdf-lib';
import { WorkerPrismaService } from '../infrastructure/worker-prisma.service';
import { loadThaiFonts } from '../utils/thai-font.util';

export interface ExportJobData {
  exportJobId?: string;
  eventId: string;
  requestedByUserId: string;
  format: 'xlsx' | 'pdf';
  sportId?: string;
  isDraft?: boolean;
}

const EXPORT_JOB_TTL_SECONDS = 24 * 60 * 60;

/**
 * Official Export Processor (SRS-IF-SW-04, FR-12.2, DEC-BIZ-011, DEC-BIZ-018).
 *
 * Generates Official XLSX reports via `exceljs` or PDF summaries via `pdf-lib` (Zero-Chromium),
 * formats timestamps in Thai Buddhist Era (พ.ศ.), stamps a `"DRAFT"` banner if any non-cancelled
 * match in scope is not yet `official`, uploads to private storage, and updates Redis job status.
 */
@Processor(QUEUE_NAMES.EXPORTS)
export class ExportProcessor extends WorkerHost implements OnModuleDestroy {
  private readonly logger = new Logger(ExportProcessor.name);
  private readonly s3Client: S3Client;
  private readonly redis: Redis;
  private readonly privateBucket: string;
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
    this.s3Client = new S3Client({
      region,
      endpoint: endpoint || undefined,
      forcePathStyle,
      credentials: accessKeyId && secretAccessKey ? { accessKeyId, secretAccessKey } : undefined,
    });

    const redisUrl = this.configService.get<string>('REDIS_URL', 'redis://localhost:6379');
    this.redis = new Redis(redisUrl, {
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      lazyConnect: true,
    });

    const fonts = loadThaiFonts(this.configService);
    this.regularFontBytes = fonts.regular;
    this.boldFontBytes = fonts.bold;
  }

  get hasThaiFontLoaded(): boolean {
    return this.regularFontBytes !== null;
  }

  async onModuleDestroy(): Promise<void> {
    this.s3Client.destroy();
    if (this.redis.status !== 'end') {
      await this.redis.quit().catch(() => this.redis.disconnect());
    }
  }

  async process(job: Job<ExportJobData>): Promise<void> {
    const data = job.data;
    const jobId = data.exportJobId ?? String(job.id ?? Date.now());
    const redisKey = `versport:export:${data.eventId}:${jobId}`;

    try {
      const reportData = await this.loadReportData(data.eventId, data.sportId);
      const isDraft = reportData.nonOfficialCount > 0;

      let buffer: Buffer;
      let contentType: string;
      let ext: 'xlsx' | 'pdf';

      if (data.format === 'xlsx') {
        buffer = await this.buildXlsxReport(reportData, isDraft);
        contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        ext = 'xlsx';
      } else {
        buffer = await this.buildPdfSummary(reportData, isDraft);
        contentType = 'application/pdf';
        ext = 'pdf';
      }

      const fileKey = `events/${data.eventId}/exports/${jobId}.${ext}`;
      await this.s3Client.send(
        new PutObjectCommand({
          Bucket: this.privateBucket,
          Key: fileKey,
          Body: buffer,
          ContentType: contentType,
          CacheControl: 'private, no-store',
          ContentDisposition: `attachment; filename="versport-export-${jobId}.${ext}"`,
        }),
      );

      await this.updateJobState(redisKey, {
        jobId,
        eventId: data.eventId,
        format: data.format,
        sportId: data.sportId ?? null,
        status: 'completed',
        isDraft,
        fileKey,
        requestedByUserId: data.requestedByUserId,
        completedAt: new Date().toISOString(),
        error: null,
      });

      this.logger.log(
        `Generated Official Export ${fileKey} (isDraft=${isDraft}, ${Math.ceil(buffer.length / 1024)}KB)`,
      );
    } catch (error) {
      await this.updateJobState(redisKey, {
        jobId,
        eventId: data.eventId,
        format: data.format,
        sportId: data.sportId ?? null,
        status: 'failed',
        isDraft: data.isDraft ?? true,
        fileKey: null,
        requestedByUserId: data.requestedByUserId,
        completedAt: new Date().toISOString(),
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }

  private async loadReportData(eventId: string, sportId?: string) {
    const event = await this.prisma.platform.event.findUnique({
      where: { id: eventId },
      select: { id: true, name: true, institutionName: true, slug: true },
    });
    if (!event) {
      throw new Error(`Event ${eventId} not found`);
    }

    return this.prisma.withTenant(eventId, async (tx) => {
      const [teams, placements, matches] = await Promise.all([
        tx.team.findMany({
          where: { eventId },
          select: { id: true, name: true, shortName: true },
          orderBy: { name: 'asc' },
        }),
        tx.placement.findMany({
          where: {
            eventId,
            ...(sportId ? { division: { sportId } } : {}),
          },
          include: {
            division: { include: { sport: { select: { name: true } } } },
            entry: { include: { team: { select: { id: true, name: true } } } },
          },
          orderBy: [{ rank: 'asc' }],
        }),
        tx.match.findMany({
          where: {
            eventId,
            ...(sportId ? { division: { sportId } } : {}),
          },
          include: {
            division: { include: { sport: { select: { name: true } } } },
            venue: { select: { name: true } },
            matchEntries: {
              include: { entry: { include: { team: { select: { name: true } } } } },
              orderBy: { slot: 'asc' },
            },
          },
          orderBy: [{ startAt: 'asc' }, { roundNumber: 'asc' }, { matchNumber: 'asc' }],
        }),
      ]);

      const nonOfficialCount = matches.filter(
        (m) => m.status !== MatchStatus.cancelled && m.resultStatus !== ResultStatus.official,
      ).length;

      return { event, teams, placements, matches, nonOfficialCount };
    });
  }

  async buildXlsxReport(
    data: Awaited<ReturnType<ExportProcessor['loadReportData']>>,
    isDraft: boolean,
  ): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Versport Platform';
    workbook.created = new Date();

    // Sheet 1: Summary & Medal Tally
    const medalSheet = workbook.addWorksheet('Medal Tally');
    medalSheet.addRow([
      isDraft ? `[DRAFT — PROVISIONAL] ${data.event.name}` : `[OFFICIAL] ${data.event.name}`,
    ]);
    medalSheet.addRow([`Institution: ${data.event.institutionName}`]);
    medalSheet.addRow([`Generated (พ.ศ.): ${formatThaiDateTime(new Date())}`]);
    medalSheet.addRow([]);
    medalSheet.addRow(['Rank', 'Team', 'Gold', 'Silver', 'Bronze', 'Total', 'Points']);

    const counts = new Map<
      string,
      { name: string; gold: number; silver: number; bronze: number; points: number }
    >(data.teams.map((t) => [t.id, { name: t.name, gold: 0, silver: 0, bronze: 0, points: 0 }]));

    for (const p of data.placements) {
      const row = counts.get(p.entry.team.id);
      if (!row) continue;
      if (p.medalType === MedalType.gold) row.gold += 1;
      if (p.medalType === MedalType.silver) row.silver += 1;
      if (p.medalType === MedalType.bronze) row.bronze += 1;
      row.points += p.points;
    }

    const sorted = Array.from(counts.values()).sort(
      (a, b) =>
        b.gold - a.gold ||
        b.silver - a.silver ||
        b.bronze - a.bronze ||
        b.points - a.points ||
        a.name.localeCompare(b.name),
    );

    sorted.forEach((row, idx) => {
      medalSheet.addRow([
        idx + 1,
        row.name,
        row.gold,
        row.silver,
        row.bronze,
        row.gold + row.silver + row.bronze,
        row.points,
      ]);
    });

    // Sheet 2: Match Results
    const matchSheet = workbook.addWorksheet('Matches');
    matchSheet.addRow([
      'Sport',
      'Division',
      'Stage',
      'Venue',
      'Start (พ.ศ.)',
      'Status',
      'Result Status',
      'Slot 1',
      'Score 1',
      'Slot 2',
      'Score 2',
    ]);

    for (const m of data.matches) {
      const s1 = m.matchEntries[0];
      const s2 = m.matchEntries[1];
      matchSheet.addRow([
        m.division.sport.name,
        m.division.name,
        m.stage ?? `R${m.roundNumber}`,
        m.venue?.name ?? '-',
        m.startAt ? formatThaiDateTime(m.startAt) : '-',
        m.status,
        m.resultStatus,
        s1?.entry.team.name ?? '-',
        s1?.scoreDisplay ?? '-',
        s2?.entry.team.name ?? '-',
        s2?.scoreDisplay ?? '-',
      ]);
    }

    const arrayBuffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(arrayBuffer);
  }

  async buildPdfSummary(
    data: Awaited<ReturnType<ExportProcessor['loadReportData']>>,
    isDraft: boolean,
  ): Promise<Buffer> {
    const pdfDoc = await PDFDocument.create();
    let font: PDFFont;
    let bold: PDFFont;
    let supportsUnicode = false;

    if (this.regularFontBytes) {
      pdfDoc.registerFontkit(fontkit);
      font = await pdfDoc.embedFont(this.regularFontBytes, { subset: true });
      bold = this.boldFontBytes
        ? await pdfDoc.embedFont(this.boldFontBytes, { subset: true })
        : font;
      supportsUnicode = true;
    } else {
      font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    }

    const page = pdfDoc.addPage([595.28, 841.89]);

    const safe = (text: string) => (supportsUnicode ? text : text.replace(/[^\x20-\x7E]/g, '?'));
    const navy = rgb(0.08, 0.16, 0.34);
    const red = rgb(0.75, 0.12, 0.12);

    let y = 790;
    if (isDraft) {
      page.drawText(
        safe(
          supportsUnicode
            ? 'ฉบับร่าง (DRAFT) — ผลการแข่งขันบางรายการยังไม่รับรองอย่างเป็นทางการ'
            : 'DRAFT — PROVISIONAL RESULTS (CONTAINS NON-OFFICIAL MATCHES)',
        ),
        {
          x: 40,
          y,
          size: 11,
          font: bold,
          color: red,
        },
      );
      y -= 24;
    }

    page.drawText(safe(`OFFICIAL EVENT SUMMARY: ${data.event.name}`), {
      x: 40,
      y,
      size: 16,
      font: bold,
      color: navy,
    });
    y -= 20;

    page.drawText(safe(`Institution: ${data.event.institutionName}`), {
      x: 40,
      y,
      size: 11,
      font,
      color: navy,
    });
    y -= 16;

    const generatedLabel = supportsUnicode
      ? `จัดทำเมื่อ (พ.ศ.): ${formatThaiDateTime(new Date())}`
      : `Generated: ${new Date().toISOString()}`;
    page.drawText(safe(generatedLabel), { x: 40, y, size: 10, font, color: navy });
    y -= 16;

    page.drawText(
      `Total Matches: ${data.matches.length} | Placements Recorded: ${data.placements.length}`,
      { x: 40, y, size: 10, font, color: navy },
    );
    y -= 26;

    page.drawText(safe(supportsUnicode ? 'สรุปอันดับและเหรียญรางวัล:' : 'Recent Placements:'), {
      x: 40,
      y,
      size: 12,
      font: bold,
      color: navy,
    });
    y -= 18;

    for (const p of data.placements.slice(0, 35)) {
      if (y < 50) break;
      const line = safe(
        `#${p.rank} [${p.medalType.toUpperCase()}] ${p.division.sport.name} - ${p.division.name}: ${p.entry.team.name}`,
      );
      page.drawText(line, { x: 48, y, size: 10, font, color: navy });
      y -= 15;
    }

    const bytes = await pdfDoc.save();
    return Buffer.from(bytes);
  }

  private async updateJobState(redisKey: string, state: Record<string, unknown>): Promise<void> {
    const existingRaw = await this.redis.get(redisKey).catch(() => null);
    const existing = existingRaw ? (JSON.parse(existingRaw) as Record<string, unknown>) : {};
    const merged = {
      ...existing,
      ...state,
      createdAt: existing.createdAt ?? new Date().toISOString(),
    };
    await this.redis.set(redisKey, JSON.stringify(merged), 'EX', EXPORT_JOB_TTL_SECONDS);
  }
}
