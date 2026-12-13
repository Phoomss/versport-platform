import assert from 'node:assert/strict';
import test from 'node:test';
import ExcelJS from 'exceljs';
import { PDFDocument } from 'pdf-lib';

import { CertificateProcessor } from '../dist/processors/certificate.processor.js';
import { ExportProcessor } from '../dist/processors/export.processor.js';
import { NotificationProcessor } from '../dist/processors/notification.processor.js';
import { MatchReminderScheduler } from '../dist/schedulers/match-reminder.scheduler.js';
import { OutboxPollerScheduler } from '../dist/schedulers/outbox-poller.scheduler.js';
import { PdpaAnonymizerScheduler } from '../dist/schedulers/pdpa-anonymizer.scheduler.js';

function makeConfig(overrides = {}) {
  const map = {
    S3_REGION: 'auto',
    S3_BUCKET_PRIVATE: 'versport-private',
    S3_BUCKET_PUBLIC: 'versport-public',
    S3_FORCE_PATH_STYLE: 'true',
    APP_BASE_URL: 'https://versport.example.com',
    REDIS_URL: 'redis://localhost:6379',
    ...overrides,
  };
  return {
    get(key, defaultValue) {
      return key in map ? map[key] : defaultValue;
    },
  };
}

test('CertificateProcessor embeds Thai Sarabun TTF font and renders ISO/IEC 18004 QR code in landscape A4 PDF', async () => {
  const processor = new CertificateProcessor(makeConfig(), {});
  try {
    assert.equal(processor.hasThaiFontLoaded, true, 'Sarabun Thai TTF font must be loaded');

    const pdfBytes = await processor.renderCertificatePdf({
      verifyCode: 'ABCD2345EFGH',
      verifyUrl: 'https://versport.example.com/verify/ABCD2345EFGH',
      institutionName: 'มหาวิทยาลัยศิลปากร',
      eventName: 'กีฬาภายในประเพณี ประจำปี ๒๕๖๙',
      recipientName: 'นายสมชาย ใจดี',
      teamName: 'คณะวิทยาศาสตร์',
      sportName: 'ฟุตซอล',
      divisionName: 'ฟุตซอลชาย',
      rank: 1,
      medalType: 'gold',
      issuedAt: new Date('2026-12-10T05:00:00Z'),
    });

    const header = Buffer.from(pdfBytes.slice(0, 5)).toString('ascii');
    assert.equal(header, '%PDF-');
    assert.ok(pdfBytes.length > 5000, 'PDF with embedded Thai font subset and QR must be > 5KB');

    const loaded = await PDFDocument.load(pdfBytes);
    assert.equal(loaded.getPageCount(), 1);
    const { width, height } = loaded.getPage(0).getSize();
    assert.ok(width > height, 'Certificate must be landscape A4');
  } finally {
    processor.onModuleDestroy();
  }
});

