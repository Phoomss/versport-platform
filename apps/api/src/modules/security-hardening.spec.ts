import { ConflictException, UnprocessableEntityException } from '@nestjs/common';
import {
  CertificateStatus,
  DivisionFormat,
  generateUuidV7,
  MatchStatus,
  ResultStatus,
  ScoreType,
  ThirdPlaceRule,
} from '@versport/database';
import { ERROR_CODES, EVENT_ROLES, sanitizeRichHtml } from '@versport/shared';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { FileValidationService } from '../infrastructure/storage/file-validation.service';
import type { AuthenticatedUser } from './auth/interfaces/auth.interfaces';
import { MatchesScoringService } from './matches-scoring/services/matches-scoring.service';

const VALID_PNG = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);
const VALID_JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
const VALID_WEBP = Buffer.from('RIFF\x24\x00\x00\x00WEBPVP8 ', 'binary');
const VALID_PDF = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n', 'ascii');

describe('Phase 4 Backend Hardening — Security, RLS Contract, Fuzzing & Concurrency Fault Injection (T05a, T06, T07, T10)', () => {
  describe('1. PostgreSQL RLS & Append-Only Audit Log Migration Contract (T06, SRS-DATA-01, SRS-DATA-05)', () => {
    it('enforces ENABLE + FORCE ROW LEVEL SECURITY on 100% of tenant-scoped tables and revokes UPDATE/DELETE on audit_logs', () => {
      const schemaPath = resolve(__dirname, '../../../../packages/database/prisma/schema.prisma');
      const rlsMigrationPath = resolve(
        __dirname,
        '../../../../packages/database/prisma/migrations/20261207000002_enable_tenant_rls_and_audit_immutability/migration.sql',
      );

      const schemaContent = readFileSync(schemaPath, 'utf8');
      const rlsSql = readFileSync(rlsMigrationPath, 'utf8');

      // Extract every mapped table name in Prisma schema that contains an `event_id` column
      const modelBlocks = schemaContent.split(/\nmodel\s+/g).slice(1);
      const tenantTablesInSchema: string[] = [];

      for (const block of modelBlocks) {
        const hasEventId = /@map\("event_id"\)/.test(block);
        const mapMatch = block.match(/@@map\("([^"]+)"\)/);
        if (hasEventId && mapMatch?.[1]) {
          tenantTablesInSchema.push(mapMatch[1]);
        }
      }

      expect(tenantTablesInSchema.length).toBeGreaterThanOrEqual(22);

      for (const table of tenantTablesInSchema) {
        expect(rlsSql).toContain(`'${table}'`);
      }

      expect(rlsSql).toContain('ENABLE ROW LEVEL SECURITY');
      expect(rlsSql).toContain('FORCE ROW LEVEL SECURITY');
      expect(rlsSql).toContain('REVOKE UPDATE, DELETE ON TABLE "audit_logs" FROM versport_app');
    });
  });

  describe('2. File Upload Magic-Bytes & Size Fuzzing (NFR-03, DEC-SEC-004)', () => {
    const validator = new FileValidationService();

    it('rejects SVG, XML+SVG, HTML/script spoofing, raw executables, empty buffers, and oversized files', async () => {
      const maliciousPayloads: Buffer[] = [
        Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"></svg>', 'utf8'),
        Buffer.from('<?xml version="1.0"?><svg><script>alert(1)</script></svg>', 'utf8'),
        Buffer.from('<!DOCTYPE html><html><script>alert(1)</script></html>', 'utf8'),
        Buffer.from('<script>fetch("/steal")</script>', 'utf8'),
        Buffer.from([0x7f, 0x45, 0x4c, 0x46, 0x02, 0x01, 0x01, 0x00]), // ELF executable
        Buffer.alloc(0), // Empty
        Buffer.concat([VALID_PNG, Buffer.alloc(2 * 1024 * 1024 + 10)]), // > 2MB image
      ];

      for (const payload of maliciousPayloads) {
        await expect(validator.validateBuffer(payload, 'image')).rejects.toThrow(
          UnprocessableEntityException,
        );
      }

      // Oversized evidence (> 5MB PDF) rejected
      const oversizedPdf = Buffer.concat([VALID_PDF, Buffer.alloc(5 * 1024 * 1024 + 10)]);
      await expect(validator.validateBuffer(oversizedPdf, 'evidence')).rejects.toThrow(
        UnprocessableEntityException,
      );
    });

    it('accepts legitimate PNG, JPEG, WebP, and PDF magic bytes on matching profiles', async () => {
      const pngMeta = await validator.validateBuffer(VALID_PNG, 'image');
      expect(pngMeta.mimeType).toBe('image/png');

      const jpgMeta = await validator.validateBuffer(VALID_JPEG, 'image');
      expect(jpgMeta.mimeType).toBe('image/jpeg');

      const webpMeta = await validator.validateBuffer(VALID_WEBP, 'image');
      expect(webpMeta.mimeType).toBe('image/webp');

      const pdfMeta = await validator.validateBuffer(VALID_PDF, 'evidence');
      expect(pdfMeta.mimeType).toBe('application/pdf');
    });
  });

  describe('3. Rich-HTML XSS Payload Fuzzing (NFR-03, FR-02.1, FR-03.1)', () => {
    it('strips dangerous tags, event handlers, javascript: URIs, and iframes while preserving safe HTML', () => {
      const hostileHtml = [
        '<p>Official <strong>Schedule</strong></p>',
        '<script>document.cookie="stolen"</script>',
        '<img src="x" onerror="alert(1)">',
        '<a href="javascript:alert(1)" onclick="evil()">Bad Link</a>',
        '<iframe src="https://evil.example.com"></iframe>',
        '<svg onload="alert(1)"><circle/></svg>',
        '<style>body { display: none; }</style>',
      ].join('\n');

      const clean = sanitizeRichHtml(hostileHtml);
      expect(clean).toContain('<strong>Schedule</strong>');
      expect(clean.toLowerCase()).not.toContain('<script');
      expect(clean.toLowerCase()).not.toContain('onerror');
      expect(clean.toLowerCase()).not.toContain('onclick');
      expect(clean.toLowerCase()).not.toContain('javascript:');
      expect(clean.toLowerCase()).not.toContain('<iframe');
      expect(clean.toLowerCase()).not.toContain('<svg');
      expect(clean.toLowerCase()).not.toContain('<style');
    });
  });

  describe('4. Concurrency Race & Mid-Transaction ACID Fault Injection (T05a, T07, T10)', () => {
    const actor: AuthenticatedUser = {
      id: generateUuidV7(),
      username: 'sk-race',
      email: 'sk-race@versport.local',
      fullName: 'Scorekeeper Race',
      isSuperAdmin: false,
      isActive: true,
      mfaEnabled: false,
      mustChangePassword: false,
      jti: generateUuidV7(),
      iatMs: Date.now(),
    };

    it('rejects concurrent scorekeeper update on stale optimistic lock version with 409', async () => {
      const eventId = generateUuidV7();
      const matchId = generateUuidV7();
      const divisionId = generateUuidV7();
      const sportId = generateUuidV7();
      const entry1Id = generateUuidV7();
      const entry2Id = generateUuidV7();

      let currentVersion = 1;
      const now = new Date();

      const prismaMock = {
        withTenant: jest.fn(async (_evId: string, fn: (tx: unknown) => Promise<unknown>) =>
          fn({
            match: {
              findFirst: jest.fn().mockImplementation(() =>
                Promise.resolve({
                  id: matchId,
                  eventId,
                  divisionId,
                  venueId: null,
                  roundNumber: 1,
                  matchNumber: 1,
                  stage: 'Final',
                  groupName: null,
                  startAt: now,
                  durationMinutes: 60,
                  scheduledEndAt: now,
                  status: MatchStatus.live,
                  isBye: false,
                  nextMatchId: null,
                  nextSlot: null,
                  loserNextMatchId: null,
                  loserNextSlot: null,
                  resultStatus: ResultStatus.live_provisional,
                  obsOverlayToken: 'obs-race',
                  reportedBy: actor.id,
                  verifiedBy: null,
                  verifiedAt: null,
                  officializedAt: null,
                  isUnlocked: false,
                  unlockedBy: null,
                  unlockedAt: null,
                  version: currentVersion,
                  createdAt: now,
                  updatedAt: now,
                  division: {
                    id: divisionId,
                    sportId,
                    format: DivisionFormat.knockout,
                    thirdPlaceRule: ThirdPlaceRule.single,
                    scoreType: ScoreType.points,
                    scoringConfig: null,
                  },
                  nextMatch: null,
                  loserNextMatch: null,
                  matchEntries: [
                    { id: 'me1', entryId: entry1Id, slot: 1, version: 1, entry: { team: null } },
                    { id: 'me2', entryId: entry2Id, slot: 2, version: 1, entry: { team: null } },
                  ],
                }),
              ),
              update: jest.fn().mockImplementation(({ data }: { data: { version: number } }) => {
                currentVersion = data.version;
                return Promise.resolve({ id: matchId, version: currentVersion });
              }),
            },
            matchEntry: { update: jest.fn().mockResolvedValue({}) },
          }),
        ),
      };

      const service = new MatchesScoringService(
        prismaMock as never,
        { del: jest.fn().mockResolvedValue(1) } as never,
        { recordTenantTx: jest.fn().mockResolvedValue(undefined) } as never,
        {} as never,
        {} as never,
        {} as never,
      );

      const memberships = [
        {
          id: 'm1',
          eventId,
          userId: actor.id,
          role: EVENT_ROLES.SCOREKEEPER,
          teamId: null,
          isActive: true,
          assignedSportIds: [sportId],
        },
      ];

      // 1st scorekeeper succeeds with version 1 -> advances DB version to 2
      const first = await service.updateLiveScore(eventId, matchId, actor, memberships, {
        version: 1,
        entries: [
          { entryId: entry1Id, scoreNumeric: 2 },
          { entryId: entry2Id, scoreNumeric: 1 },
        ],
      });
      expect(first.version).toBe(2);

      // 2nd scorekeeper with stale version 1 -> rejected with 409 OPTIMISTIC_LOCK_CONFLICT
      await expect(
        service.updateLiveScore(eventId, matchId, actor, memberships, {
          version: 1,
          entries: [
            { entryId: entry1Id, scoreNumeric: 3 },
            { entryId: entry2Id, scoreNumeric: 1 },
          ],
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('aborts Unlock Cascade cleanly on mid-transaction DB fault without invalidating caches or broadcasting', async () => {
      const eventId = generateUuidV7();
      const matchId = generateUuidV7();
      const divisionId = generateUuidV7();
      const adminActor: AuthenticatedUser = { ...actor, isSuperAdmin: true };
      const redisDelSpy = jest.fn();
      const emitStatusSpy = jest.fn();

      const now = new Date();
      const rootMatch = {
        id: matchId,
        eventId,
        divisionId,
        venueId: null,
        roundNumber: 1,
        matchNumber: 1,
        stage: 'Final',
        groupName: null,
        startAt: now,
        durationMinutes: 60,
        scheduledEndAt: now,
        status: MatchStatus.finished,
        isBye: false,
        nextMatchId: null,
        nextSlot: null,
        loserNextMatchId: null,
        loserNextSlot: null,
        resultStatus: ResultStatus.official,
        obsOverlayToken: 'obs-fault',
        reportedBy: actor.id,
        verifiedBy: actor.id,
        verifiedAt: now,
        officializedAt: now,
        isUnlocked: false,
        unlockedBy: null,
        unlockedAt: null,
        version: 3,
        createdAt: now,
        updatedAt: now,
        matchEntries: [],
      };

      const txMock = {
        $queryRaw: jest.fn().mockResolvedValue([]),
        match: {
          findFirst: jest.fn().mockResolvedValue(rootMatch),
          findMany: jest.fn().mockResolvedValue([rootMatch]),
          update: jest.fn().mockResolvedValue(rootMatch),
        },
        placement: {
          findMany: jest.fn().mockResolvedValue([{ id: 'plc-1', entryId: 'e1' }]),
          deleteMany: jest.fn().mockResolvedValue({ count: 1 }),
        },
        certificate: {
          findMany: jest
            .fn()
            .mockResolvedValue([{ id: 'cert-1', status: CertificateStatus.active }]),
          // Inject mid-transaction DB failure!
          updateMany: jest
            .fn()
            .mockRejectedValue(new Error('Simulated PostgreSQL serialization failure')),
        },
        matchEntry: { deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
      };

      const prismaMock = {
        withTenant: jest.fn(async (_evId: string, fn: (tx: unknown) => Promise<unknown>) =>
          fn(txMock),
        ),
      };

      const service = new MatchesScoringService(
        prismaMock as never,
        { del: redisDelSpy } as never,
        { recordTenantTx: jest.fn() } as never,
        {} as never,
        {} as never,
        {} as never,
        { emitMatchStatusChanged: emitStatusSpy, emitMedalUpdated: jest.fn() } as never,
      );

      const impact = await service.getUnlockImpactPreview(eventId, matchId);

      await expect(
        service.unlockMatchCascade(eventId, matchId, adminActor, [], {
          version: 3,
          confirmCascade: true,
          reason: 'Testing mid-transaction rollback behavior',
          expectedImpactHash: impact.impactHash,
        }),
      ).rejects.toThrow('Simulated PostgreSQL serialization failure');

      // Crucial ACID invariant: post-commit side effects MUST NOT have executed!
      expect(redisDelSpy).not.toHaveBeenCalled();
      expect(emitStatusSpy).not.toHaveBeenCalled();
    });
  });

  describe('5. OpenAPI 3.1 Contract Verification (T08, NFR-07)', () => {
    it('exports a valid OpenAPI contract containing all core public, tenant, OBS, and verify routes', () => {
      const openApiPath = resolve(__dirname, '../../../../docs/documentation/backend/openapi.json');
      const spec = JSON.parse(readFileSync(openApiPath, 'utf8')) as {
        openapi: string;
        paths: Record<string, unknown>;
      };

      expect(spec.openapi).toMatch(/^3\./);
      const paths = Object.keys(spec.paths);
      expect(paths.length).toBeGreaterThanOrEqual(100);

      // Key routes across all phases
      expect(paths).toContain('/health');
      expect(paths).toContain('/api/v1/e/{slug}/audit-logs');
      expect(paths).toContain('/api/v1/admin/audit-logs');
      expect(paths).toContain('/obs/overlay/{token}');
      expect(paths).toContain('/verify/{verify_code}');
      expect(paths).toContain('/api/v1/auth/login');
      expect(paths).toContain('/api/v1/admin/reports/overview');
      expect(paths).toContain('/api/v1/e/{slug}/divisions/{divisionId}/auto-schedule/commit');
      expect(paths).toContain('/api/v1/public/e/{slug}/divisions/{divisionId}/standings');
      expect(paths).toContain('/api/v1/public/e/{slug}/medals');
      expect(paths).toContain('/api/v1/public/e/{slug}/subscriptions');
      expect(paths).toContain('/api/v1/public/venues/qr/{qrCodeToken}');
      expect(paths).toContain('/api/v1/webhooks/line');
    });
  });

  describe('6. Error Codes Sanity Check', () => {
    it('exposes standardized SRS error codes', () => {
      expect(ERROR_CODES.TENANT_ACCESS_DENIED).toBeDefined();
      expect(ERROR_CODES.OPTIMISTIC_LOCK_CONFLICT).toBeDefined();
      expect(ERROR_CODES.REFERENTIAL_INTEGRITY_RESTRICT).toBeDefined();
    });
  });
});
