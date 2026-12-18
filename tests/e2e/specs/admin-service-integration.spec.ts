import { mock } from 'node:test';
import { expect, test } from '@playwright/test';
import { createRealAuth } from '../../../apps/web/src/features/versport/auth/real-adapter';
import { AdapterError } from '../../../apps/web/src/features/versport/contracts';
import { createRealEventAdminAdapter } from '../../../apps/web/src/features/versport/event-admin/real-adapter';
import { ScheduleConflict } from '../../../apps/web/src/features/versport/event-admin/schedule-model';
import { PlatformError } from '../../../apps/web/src/features/versport/super-admin/contracts';
import { createRealSuperAdminAdapter } from '../../../apps/web/src/features/versport/super-admin/real-adapter';
import {
  tenantAutoScheduleCommitApi,
  tenantAutoSchedulePreviewApi,
  tenantConfirmCheckinApi,
  tenantCreateTeamAthleteApi,
  tenantDeleteMediaApi,
  tenantDivisionStandingsApi,
  tenantGetExportStatusApi,
  tenantGetMatchRosterApi,
  tenantIssueCertificatesApi,
  tenantListAthletesApi,
  tenantListAuditLogsApi,
  tenantListCertificatesApi,
  tenantListDisputesApi,
  tenantListMediaApi,
  tenantRejectAthleteApi,
  tenantReissueAthleteEidApi,
  tenantRequestExportApi,
  tenantReviewDisputeApi,
  tenantRevokeCertificateApi,
  tenantRotateMatchObsTokenApi,
  tenantRotateVenueQrApi,
  tenantVerifyAthleteApi,
  tenantVerifyCheckinQrApi,
} from '../../../apps/web/src/lib/api-event-admin-extended';

const ts = '2026-12-14T10:00:00.000Z';
const userId = '10000000-0000-4000-8000-000000000010';
const user2Id = '10000000-0000-4000-8000-000000000011';
const eventId = '10000000-0000-4000-8000-000000000020';
const clonedEventId = '10000000-0000-4000-8000-000000000021';
const membershipId = '10000000-0000-4000-8000-000000000030';
const sportId = '10000000-0000-4000-8000-000000000040';
const divisionId = '10000000-0000-4000-8000-000000000050';
const team1Id = '10000000-0000-4000-8000-000000000060';
const team2Id = '10000000-0000-4000-8000-000000000061';
const entry1Id = '10000000-0000-4000-8000-000000000070';
const entry2Id = '10000000-0000-4000-8000-000000000071';
const venueId = '10000000-0000-4000-8000-000000000080';
const newsId = '10000000-0000-4000-8000-000000000090';
const matchId = '10000000-0000-4000-8000-000000000100';
const placementId = '10000000-0000-4000-8000-000000000110';
const csrfToken = 'csrf-admin-test-token-1234567890';

const baseEvent = {
  id: eventId,
  slug: 'versport-demo',
  institutionName: 'มหาวิทยาลัยตัวอย่าง',
  name: 'กีฬาสาธิต Versport',
  description: 'คำอธิบายงาน',
  teamLabel: 'ทีม',
  logoUrl: null,
  heroBannerUrl: null,
  faviconUrl: null,
  themeConfig: { schema_version: 1, primary_color: '#1D4ED8', font_family: 'Noto Sans Thai' },
  status: 'active' as const,
  isPublic: true,
  startDate: '2026-12-15',
  endDate: '2026-12-20',
  timezone: 'Asia/Bangkok',
  registrationOpenAt: null,
  registrationCloseAt: null,
  approvedBy: userId,
  approvedAt: ts,
  clonedFromEventId: null,
  createdAt: ts,
  updatedAt: ts,
};

const baseAdminUser = {
  id: userId,
  username: 'superadmin',
  email: 'admin@versport.local',
  fullName: 'Versport Super Admin',
  isSuperAdmin: true,
  isActive: true,
  mustChangePassword: false,
  mfaEnabled: false,
  isLocked: false,
  lockedUntil: null,
  lastLoginAt: ts,
  passwordChangedAt: ts,
  createdAt: ts,
  updatedAt: ts,
};

const baseMembershipItem = {
  id: membershipId,
  eventId,
  userId,
  role: 'event_admin' as const,
  teamId: null,
  isActive: true,
  createdAt: ts,
  updatedAt: ts,
  user: {
    id: userId,
    username: 'superadmin',
    email: 'admin@versport.local',
    fullName: 'Versport Super Admin',
    isActive: true,
    mustChangePassword: false,
  },
  team: null,
  assignedSports: [],
};

const baseDivision = {
  id: divisionId,
  eventId,
  sportId,
  name: 'ฟุตบอลชาย รุ่นทั่วไป',
  format: 'knockout' as const,
  thirdPlaceRule: 'single' as const,
  scoreType: 'points' as const,
  tieBreakerRules: { schema_version: 1, criteria: ['points'] },
  scoringConfig: null,
  qualificationConfig: null,
  createdAt: ts,
  updatedAt: ts,
};

const baseSport = {
  id: sportId,
  eventId,
  name: 'ฟุตบอล',
  slug: 'football',
  sportCategory: 'team' as const,
  iconUrl: null,
  coverImage: null,
  description: 'ฟุตบอล 11 คน',
  rulesContent: null,
  rulebookUrl: null,
  defaultVenueId: venueId,
  contactInfo: null,
  minAthletesPerTeam: 11,
  maxAthletesPerTeam: 22,
  defaultMatchDurationMin: 90,
  isActive: true,
  createdAt: ts,
  updatedAt: ts,
  divisions: [baseDivision],
};

const baseMatch = {
  id: matchId,
  eventId,
  divisionId,
  sportId,
  venueId,
  roundNumber: 1,
  matchNumber: 1,
  stage: 'รอบรองชนะเลิศ',
  groupName: null,
  startAt: '2026-12-16T03:00:00.000Z',
  durationMinutes: 60,
  scheduledEndAt: '2026-12-16T04:00:00.000Z',
  status: 'scheduled' as const,
  isBye: false,
  nextMatchId: null,
  nextSlot: null,
  loserNextMatchId: null,
  loserNextSlot: null,
  resultStatus: 'pending' as const,
  isProvisional: true,
  reportedBy: null,
  verifiedBy: null,
  verifiedAt: null,
  officializedAt: null,
  isUnlocked: false,
  unlockedBy: null,
  unlockedAt: null,
  version: 2,
  entries: [
    {
      id: '10000000-0000-4000-8000-000000000201',
      entryId: entry1Id,
      slot: 1,
      teamId: team1Id,
      teamName: 'ทีมสีแดง',
      teamShortName: 'RED',
      teamColorHex: '#DC2626',
      scoreNumeric: 2,
      scoreDisplay: '2',
      scoreDetail: { schema_version: 1, score_type: 'points' },
      outcome: null,
      rankPosition: null,
      version: 2,
    },
    {
      id: '10000000-0000-4000-8000-000000000202',
      entryId: entry2Id,
      slot: 2,
      teamId: team2Id,
      teamName: 'ทีมสีน้ำเงิน',
      teamShortName: 'BLUE',
      teamColorHex: '#2563EB',
      scoreNumeric: 1,
      scoreDisplay: '1',
      scoreDetail: { schema_version: 1, score_type: 'points' },
      outcome: null,
      rankPosition: null,
      version: 2,
    },
  ],
  createdAt: ts,
  updatedAt: ts,
};