test('ExportProcessor generates DRAFT XLSX (exceljs) and Thai-font PDF (pdf-lib) with Olympic Medal Tally', async () => {
  const processor = new ExportProcessor(makeConfig(), {});
  try {
    assert.equal(processor.hasThaiFontLoaded, true, 'ExportProcessor must load Sarabun Thai TTF');

    const sampleData = {
      event: {
        id: 'ev-1',
        name: 'กีฬาภายในมหาวิทยาลัยศิลปากร 2569',
        institutionName: 'มหาวิทยาลัยศิลปากร',
        slug: 'su-2026',
      },
      teams: [
        { id: 't1', name: 'คณะวิทยาศาสตร์', shortName: 'SCI' },
        { id: 't2', name: 'คณะอักษรศาสตร์', shortName: 'ART' },
      ],
      placements: [
        {
          rank: 1,
          medalType: 'gold',
          points: 10,
          division: { name: 'ฟุตซอลชาย', sport: { name: 'ฟุตซอล' } },
          entry: { team: { id: 't1', name: 'คณะวิทยาศาสตร์' } },
        },
        {
          rank: 2,
          medalType: 'silver',
          points: 7,
          division: { name: 'ฟุตซอลชาย', sport: { name: 'ฟุตซอล' } },
          entry: { team: { id: 't2', name: 'คณะอักษรศาสตร์' } },
        },
      ],
      matches: [
        {
          roundNumber: 1,
          matchNumber: 1,
          stage: 'Final',
          startAt: new Date('2026-12-10T08:00:00Z'),
          status: 'finished',
          resultStatus: 'verified',
          division: { name: 'ฟุตซอลชาย', sport: { name: 'ฟุตซอล' } },
          venue: { name: 'สนามกีฬา 1' },
          matchEntries: [
            { entry: { team: { name: 'คณะวิทยาศาสตร์' } }, scoreDisplay: '3' },
            { entry: { team: { name: 'คณะอักษรศาสตร์' } }, scoreDisplay: '1' },
          ],
        },
      ],
      nonOfficialCount: 1,
    };

    const xlsxBuf = await processor.buildXlsxReport(sampleData, true);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(xlsxBuf);

    const medalSheet = wb.getWorksheet('Medal Tally');
    assert.ok(medalSheet, 'Medal Tally sheet must exist');
    assert.ok(String(medalSheet.getRow(1).getCell(1).value).includes('DRAFT'));
    assert.equal(medalSheet.getRow(6).getCell(2).value, 'คณะวิทยาศาสตร์');
    assert.equal(medalSheet.getRow(6).getCell(3).value, 1);

    const matchSheet = wb.getWorksheet('Matches');
    assert.ok(matchSheet, 'Matches sheet must exist');
    assert.equal(matchSheet.rowCount, 2);

    const pdfBuf = await processor.buildPdfSummary(sampleData, true);
    assert.equal(pdfBuf.subarray(0, 5).toString('ascii'), '%PDF-');
    assert.ok(pdfBuf.length > 5000, 'PDF summary with embedded Thai font must be > 5KB');
  } finally {
    processor.onModuleDestroy();
  }
});

test('PdpaAnonymizerScheduler anonymizes 365+ day archived events without touching placements', async () => {
  const updatedAthletes = [];
  const auditEntries = [];
  const deletedS3Keys = [];

  const prismaMock = {
    platform: {
      event: {
        findMany: async () => [{ id: 'ev-old', slug: 'old-games-2025' }],
      },
    },
    withTenant: async (_eventId, fn) =>
      fn({
        athlete: {
          findMany: async () => [
            { id: 'ath-1', photoUrl: 'events/ev-old/athletes/photos/a1.webp' },
            { id: 'ath-2', photoUrl: null },
          ],
          update: async ({ where, data }) => {
            updatedAthletes.push({ id: where.id, ...data });
          },
        },
        auditLog: {
          create: async ({ data }) => {
            auditEntries.push(data);
          },
        },
      }),
  };

  const scheduler = new PdpaAnonymizerScheduler(makeConfig(), prismaMock);
  scheduler.s3Client = {
    send: async (cmd) => {
      deletedS3Keys.push(cmd.input.Key);
      return {};
    },
    destroy: () => {},
  };

  const result = await scheduler.anonymizeExpiredAthletes();
  assert.equal(result.eventsProcessed, 1);
  assert.equal(result.athletesAnonymized, 2);
  assert.equal(updatedAthletes.length, 2);
  assert.equal(updatedAthletes[0].fullName, 'Anonymized Athlete');
  assert.ok(updatedAthletes[0].studentCode.startsWith('ANON-'));
  assert.equal(updatedAthletes[0].photoUrl, null);
  assert.ok(updatedAthletes[0].eIdQrToken.startsWith('revoked:pdpa:'));
  assert.deepEqual(deletedS3Keys, ['events/ev-old/athletes/photos/a1.webp']);
  assert.equal(auditEntries[0].action, 'PDPA_ATHLETES_ANONYMIZED');
});

test('OutboxPollerScheduler enqueues queued notification_logs with deterministic jobId', async () => {
  const addedJobs = [];
  const prismaMock = {
    platform: {
      notificationLog: {
        findMany: async () => [
          { id: 'log-1', eventId: 'ev-1' },
          { id: 'log-2', eventId: 'ev-1' },
        ],
      },
    },
  };
  const queueMock = {
    add: async (name, payload, opts) => {
      addedJobs.push({ name, payload, opts });
    },
  };

  const poller = new OutboxPollerScheduler(prismaMock, queueMock);
  const count = await poller.pollOutbox();
  assert.equal(count, 2);
  assert.equal(addedJobs[0].opts.jobId, 'notif-log-1');
  assert.equal(addedJobs[0].opts.attempts, 3);
  assert.equal(addedJobs[1].opts.jobId, 'notif-log-2');
});

test('NotificationProcessor auto-deactivates subscription on HTTP 410 Gone without crashing', async () => {
  const deactivatedSubs = [];
  const updatedLogs = [];

  const prismaMock = {
    withTenant: async (_eventId, fn) =>
      fn({
        notificationLog: {
          findFirst: async () => ({
            id: 'log-410',
            eventId: 'ev-1',
            eventType: 'result_official',
            status: 'queued',
            event: { name: 'SU Games', slug: 'su' },
            match: null,
            subscription: {
              id: 'sub-expired',
              channel: 'web_push',
              isActive: true,
              webPushEndpoint: 'https://push.example.com/expired',
              p256dh: 'key',
              auth: 'auth',
            },
          }),
          update: async ({ where, data }) => {
            updatedLogs.push({ id: where.id, ...data });
          },
        },
        pushSubscription: {
          update: async ({ where, data }) => {
            deactivatedSubs.push({ id: where.id, ...data });
          },
        },
      }),
  };

  const processor = new NotificationProcessor(makeConfig(), prismaMock);
  // Override deliverWebPush to simulate 410 Gone
  processor.deliverWebPush = async () => {
    const err = new Error('Endpoint expired');
    err.statusCode = 410;
    throw err;
  };

  await processor.process({
    id: 'job-1',
    attemptsMade: 0,
    opts: { attempts: 3 },
    data: { eventId: 'ev-1', notificationLogId: 'log-410' },
  });

  assert.equal(deactivatedSubs.length, 1);
  assert.equal(deactivatedSubs[0].id, 'sub-expired');
  assert.equal(deactivatedSubs[0].isActive, false);
  assert.equal(updatedLogs[0].status, 'failed');
  assert.ok(updatedLogs[0].providerError.includes('410'));
});

test('MatchReminderScheduler queues deduplicated 15-minute reminders for upcoming matches', async () => {
  const insertedRows = [];
  const prismaMock = {
    platform: {
      match: {
        findMany: async () => [
          {
            id: 'm-upcoming',
            eventId: 'ev-1',
            matchEntries: [{ entry: { teamId: 't1' } }, { entry: { teamId: 't2' } }],
          },
        ],
      },
    },
    withTenant: async (_eventId, fn) =>
      fn({
        pushSubscription: {
          findMany: async () => [
            { id: 'sub-1', notificationTypes: ['match_reminder_15m', 'result_official'] },
            { id: 'sub-2', notificationTypes: ['result_official'] },
          ],
        },
        notificationLog: {
          createMany: async ({ data }) => {
            insertedRows.push(...data);
            return { count: data.length };
          },
        },
      }),
  };

  const scheduler = new MatchReminderScheduler(prismaMock);
  const count = await scheduler.enqueueUpcomingMatchReminders();
  assert.equal(count, 1);
  assert.equal(insertedRows[0].dedupKey, 'match_reminder_15m:m-upcoming:sub-1');
  assert.equal(insertedRows[0].eventType, 'match_reminder_15m');
});