function apiErrorResponse(
  code: string,
  status: number,
  message = `Error ${code}`,
  details: Array<{ field?: string; code?: string; message: string }> = [],
) {
  return Response.json(
    {
      error: {
        code,
        message,
        details,
        request_id: 'req-admin-test',
        timestamp: ts,
      },
    },
    { status },
  );
}

async function loginAsSuperAdmin(auth: ReturnType<typeof createRealAuth>) {
  const outcome = await auth.adapter.login('superadmin', 'Admin@Versport2026!');
  if (outcome.kind !== 'authenticated') throw new Error('Expected authenticated session');
  auth.session.accept(outcome.grant, auth.session.getSnapshot().epoch);
}

test.describe('Super Admin & Event Admin service-to-client integration', () => {
  let previousMode: string | undefined;
  let previousOrigin: string | undefined;

  test.beforeEach(() => {
    previousMode = process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT;
    previousOrigin = process.env.VERSPORT_API_INTERNAL_ORIGIN;
    process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT = 'real';
    process.env.VERSPORT_API_INTERNAL_ORIGIN = 'http://api:4000';
    Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
    Object.defineProperty(globalThis, 'document', {
      value: { cookie: `versport_csrf_token=${csrfToken}` },
      configurable: true,
    });
  });

  test.afterEach(() => {
    if (previousMode === undefined) delete process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT;
    else process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT = previousMode;
    if (previousOrigin === undefined) delete process.env.VERSPORT_API_INTERNAL_ORIGIN;
    else process.env.VERSPORT_API_INTERNAL_ORIGIN = previousOrigin;
    Reflect.deleteProperty(globalThis, 'window');
    Reflect.deleteProperty(globalThis, 'document');
    mock.restoreAll();
  });

  test('Super Admin adapter reads snapshot, mutates events & accounts, and refreshes expired tokens', async () => {
    let tokenExpiredOnce = true;
    const calls: string[] = [];

    mock.method(globalThis, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = init?.method ?? 'GET';
      const headers = new Headers(init?.headers);
      calls.push(`${method} ${url}`);

      if (url === '/api/v1/auth/login') {
        return Response.json({
          mfaRequired: false,
          accessToken: 'token-initial',
          tokenType: 'Bearer',
          expiresIn: 900,
          csrfToken,
          user: baseAdminUser,
        });
      }
      if (url === '/api/v1/users/me/memberships') {
        return Response.json({ items: [] });
      }
      if (url === '/api/v1/auth/refresh') {
        return Response.json({
          mfaRequired: false,
          accessToken: 'token-refreshed',
          tokenType: 'Bearer',
          expiresIn: 900,
          csrfToken,
          user: baseAdminUser,
        });
      }
      if (url.startsWith('/api/v1/admin/events?')) {
        if (tokenExpiredOnce && headers.get('authorization') === 'Bearer token-initial') {
          tokenExpiredOnce = false;
          return apiErrorResponse('TOKEN_EXPIRED', 401);
        }
        return Response.json({
          items: [baseEvent],
          pagination: { page: 1, limit: 100, total: 1, totalPages: 1 },
        });
      }
      if (url === `/api/v1/admin/events/${eventId}`) {
        return Response.json({
          ...baseEvent,
          counts: { venues: 2, sports: 3, divisions: 4, teams: 8, matches: 12 },
        });
      }
      if (url.startsWith(`/api/v1/admin/events/${eventId}/memberships?`)) {
        return Response.json({
          items: [baseMembershipItem],
          meta: { page: 1, limit: 100, total: 1, totalPages: 1 },
        });
      }
      if (url.startsWith('/api/v1/admin/users?')) {
        return Response.json({
          items: [baseAdminUser],
          meta: { page: 1, limit: 100, total: 1, totalPages: 1 },
        });
      }
      if (url === '/api/v1/admin/events' && method === 'POST') {
        const body = JSON.parse(String(init?.body));
        if (body.slug === 'versport-demo') {
          return apiErrorResponse('CONFLICT_DUPLICATE', 409, 'Event slug already exists');
        }
        return Response.json(
          { ...baseEvent, id: clonedEventId, slug: body.slug, name: body.name, status: 'draft' },
          { status: 201 },
        );
      }
      if (url === `/api/v1/admin/events/${eventId}/clone` && method === 'POST') {
        return Response.json(
          {
            event: { ...baseEvent, id: clonedEventId, slug: 'versport-2570', status: 'draft' },
            clonedSummary: {
              sourceEventId: eventId,
              venuesCopied: 2,
              sportsCopied: 3,
              divisionsCopied: 4,
              themeCopied: true,
            },
          },
          { status: 201 },
        );
      }
      if (url === `/api/v1/admin/events/${eventId}/status` && method === 'PATCH') {
        const body = JSON.parse(String(init?.body));
        return Response.json({ ...baseEvent, status: body.status });
      }
      if (url === '/api/v1/admin/users' && method === 'POST') {
        const body = JSON.parse(String(init?.body));
        return Response.json(
          {
            user: {
              ...baseAdminUser,
              id: user2Id,
              username: body.username,
              email: body.email,
              isActive: false,
              mustChangePassword: true,
              passwordChangedAt: null,
            },
            activationEmailQueued: true,
          },
          { status: 201 },
        );
      }
      if (url === `/api/v1/admin/users/${user2Id}/resend-activation`) {
        return Response.json({ success: true, expiresIn: 86400 });
      }
      if (url === `/api/v1/admin/users/${user2Id}/unlock`) {
        return Response.json({ ...baseAdminUser, id: user2Id, isLocked: false });
      }
      if (url === `/api/v1/admin/users/${user2Id}/send-password-reset`) {
        return Response.json({ success: true, expiresIn: 86400 });
      }
      if (url === `/api/v1/admin/users/${user2Id}/revoke-sessions`) {
        return Response.json({ success: true, revokedSessions: 2 });
      }
      if (url === `/api/v1/admin/events/${eventId}/memberships` && method === 'POST') {
        return Response.json(
          { membership: baseMembershipItem, userCreated: false, activationEmailQueued: false },
          { status: 201 },
        );
      }
      if (
        url === `/api/v1/admin/events/${eventId}/memberships/${membershipId}` &&
        method === 'DELETE'
      ) {
        return Response.json({ ...baseMembershipItem, isActive: false });
      }
      throw new Error(`Unexpected fetch: ${method} ${url}`);
    });

    const auth = createRealAuth();
    await loginAsSuperAdmin(auth);
    const superAdmin = createRealSuperAdminAdapter(auth.request);

    // read() auto-recovers from 401 TOKEN_EXPIRED and aggregates counts + memberships
    const snapshot = await superAdmin.read();
    expect(calls).toContain('POST /api/v1/auth/refresh');
    expect(snapshot.events).toHaveLength(1);
    expect(snapshot.events[0]!.counts).toEqual({
      venues: 2,
      sports: 3,
      divisions: 4,
      teams: 8,
      matches: 12,
    });
    expect(snapshot.users[0]!.memberships).toEqual([
      {
        membershipId,
        eventId,
        role: 'event_admin',
        isActive: true,
        teamId: null,
        teamName: null,
        assignedSports: [],
      },
    ]);

    // Duplicate slug maps to PlatformError with field='slug'
    await expect(
      superAdmin.createEvent({
        slug: 'versport-demo',
        name: 'Duplicate',
        institutionName: 'Inst',
        teamLabel: 'ทีม',
        isPublic: true,
        startDate: null,
        endDate: null,
      }),
    ).rejects.toMatchObject({ name: 'Error', field: 'slug' });
    await expect(
      superAdmin.createEvent({
        slug: 'versport-demo',
        name: 'Duplicate',
        institutionName: 'Inst',
        teamLabel: 'ทีม',
        isPublic: true,
        startDate: null,
        endDate: null,
      }),
    ).rejects.toBeInstanceOf(PlatformError);

    // Clone caches summary
    const cloned = await superAdmin.cloneEvent(eventId, {
      slug: 'versport-2570',
      name: 'Versport 2570',
      institutionName: 'มหาวิทยาลัยตัวอย่าง',
      teamLabel: 'ทีม',
      isPublic: true,
      startDate: null,
      endDate: null,
      includeVenues: true,
      includeSportsAndDivisions: true,
      includeTheme: true,
    });
    expect(cloned.clonedSummary.venuesCopied).toBe(2);

    // Status transition supports all 5 states (including suspended)
    const suspended = await superAdmin.updateEventStatus(eventId, {
      status: 'suspended',
      reason: 'Maintenance window',
    });
    expect(suspended.status).toBe('suspended');

    // User creation and real management actions
    const createdUser = await superAdmin.createUser({
      username: 'new.admin',
      email: 'new.admin@versport.local',
      fullName: 'New Event Admin',
      sendActivationEmail: true,
    });
    expect(createdUser.activationEmailQueued).toBe(true);
    expect((await superAdmin.resendActivation!(user2Id)).expiresIn).toBe(86400);
    expect((await superAdmin.unlockUser!(user2Id)).isLocked).toBe(false);
    expect((await superAdmin.sendPasswordReset!(user2Id)).expiresIn).toBe(86400);
    expect((await superAdmin.revokeSessions!(user2Id)).revokedSessions).toBe(2);
    await superAdmin.appointMember(eventId, { userId: user2Id, role: 'event_admin' });
    await superAdmin.deactivateMembership!(eventId, membershipId);
  });

  test('Event Admin adapter loads full ManagementData and executes all CRUD, scoring, placement, and membership mutations', async () => {
    const idempotencyKeys: string[] = [];
    const uploadedTargets: string[] = [];
    const memberWrites: { method: string; body: unknown }[] = [];

    mock.method(globalThis, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = init?.method ?? 'GET';
      const headers = new Headers(init?.headers);
      const idem = headers.get('idempotency-key');
      if (idem) idempotencyKeys.push(`${method} ${url} -> ${idem}`);

      if (url === '/api/v1/auth/login') {
        return Response.json({
          mfaRequired: false,
          accessToken: 'token-ea',
          tokenType: 'Bearer',
          expiresIn: 900,
          csrfToken,
          user: baseAdminUser,
        });
      }
      if (url === '/api/v1/users/me/memberships') return Response.json({ items: [] });

      // Read endpoints for management(slug)
      if (url === '/api/v1/e/versport-demo/settings' && method === 'GET') {
        return Response.json(baseEvent);
      }
      if (url.startsWith('/api/v1/e/versport-demo/news?')) {
        return Response.json({
          items: [
            {
              id: newsId,
              eventId,
              authorId: userId,
              title: 'ประกาศเปิดสนาม',
              slug: 'opening-day',
              category: 'ประกาศ',
              content: 'ยินดีต้อนรับสู่การแข่งขัน',
              coverImage: null,
              isPinned: true,
              isTicker: false,
              tickerExpiresAt: null,
              status: 'published',
              publishedAt: ts,
              createdAt: ts,
              updatedAt: ts,
            },
          ],
          pagination: { page: 1, limit: 100, total: 1, totalPages: 1 },
        });
      }
      if (url.startsWith('/api/v1/e/versport-demo/sports?')) {
        return Response.json({
          items: [baseSport],
          pagination: { page: 1, limit: 100, total: 1, totalPages: 1 },
        });
      }
      if (url.startsWith('/api/v1/e/versport-demo/teams?')) {
        return Response.json({
          items: [
            {
              id: team1Id,
              eventId,
              name: 'ทีมสีแดง',
              shortName: 'RED',
              colorHex: '#DC2626',
              logoUrl: null,
              createdAt: ts,
              updatedAt: ts,
            },
            {
              id: team2Id,
              eventId,
              name: 'ทีมสีน้ำเงิน',
              shortName: 'BLUE',
              colorHex: '#2563EB',
              logoUrl: null,
              createdAt: ts,
              updatedAt: ts,
            },
          ],
          pagination: { page: 1, limit: 100, total: 2, totalPages: 1 },
        });
      }
      if (url.startsWith('/api/v1/e/versport-demo/venues?')) {
        return Response.json({
          items: [
            {
              id: venueId,
              eventId,
              name: 'สนามฟุตบอลกลาง',
              locationNote: 'อาคารกีฬา',
              mapLat: 13.8199,
              mapLng: 100.0442,
              mapImageUrl: null,
              googleMapsUrl: null,
              qrCodeToken: 'qr-token-1',
              createdAt: ts,
              updatedAt: ts,
            },
          ],
          pagination: { page: 1, limit: 100, total: 1, totalPages: 1 },
        });
      }
      if (url === '/api/v1/e/versport-demo/matches' && method === 'GET') {
        return Response.json([baseMatch]);
      }
      if (url === '/api/v1/e/versport-demo/medals') {
        return Response.json({
          eventId,
          cached: false,
          calculatedAt: ts,
          standings: [
            {
              rank: 1,
              teamId: team1Id,
              teamName: 'ทีมสีแดง',
              shortName: 'RED',
              colorHex: '#DC2626',
              logoUrl: null,
              gold: 1,
              silver: 0,
              bronze: 0,
              totalMedals: 1,
              totalPoints: 10,
            },
          ],
        });
      }
      if (url.startsWith('/api/v1/e/versport-demo/memberships?')) {
        return Response.json({
          items: [baseMembershipItem],
          meta: { page: 1, limit: 100, total: 1, totalPages: 1 },
        });
      }
      if (url === `/api/v1/e/versport-demo/divisions/${divisionId}/entries` && method === 'GET') {
        return Response.json([
          {
            id: entry1Id,
            eventId,
            divisionId,
            teamId: team1Id,
            athleteId: null,
            groupName: null,
            seedNumber: 1,
            status: 'active',
            createdAt: ts,
            updatedAt: ts,
          },
          {
            id: entry2Id,
            eventId,
            divisionId,
            teamId: team2Id,
            athleteId: null,
            groupName: null,
            seedNumber: 2,
            status: 'active',
            createdAt: ts,
            updatedAt: ts,
          },
        ]);
      }
      if (
        url === `/api/v1/e/versport-demo/divisions/${divisionId}/placements` &&
        method === 'GET'
      ) {
        return Response.json([
          {
            id: placementId,
            eventId,
            divisionId,
            entryId: entry1Id,
            teamId: team1Id,
            teamName: 'ทีมสีแดง',
            rank: 1,
            medalType: 'gold',
            points: 10,
            createdAt: ts,
            updatedAt: ts,
          },
        ]);
      }

      // Mutations
      if (url === '/api/v1/e/versport-demo/assets/logo' && method === 'POST') {
        uploadedTargets.push('logo');
        return Response.json({
          assetType: 'logo',
          url: 'http://localhost:9000/versport-public/logo.png',
          key: 'logo.png',
          mimeType: 'image/png',
        });
      }
      if (url === '/api/v1/e/versport-demo/settings' && method === 'PATCH') {
        const body = JSON.parse(String(init?.body));
        expect(body).toMatchObject({
          description: 'คำอธิบายใหม่',
          themeConfig: {
            schema_version: 1,
            primary_color: '#059669',
            background_color: '#0F172A',
            font_family: 'Sarabun',
          },
        });
        expect(body).not.toHaveProperty('logoUrl');
        expect(body).not.toHaveProperty('startDate');
        return Response.json({
          ...baseEvent,
          ...body,
          logoUrl: 'http://localhost:9000/versport-public/logo.png',
        });
      }
      if (url === '/api/v1/e/versport-demo/matches' && method === 'POST') {
        return apiErrorResponse('CONFLICT_SCHEDULE', 409, 'Venue overlap detected', [
          { field: matchId, message: 'Overlap with existing match' },
        ]);
      }
      if (url === `/api/v1/e/versport-demo/matches/${matchId}/score` && method === 'PATCH') {
        return Response.json({ ...baseMatch, resultStatus: 'live_provisional', version: 3 });
      }
      if (url === `/api/v1/e/versport-demo/matches/${matchId}/verify` && method === 'POST') {
        return Response.json({ ...baseMatch, resultStatus: 'verified', version: 4 });
      }
      if (url === `/api/v1/e/versport-demo/matches/${matchId}/unlock-impact` && method === 'GET') {
        return Response.json({
          matchId,
          downstreamMatches: [],
          affectedPlacementIds: [placementId],
          affectedActiveCertificateIds: [],
          impactHash: '0123456789abcdef',
        });
      }
      if (url === `/api/v1/e/versport-demo/matches/${matchId}/unlock` && method === 'POST') {
        return Response.json({
          match: { ...baseMatch, isUnlocked: true, version: 5 },
          cascadeSummary: {
            resetDownstreamMatches: 0,
            removedPlacements: 1,
            revokedCertificates: 0,
          },
        });
      }
      if (
        url === `/api/v1/e/versport-demo/divisions/${divisionId}/placements` &&
        method === 'PUT'
      ) {
        return Response.json([
          {
            id: placementId,
            eventId,
            divisionId,
            entryId: entry1Id,
            teamId: team1Id,
            teamName: 'ทีมสีแดง',
            rank: 1,
            medalType: 'gold',
            points: 10,
            createdAt: ts,
            updatedAt: ts,
          },
        ]);
      }
      if (url === '/api/v1/e/versport-demo/memberships/lookup' && method === 'POST') {
        return Response.json({
          found: true,
          user: {
            id: user2Id,
            username: 'scorekeeper',
            email: 'scorekeeper@versport.local',
            fullName: 'Scorekeeper Demo',
            isActive: true,
            existingMembershipsInEvent: [],
          },
        });
      }
      if (url === '/api/v1/e/versport-demo/memberships' && method === 'POST') {
        const body = JSON.parse(String(init?.body));
        memberWrites.push({ method, body });
        return Response.json({
          membership: baseMembershipItem,
          userCreated: Boolean(body.createUser),
          activationEmailQueued: body.createUser?.username !== 'delivery-failed',
        });
      }
      if (url === `/api/v1/e/versport-demo/memberships/${membershipId}` && method === 'PATCH') {
        memberWrites.push({ method, body: JSON.parse(String(init?.body)) });
        return Response.json(baseMembershipItem);
      }
      if (
        url === `/api/v1/e/versport-demo/memberships/${membershipId}/sports` &&
        method === 'POST'
      ) {
        memberWrites.push({ method, body: JSON.parse(String(init?.body)) });
        return Response.json({ membershipId, items: [] });
      }
      if (
        url === `/api/v1/e/versport-demo/memberships/${membershipId}/sports` &&
        method === 'PUT'
      ) {
        memberWrites.push({ method, body: JSON.parse(String(init?.body)) });
        return Response.json({ membershipId, items: [] });
      }
      if (
        url === `/api/v1/e/versport-demo/memberships/${membershipId}/sports/${sportId}` &&
        method === 'DELETE'
      ) {
        return Response.json({ success: true, membershipId, revokedSportId: sportId });
      }

      throw new Error(`Unexpected fetch: ${method} ${url}`);
    });

    const auth = createRealAuth();
    await loginAsSuperAdmin(auth);
    const ea = createRealEventAdminAdapter(auth.request);

    // 1. Load complete management snapshot
    const data = await ea.management('versport-demo');
    expect(data.event.slug).toBe('versport-demo');
    expect(data.sports).toHaveLength(1);
    expect(data.divisions).toHaveLength(1);
    expect(data.teams).toHaveLength(2);
    expect(data.entries).toHaveLength(2);
    expect(data.matches).toHaveLength(1);
    expect(data.matches[0]!.scoreDisplay).toBe('2 : 1');
    expect(data.placements).toHaveLength(1);
    expect(data.medals[0]!.gold).toBe(1);
    expect(data.members).toHaveLength(1);

    // 2. Save theme uploads data-URL logo via multipart endpoint
    const updated = await ea.saveTheme(
      'versport-demo',
      {
        ...data.event,
        description: 'คำอธิบายใหม่',
        teamLabel: 'ทีม',
        visibility: 'public',
        theme: {
          preset: 'Universal',
          mode: 'dark',
          font: 'Sarabun',
          assets: {
            logo: {
              name: 'logo.png',
              src: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7+8jQAAAAASUVORK5CYII=',
            },
          },
        },
      },
      data.event,
    );
    expect(uploadedTargets).toEqual(['logo']);
    expect(updated.theme).toMatchObject({ preset: 'Universal', mode: 'dark', font: 'Sarabun' });

    // 3. Schedule overlap maps 409 CONFLICT_SCHEDULE -> ScheduleConflict
    await expect(
      ea.createScheduleMatch('versport-demo', {
        divisionId,
        roundNumber: 1,
        matchNumber: 2,
        venueId,
        startAt: '2026-12-16T03:00:00.000Z',
        durationMinutes: 60,
      }),
    ).rejects.toBeInstanceOf(ScheduleConflict);

    // 4. Score & verify forward Idempotency-Key header
    await ea.saveProvisional('versport-demo', matchId, {
      version: 2,
      client_request_id: 'req-score-001',
      entries: [
        { entryId: entry1Id, scoreNumeric: 3 },
        { entryId: entry2Id, scoreNumeric: 1 },
      ],
    });
    await ea.verifyResult('versport-demo', matchId, {
      version: 3,
      client_request_id: 'req-verify-001',
      note: 'Verified',
    });
    expect(idempotencyKeys).toContain(
      `PATCH /api/v1/e/versport-demo/matches/${matchId}/score -> req-score-001`,
    );
    expect(idempotencyKeys).toContain(
      `POST /api/v1/e/versport-demo/matches/${matchId}/verify -> req-verify-001`,
    );

    // 5. Preview unlock resolves cached placement + unlocks
    const impact = await ea.previewUnlock('versport-demo', matchId);
    expect(impact.impactHash).toBe('0123456789abcdef');
    expect(impact.affectedPlacements).toHaveLength(1);
    await ea.unlock('versport-demo', matchId, {
      version: 4,
      expectedImpactHash: impact.impactHash,
      confirmCascade: true,
      reason: 'Correction after referee review',
    });

    // 6. Placements & Member lookup + sport assignment
    await ea.replacePlacements(
      'versport-demo',
      divisionId,
      [{ entryId: entry1Id, rank: 1, medalType: 'gold', points: 10 }],
      data.placements,
    );
    const found = await ea.lookupMember('versport-demo', { email: 'scorekeeper@versport.local' });
    expect(found?.canLink).toBe(true);
    await expect(
      ea.createMember('versport-demo', { userId: user2Id, role: 'team_manager', teamId: team1Id }),
    ).resolves.toEqual({ invitation: 'none' });
    const createUser = {
      username: 'new-scorekeeper',
      email: 'new@example.test',
      fullName: 'New Scorekeeper',
    };
    await expect(
      ea.createMember('versport-demo', { createUser, role: 'scorekeeper', teamId: null }),
    ).resolves.toEqual({ invitation: 'simulated' });
    await expect(
      ea.createMember('versport-demo', {
        createUser: { ...createUser, username: 'delivery-failed' },
        role: 'scorekeeper',
      }),
    ).resolves.toEqual({ invitation: 'failed' });
    await ea.updateMember('versport-demo', membershipId, { role: 'team_manager', teamId: team1Id });
    await ea.updateMember('versport-demo', membershipId, { isActive: false });
    await ea.changeMemberSports('versport-demo', membershipId, {
      kind: 'assign',
      sportIds: [sportId],
    });
    await ea.changeMemberSports('versport-demo', membershipId, {
      kind: 'replace',
      sportIds: [sportId],
    });
    await ea.changeMemberSports('versport-demo', membershipId, { kind: 'replace', sportIds: [] });
    expect(memberWrites).toEqual([
      { method: 'POST', body: { userId: user2Id, role: 'team_manager', teamId: team1Id } },
      { method: 'POST', body: { createUser, role: 'scorekeeper' } },
      {
        method: 'POST',
        body: { createUser: { ...createUser, username: 'delivery-failed' }, role: 'scorekeeper' },
      },
      { method: 'PATCH', body: { role: 'team_manager', teamId: team1Id } },
      { method: 'PATCH', body: { isActive: false } },
      { method: 'POST', body: { sportIds: [sportId] } },
      { method: 'PUT', body: { sportIds: [sportId] } },
      { method: 'PUT', body: { sportIds: [] } },
    ]);
    await ea.changeMemberSports('versport-demo', membershipId, {
      kind: 'revoke',
      sportId,
    });

    // 7. Unsupported public/staff methods throw AdapterError('UNAVAILABLE')
    await expect(ea.directory()).rejects.toBeInstanceOf(AdapterError);
  });

  test('Event Admin retries the same team after a failed logo upload without creating a duplicate', async () => {
    const path = '/api/v1/e/versport-demo/teams';
    const dto = {
      id: team1Id,
      eventId,
      name: 'Logo retry',
      shortName: 'QA',
      colorHex: '#2563EB',
      logoUrl: null,
      createdAt: ts,
      updatedAt: ts,
    };
    let creates = 0;
    let patches = 0;
    let uploads = 0;
    mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
      if (url === path && init.method === 'POST') {
        creates += 1;
        expect(JSON.parse(String(init.body))).toEqual({
          name: 'Logo retry',
          shortName: 'QA',
          colorHex: '#2563EB',
        });
        return Response.json(dto);
      }
      if (url === `${path}/${team1Id}` && init.method === 'PATCH') {
        patches += 1;
        expect(JSON.parse(String(init.body))).toEqual({
          name: 'Corrected team',
          shortName: 'QA',
          colorHex: '#2563EB',
        });
        return Response.json({ ...dto, name: 'Corrected team' });
      }
      if (url === `${path}/${team1Id}/logo` && init.method === 'POST') {
        uploads += 1;
        expect(init.body).toBeInstanceOf(FormData);
        if (uploads === 1) return apiErrorResponse('VALIDATION_FAILED', 422, 'Logo was rejected');
        return Response.json({ ...dto, logoUrl: 'https://example.test/team.webp' });
      }
      throw new Error(`Unexpected request ${init.method} ${url}`);
    });
    const adapter = createRealEventAdminAdapter((perform) => perform('synthetic-token'));
    const input = {
      id: 'local-team-draft',
      name: 'Logo retry',
      abbreviation: 'QA',
      color: '#2563EB',
      description: '',
      logoUrl:
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7+8jQAAAAASUVORK5CYII=',
    };
    await expect(adapter.saveRecord('versport-demo', 'teams', input)).rejects.toMatchObject({
      code: 'VALIDATION',
    });
    await adapter.saveRecord('versport-demo', 'teams', { ...input, name: 'Corrected team' });
    await adapter.saveRecord('versport-demo', 'teams', { ...input, name: 'Corrected team' });
    expect({ creates, patches, uploads }).toEqual({ creates: 1, patches: 2, uploads: 2 });
  });

  test('Event Admin retries a venue map upload without creating another venue', async () => {
    const venue = {
      id: venueId,
      eventId,
      name: 'Retry venue',
      locationNote: null,
      mapLat: 0,
      mapLng: 0,
      mapImageUrl: null,
      googleMapsUrl: 'https://www.google.com/maps?q=0,0',
      qrCodeToken: 'fixture-venue-token',
      createdAt: ts,
      updatedAt: ts,
    };
    let creates = 0;
    let patches = 0;
    let uploads = 0;
    mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
      if (url === '/api/v1/e/versport-demo/venues' && init.method === 'POST') {
        creates++;
        expect(JSON.parse(String(init.body))).toEqual({
          name: 'Retry venue',
          locationNote: null,
          mapLat: 0,
          mapLng: 0,
        });
        return Response.json(venue, { status: 201 });
      }
      if (url === `/api/v1/e/versport-demo/venues/${venueId}` && init.method === 'PATCH') {
        patches++;
        return Response.json(venue);
      }
      if (url === `/api/v1/e/versport-demo/venues/${venueId}/map-image` && init.method === 'POST') {
        uploads++;
        expect(init.body).toBeInstanceOf(FormData);
        if (uploads === 1) return apiErrorResponse('VALIDATION_FAILED', 422, 'Map rejected');
        return Response.json({
          ...venue,
          mapImageUrl: 'http://localhost:9000/versport-public/map.webp',
        });
      }
      throw new Error(`Unexpected ${init.method} ${url}`);
    });
    const adapter = createRealEventAdminAdapter((perform) => perform('fixture-token'));
    const input = {
      id: 'local-venue-draft',
      name: 'Retry venue',
      latitude: 0,
      longitude: 0,
      mapUrl:
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7+8jQAAAAASUVORK5CYII=',
    };
    await expect(adapter.saveRecord('versport-demo', 'venues', input)).rejects.toMatchObject({
      code: 'VALIDATION',
    });
    await adapter.saveRecord('versport-demo', 'venues', input);
    await adapter.saveRecord('versport-demo', 'venues', input);
    expect({ creates, patches, uploads }).toEqual({ creates: 1, patches: 2, uploads: 2 });
  });

  test('Event Admin resumes publishing the same draft after a failed cover upload', async () => {
    const path = '/api/v1/e/versport-demo/news';
    const coverUrl = 'http://localhost:9000/versport-public/cover.png';
    const command = {
      title: 'Competition notice',
      slug: 'competition-notice',
      category: 'announcement',
      content: '**Update**',
      isPinned: true,
      status: 'scheduled' as const,
      publishedAt: '2027-01-01T03:00:00.000Z',
    };
    const draft = {
      ...command,
      status: 'draft',
      publishedAt: null,
      id: newsId,
      eventId,
      authorId: userId,
      coverImage: null,
      isTicker: false,
      tickerExpiresAt: null,
      createdAt: ts,
      updatedAt: ts,
    };
    let uploaded = false;
    let created = 0;
    const method = mock.method(globalThis, 'fetch', async (url: string, init: RequestInit) => {
      if (url === path && init.method === 'POST') {
        created += 1;
        expect(JSON.parse(String(init.body))).toMatchObject({ status: 'draft', publishedAt: null });
        return Response.json(draft);
      }
      if (url === `${path}/${newsId}/cover` && init.method === 'POST') {
        expect(init.body).toBeInstanceOf(FormData);
        if (!uploaded) {
          uploaded = true;
          return apiErrorResponse('VALIDATION_FAILED', 422, 'Cover upload was rejected');
        }
        return Response.json({ ...draft, coverImage: coverUrl });
      }
      if (url === `${path}/${newsId}` && init.method === 'PATCH') {
        const body = JSON.parse(String(init.body));
        expect(body).toMatchObject({ status: 'scheduled', publishedAt: command.publishedAt });
        expect(body).not.toHaveProperty('coverImage');
        return Response.json({ ...draft, ...body, coverImage: coverUrl });
      }
      throw new Error(`Unexpected request ${init.method} ${url}`);
    });
    const adapter = createRealEventAdminAdapter((perform) => perform('synthetic-token'));
    const cover =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7+8jQAAAAASUVORK5CYII=';
    let savedId: string | undefined;
    await expect(
      adapter.saveNews('versport-demo', undefined, command, cover, (id) => {
        savedId = id;
      }),
    ).rejects.toMatchObject({ code: 'VALIDATION' });
    expect(savedId).toBe(newsId);
    await adapter.saveNews('versport-demo', savedId, command, cover);
    expect(created).toBe(1);
    expect(method.mock.callCount()).toBe(4);
    expect(adapter.takeNewsReceipt('versport-demo')).toBe('scheduled');
  });

  test('Super Admin Set 1: updateUser, updateMembership, overview report, CSV export, and audit logs', async () => {
    const calls: string[] = [];
    mock.method(globalThis, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = init?.method ?? 'GET';
      calls.push(`${method} ${url}`);

      if (url === '/api/v1/auth/login') {
        return Response.json({
          mfaRequired: false,
          accessToken: 'token-sa-set1',
          tokenType: 'Bearer',
          expiresIn: 900,
          csrfToken,
          user: baseAdminUser,
        });
      }
      if (url === '/api/v1/users/me/memberships') {
        return Response.json({ items: [] });
      }
      if (url === `/api/v1/admin/users/${user2Id}` && method === 'PATCH') {
        const body = JSON.parse(String(init?.body));
        return Response.json({
          ...baseAdminUser,
          id: user2Id,
          fullName: body.fullName ?? 'Updated Staff',
          isActive: body.isActive ?? true,
        });
      }
      if (
        url === `/api/v1/admin/events/${eventId}/memberships/${membershipId}` &&
        method === 'PATCH'
      ) {
        const body = JSON.parse(String(init?.body));
        return Response.json({
          ...baseMembershipItem,
          role: body.role ?? 'scorekeeper',
          isActive: body.isActive ?? true,
        });
      }
      if (url === '/api/v1/admin/reports/export' && method === 'POST') {
        return new Response('eventId,slug\n1,versport-demo\n', {
          status: 200,
          headers: { 'Content-Type': 'text/csv; charset=utf-8' },
        });
      }
      if (url.startsWith('/api/v1/admin/reports/overview')) {
        return Response.json({
          generatedAt: ts,
          filters: { year: 2026, status: 'active' },
          totals: {
            totalEvents: 1,
            totalInstitutions: 1,
            byStatus: { draft: 0, pending: 0, active: 1, suspended: 0, archived: 0 },
            totalTeams: 8,
            totalAthletes: 44,
            totalMatches: 12,
            officialMatches: 6,
            completionRatePercent: 50,
          },
          events: [
            {
              eventId,
              slug: 'versport-demo',
              name: 'กีฬาสาธิต Versport',
              institutionName: 'มหาวิทยาลัยตัวอย่าง',
              status: 'active',
              startDate: '2026-12-15',
              endDate: '2026-12-20',
              teamsCount: 8,
              athletesCount: 44,
              matchesCount: 12,
              officialMatchesCount: 6,
              progressPercent: 50,
            },
          ],
        });
      }
      if (url.startsWith('/api/v1/admin/audit-logs')) {
        return Response.json({
          items: [
            {
              id: '10000000-0000-4000-8000-000000000500',
              eventId: null,
              userId,
              actor: { id: userId, username: 'superadmin', fullName: 'Versport Super Admin' },
              action: 'EVENT_CREATED',
              targetTable: 'events',
              targetId: eventId,
              oldValue: null,
              newValue: { slug: 'versport-demo' },
              reason: null,
              disputeNote: null,
              ipAddress: '127.0.0.1',
              userAgent: 'playwright',
              createdAt: ts,
            },
          ],
          pagination: { page: 1, limit: 25, total: 1, totalPages: 1 },
        });
      }
      throw new Error(`Unexpected fetch: ${method} ${url}`);
    });

    const auth = createRealAuth();
    await loginAsSuperAdmin(auth);
    const sa = createRealSuperAdminAdapter(auth.request);

    const updatedUser = await sa.updateUser!(user2Id, {
      fullName: 'Staff Updated',
      isActive: true,
    });
    expect(updatedUser.fullName).toBe('Staff Updated');

    await sa.updateMembership!(eventId, membershipId, {
      role: 'scorekeeper',
      isActive: true,
    });

    const report = await sa.getOverviewReport!({ year: 2026, status: 'active' });
    expect(report.totals.completionRatePercent).toBe(50);
    expect(report.events).toHaveLength(1);

    const exported = await sa.exportOverviewReport!({ format: 'csv', year: 2026 });
    expect(exported.filename).toContain('.csv');
    expect(await exported.blob.text()).toContain('versport-demo');

    const logs = await sa.listAuditLogs!({ scope: 'platform', page: 1, limit: 25 });
    expect(logs.items).toHaveLength(1);
    expect(logs.items[0].action).toBe('EVENT_CREATED');
    expect(calls).toContain(`PATCH /api/v1/admin/users/${user2Id}`);
    expect(calls).toContain(`PATCH /api/v1/admin/events/${eventId}/memberships/${membershipId}`);
  });

  test('Event Admin Sets 2 & 3: extended APIs validate & decode all responses accurately', async () => {
    const athleteId = '10000000-0000-4000-8000-000000000301';
    const disputeId = '10000000-0000-4000-8000-000000000302';
    const certId = '10000000-0000-4000-8000-000000000303';
    const mediaId = '10000000-0000-4000-8000-000000000304';
    const exportJobId = '10000000-0000-4000-8000-000000000305';
    const rosterId = '10000000-0000-4000-8000-000000000306';
    const token = 'token-ea-extended';

    const baseAthlete = {
      id: athleteId,
      eventId,
      teamId: team1Id,
      teamName: 'ทีมสีแดง',
      identifierType: 'student_code',
      studentCode: '67010001',
      fullName: 'สมชาย ใจดี',
      photoKey: null,
      photoSignedUrl: null,
      isVerified: false,
      rejectionReason: null,
      consentAt: ts,
      anonymizedAt: null,
      hasActiveEid: false,
      createdAt: ts,
      updatedAt: ts,
    };

    const baseCert = {
      id: certId,
      eventId,
      placementId,
      divisionId,
      teamId: team1Id,
      teamName: 'ทีมสีแดง',
      athleteId,
      athleteName: 'สมชาย ใจดี',
      rank: 1,
      medalType: 'gold' as const,
      verifyCode: 'VS-2026-CERT0001',
      pdfReady: true,
      status: 'active' as const,
      issuedAt: ts,
      revokedAt: null,
      revokedReason: null,
    };

    const baseDispute = {
      id: disputeId,
      eventId,
      matchId,
      teamId: team1Id,
      teamName: 'ทีมสีแดง',
      submittedBy: userId,
      reason: 'คะแนนไม่ตรงใบรายงานผล',
      status: 'open' as const,
      reviewedBy: null,
      decisionNote: null,
      submittedAt: ts,
      resolvedAt: null,
      attachments: [],
      createdAt: ts,
      updatedAt: ts,
    };

    mock.method(globalThis, 'fetch', async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = init?.method ?? 'GET';

      if (url === `/api/v1/e/versport-demo/venues/${venueId}/rotate-qr` && method === 'POST') {
        return Response.json({ id: venueId, qrCodeToken: 'qr-token-new-123' });
      }
      if (
        url === `/api/v1/e/versport-demo/matches/${matchId}/obs-token/rotate` &&
        method === 'POST'
      ) {
        return Response.json({ matchId, obsOverlayToken: 'obs-token-new-456' });
      }
      if (url === `/api/v1/e/versport-demo/divisions/${divisionId}/auto-schedule/preview`) {
        return Response.json({
          divisionId,
          format: 'knockout',
          totalMatches: 1,
          playableMatches: 1,
          byeMatches: 0,
          groupAssignments: [],
          matches: [
            {
              tempKey: 'R1M1',
              roundNumber: 1,
              matchNumber: 1,
              stage: 'รอบชิงชนะเลิศ',
              groupName: null,
              isBye: false,
              status: 'scheduled',
              resultStatus: 'pending',
              nextMatchTempKey: null,
              nextSlot: null,
              loserNextMatchTempKey: null,
              loserNextSlot: null,
              venueId,
              startAt: ts,
              scheduledEndAt: ts,
              durationMinutes: 60,
              slots: [{ slot: 1, entryId: entry1Id, teamId: team1Id, teamName: 'ทีมสีแดง' }],
            },
          ],
        });
      }
      if (url === `/api/v1/e/versport-demo/divisions/${divisionId}/auto-schedule/commit`) {
        return Response.json({
          divisionId,
          format: 'knockout',
          totalMatches: 1,
          playableMatches: 1,
          byeMatches: 0,
          groupAssignments: [],
          matches: [],
          committed: true,
          createdMatchIds: [matchId],
        });
      }
      if (url === `/api/v1/e/versport-demo/divisions/${divisionId}/standings`) {
        return Response.json({
          eventId,
          divisionId,
          divisionName: 'ฟุตบอลชาย รุ่นทั่วไป',
          format: 'round_robin',
          cached: false,
          calculatedAt: ts,
          groups: [
            {
              groupName: null,
              hasManualTieBreak: false,
              rows: [
                {
                  rank: 1,
                  entryId: entry1Id,
                  teamId: team1Id,
                  teamName: 'ทีมสีแดง',
                  shortName: 'RED',
                  colorHex: '#DC2626',
                  logoUrl: null,
                  groupName: null,
                  played: 1,
                  won: 1,
                  drawn: 0,
                  lost: 0,
                  points: 3,
                  goalsFor: 2,
                  goalsAgainst: 1,
                  goalDifference: 1,
                  setsWon: 0,
                  setsLost: 0,
                  setRatio: 0,
                  pointsFor: 0,
                  pointsAgainst: 0,
                  pointRatio: 0,
                  fairPlayPenalty: 0,
                  needsManualTieBreak: false,
                },
              ],
            },
          ],
        });
      }
      if (url === '/api/v1/e/versport-demo/exports' && method === 'POST') {
        return Response.json({
          jobId: exportJobId,
          eventId,
          format: 'xlsx',
          sportId: null,
          status: 'queued',
          isDraft: true,
          fileKey: null,
          requestedByUserId: userId,
          createdAt: ts,
          completedAt: null,
          error: null,
          downloadUrl: null,
        });
      }
      if (url === `/api/v1/e/versport-demo/exports/${exportJobId}` && method === 'GET') {
        return Response.json({
          jobId: exportJobId,
          eventId,
          format: 'xlsx',
          sportId: null,
          status: 'completed',
          isDraft: false,
          fileKey: 'exports/report.xlsx',
          requestedByUserId: userId,
          createdAt: ts,
          completedAt: ts,
          error: null,
          downloadUrl: 'http://localhost:9000/versport/exports/report.xlsx',
          expiresInSeconds: 3600,
        });
      }
      if (url.startsWith('/api/v1/e/versport-demo/audit-logs')) {
        return Response.json({
          items: [],
          pagination: { page: 1, limit: 25, total: 0, totalPages: 0 },
        });
      }
      if (url.startsWith('/api/v1/e/versport-demo/athletes') && method === 'GET') {
        return Response.json({
          items: [baseAthlete],
          pagination: { page: 1, limit: 25, total: 1, totalPages: 1 },
        });
      }
      if (url === `/api/v1/e/versport-demo/teams/${team1Id}/athletes` && method === 'POST') {
        return Response.json(baseAthlete, { status: 201 });
      }
      if (url === `/api/v1/e/versport-demo/athletes/${athleteId}/verify`) {
        return Response.json({ ...baseAthlete, isVerified: true, hasActiveEid: true });
      }
      if (url === `/api/v1/e/versport-demo/athletes/${athleteId}/reject`) {
        return Response.json({ ...baseAthlete, isVerified: false, rejectionReason: 'รูปไม่ชัด' });
      }
      if (url === `/api/v1/e/versport-demo/athletes/${athleteId}/e-id/reissue`) {
        return Response.json({
          athleteId,
          eventId,
          teamId: team1Id,
          teamName: 'ทีมสีแดง',
          fullName: 'สมชาย ใจดี',
          studentCode: '67010001',
          photoSignedUrl: null,
          eIdQrToken: 'eid-qr-jwt-sample',
        });
      }
      if (url.startsWith('/api/v1/e/versport-demo/disputes') && method === 'GET') {
        return Response.json({
          items: [baseDispute],
          pagination: { page: 1, limit: 25, total: 1, totalPages: 1 },
        });
      }
      if (url === `/api/v1/e/versport-demo/disputes/${disputeId}/review`) {
        return Response.json({ ...baseDispute, status: 'upheld', decisionNote: 'ตรวจสอบแล้วถูกต้อง' });
      }
      if (url.startsWith('/api/v1/e/versport-demo/certificates') && method === 'GET') {
        return Response.json({
          items: [baseCert],
          pagination: { page: 1, limit: 25, total: 1, totalPages: 1 },
        });
      }
      if (url === `/api/v1/e/versport-demo/divisions/${divisionId}/certificates/issue`) {
        return Response.json({
          divisionId,
          issuedCount: 1,
          skippedExistingCount: 0,
          certificates: [baseCert],
        });
      }
      if (url === `/api/v1/e/versport-demo/certificates/${certId}/revoke`) {
        return Response.json({
          ...baseCert,
          status: 'revoked',
          revokedAt: ts,
          revokedReason: 'ชื่อสะกดผิด',
        });
      }
      if (url.startsWith('/api/v1/e/versport-demo/media') && method === 'GET') {
        return Response.json({
          items: [],
          pagination: { page: 1, limit: 24, total: 0, totalPages: 0 },
        });
      }
      if (url === `/api/v1/e/versport-demo/media/${mediaId}` && method === 'DELETE') {
        return Response.json({ softDeleted: true, mediaId });
      }
      if (url === `/api/v1/e/versport-demo/matches/${matchId}/roster`) {
        return Response.json({
          matchId,
          eventId,
          divisionId,
          sportId,
          entries: [
            {
              entryId: entry1Id,
              slot: 1,
              teamId: team1Id,
              teamName: 'ทีมสีแดง',
              checkedInCount: 0,
              eligibleCount: 1,
              athletes: [
                {
                  athleteId,
                  studentCode: '67010001',
                  fullName: 'สมชาย ใจดี',
                  isVerified: true,
                  roleInEntry: 'player',
                  checkedIn: false,
                  checkedInAt: null,
                  checkedInBy: null,
                },
              ],
            },
          ],
        });
      }
      if (url === `/api/v1/e/versport-demo/matches/${matchId}/check-in/verify-qr`) {
        return Response.json({
          eligible: true,
          alreadyCheckedIn: false,
          checkedInAt: null,
          matchId,
          entryId: entry1Id,
          slot: 1,
          athlete: {
            id: athleteId,
            teamId: team1Id,
            teamName: 'ทีมสีแดง',
            studentCode: '67010001',
            fullName: 'สมชาย ใจดี',
            isVerified: true,
            photoSignedUrl: null,
          },
        });
      }
      if (url === `/api/v1/e/versport-demo/matches/${matchId}/check-in/confirm`) {
        return Response.json({
          rosterId,
          matchId,
          entryId: entry1Id,
          slot: 1,
          method: 'qr',
          checkedInAt: ts,
          checkedInBy: userId,
          athlete: {
            id: athleteId,
            teamId: team1Id,
            teamName: 'ทีมสีแดง',
            studentCode: '67010001',
            fullName: 'สมชาย ใจดี',
            photoSignedUrl: null,
          },
        });
      }

      throw new Error(`Unexpected fetch: ${method} ${url}`);
    });

    const rotatedQr = await tenantRotateVenueQrApi(token, 'versport-demo', venueId);
    expect(rotatedQr.qrCodeToken).toBe('qr-token-new-123');

    const rotatedObs = await tenantRotateMatchObsTokenApi(token, 'versport-demo', matchId);
    expect(rotatedObs.obsOverlayToken).toBe('obs-token-new-456');

    const preview = await tenantAutoSchedulePreviewApi(token, 'versport-demo', divisionId, {
      durationMinutes: 60,
    });
    expect(preview.totalMatches).toBe(1);

    const committed = await tenantAutoScheduleCommitApi(token, 'versport-demo', divisionId, {
      durationMinutes: 60,
    });
    expect(committed.committed).toBe(true);

    const standings = await tenantDivisionStandingsApi(token, 'versport-demo', divisionId);
    expect(standings.groups[0].rows[0].points).toBe(3);

    const job = await tenantRequestExportApi(token, 'versport-demo', { format: 'xlsx' });
    expect(job.status).toBe('queued');
    const doneJob = await tenantGetExportStatusApi(token, 'versport-demo', exportJobId);
    expect(doneJob.status).toBe('completed');

    const tenantLogs = await tenantListAuditLogsApi(token, 'versport-demo', { page: 1 });
    expect(tenantLogs.items).toEqual([]);

    const athletes = await tenantListAthletesApi(token, 'versport-demo');
    expect(athletes.items).toHaveLength(1);
    const createdAthlete = await tenantCreateTeamAthleteApi(token, 'versport-demo', team1Id, {
      studentCode: '67010001',
      fullName: 'สมชาย ใจดี',
      consentAccepted: true,
    });
    expect(createdAthlete.studentCode).toBe('67010001');
    const verified = await tenantVerifyAthleteApi(token, 'versport-demo', athleteId);
    expect(verified.isVerified).toBe(true);
    const rejected = await tenantRejectAthleteApi(token, 'versport-demo', athleteId, 'รูปไม่ชัด');
    expect(rejected.rejectionReason).toBe('รูปไม่ชัด');
    const eid = await tenantReissueAthleteEidApi(token, 'versport-demo', athleteId);
    expect(eid.eIdQrToken).toBe('eid-qr-jwt-sample');

    const disputes = await tenantListDisputesApi(token, 'versport-demo');
    expect(disputes.items).toHaveLength(1);
    const reviewed = await tenantReviewDisputeApi(token, 'versport-demo', disputeId, {
      status: 'upheld',
      decisionNote: 'ตรวจสอบแล้วถูกต้อง',
    });
    expect(reviewed.status).toBe('upheld');

    const certs = await tenantListCertificatesApi(token, 'versport-demo');
    expect(certs.items).toHaveLength(1);
    const issued = await tenantIssueCertificatesApi(token, 'versport-demo', divisionId);
    expect(issued.issuedCount).toBe(1);
    const revoked = await tenantRevokeCertificateApi(token, 'versport-demo', certId, 'ชื่อสะกดผิด');
    expect(revoked.status).toBe('revoked');

    const mediaList = await tenantListMediaApi(token, 'versport-demo');
    expect(mediaList.items).toEqual([]);
    const deletedMedia = await tenantDeleteMediaApi(token, 'versport-demo', mediaId);
    expect(deletedMedia.softDeleted).toBe(true);

    const roster = await tenantGetMatchRosterApi(token, 'versport-demo', matchId);
    expect(roster.entries[0].athletes[0].fullName).toBe('สมชาย ใจดี');
    const qrCheck = await tenantVerifyCheckinQrApi(
      token,
      'versport-demo',
      matchId,
      'eid-qr-jwt-sample',
    );
    expect(qrCheck.eligible).toBe(true);
    const confirmed = await tenantConfirmCheckinApi(token, 'versport-demo', matchId, {
      method: 'qr',
      token: 'eid-qr-jwt-sample',
    });
    expect(confirmed.method).toBe('qr');
  });
});
