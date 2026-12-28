import { expect, type Page } from '@playwright/test';
import {
  id,
  match,
  matchId,
  member,
  profile,
  sport,
  sportId,
  timestamp,
  venue,
} from './scorekeeper-fixtures';
const workspace = '/e/versport-demo/scorekeeper';

export async function setupScorekeeperService(
  page: Page,
  mode:
    | 'normal'
    | 'conflict'
    | 'lost'
    | 'unassigned'
    | 'legacy-sets'
    | 'full-sets'
    | 'empty'
    | 'official' = 'normal',
  options: {
    membershipId?: string;
    longLabels?: boolean;
    twoMatches?: boolean;
    ranking?: 'points' | 'time';
  } = {},
) {
  let current: Omit<typeof match, 'entries'> & {
    entries: (Omit<(typeof match.entries)[number], 'scoreNumeric'> & {
      scoreNumeric: number | null;
    })[];
  } = structuredClone(match);
  if (options.ranking) {
    const third = {
      ...match.entries[0]!,
      id: id(12),
      entryId: id(22),
      slot: 3,
      teamId: id(32),
      teamName: 'ทีมเขียว',
    };
    current.entries = [...current.entries, third].map((entry) => ({
      ...entry,
      scoreNumeric: null,
    }));
  }
  if (mode === 'legacy-sets' || mode === 'full-sets' || mode === 'official')
    current = {
      ...current,
      entries: current.entries.map((entry, index) => ({ ...entry, scoreNumeric: index ? 1 : 2 })),
    };
  if (mode === 'full-sets' || mode === 'official')
    current = {
      ...current,
      status: 'finished',
      resultStatus: mode === 'official' ? 'official' : 'submitted',
    };
  const longText = 'CompetitionUniversityFacultyOfSportsAndPhysicalEducationWithoutSpaces'.repeat(
    2,
  );
  if (options.longLabels)
    current = {
      ...current,
      entries: current.entries.map((entry) => ({
        ...entry,
        teamName: `${entry.teamName}${longText}`,
      })),
    };
  const eventProfile = {
    ...profile,
    name: options.longLabels ? `${profile.name}${longText}` : profile.name,
  };
  const eventSport = {
    ...sport,
    name: options.longLabels ? `${sport.name}${longText}` : sport.name,
    divisions: sport.divisions.map((division) => ({
      ...division,
      name: options.longLabels ? `${division.name}${longText}` : division.name,
      ...(options.ranking ? { format: 'ranking', scoreType: options.ranking } : {}),
    })),
  };
  const eventVenue = {
    ...venue,
    name: options.longLabels ? `${venue.name}${longText}` : venue.name,
  };
  const wireMatch = () =>
    mode === 'full-sets'
      ? {
          ...current,
          entries: current.entries.map((entry, index) => ({
            ...entry,
            scoreDetail: {
              schema_version: 1,
              score_type: 'sets',
              periods: (index ? [20, 25, 21] : [25, 18, 25]).map((value, i) => ({
                label: String(i + 1),
                value,
              })),
            },
          })),
        }
      : current;
  const writes: {
    method: string;
    body: {
      version: number;
      client_request_id: string;
      entries: { entryId: string; scoreNumeric: number; scoreDetail: unknown }[];
    };
    headers: Record<string, string>;
  }[] = [];
  const unexpected: string[] = [];
  const reads: string[] = [];
  await page.route('**/api/v1/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname;
    const json = (body: unknown, status = 200) =>
      route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    const error = (code: string, message: string, status: number) =>
      json(
        { error: { code, message, details: [], request_id: 'scorekeeper-ui', timestamp } },
        status,
      );
    if (path === '/api/v1/auth/login')
      return json({
        mfaRequired: false,
        accessToken: 'scorekeeper-browser-token',
        tokenType: 'Bearer',
        expiresIn: 900,
        csrfToken: 'scorekeeper-csrf-token-12345',
        user: {
          id: id(80),
          username: 'scorekeeper',
          email: 'scorekeeper@example.test',
          fullName: 'เจ้าหน้าที่บันทึกคะแนน',
          isSuperAdmin: false,
          isActive: true,
          mfaEnabled: false,
          mustChangePassword: false,
          lastLoginAt: null,
          passwordChangedAt: timestamp,
        },
      });
    if (path === '/api/v1/users/me/memberships')
      return json({
        items: [
          {
            ...member,
            membershipId: options.membershipId ?? member.membershipId,
            eventName: eventProfile.name,
            assignedSports: member.assignedSports.map((item) => ({
              ...item,
              sportName: eventSport.name,
            })),
          },
        ],
      });
    if (path === '/api/v1/e/versport-demo/competition/scorekeeper')
      return json({
        profile: { ...eventProfile, isPublic: false },
        venues: [eventVenue],
        sports: [
          mode === 'legacy-sets' || mode === 'full-sets'
            ? {
                ...eventSport,
                divisions: eventSport.divisions.map((division) => ({
                  ...division,
                  scoreType: 'sets',
                })),
              }
            : eventSport,
        ],
      });
    if (request.method() === 'GET' && path === '/api/v1/e/versport-demo/matches') {
      expect(url.searchParams.get('sportId')).toBe(sportId);
      reads.push(path);
      return json(
        mode === 'empty'
          ? []
          : [
              wireMatch(),
              ...(options.twoMatches
                ? [
                    {
                      ...wireMatch(),
                      id: id(94),
                      matchNumber: 2,
                      status: 'scheduled',
                      startAt: '2026-12-19T02:00:00.000Z',
                    },
                  ]
                : []),
            ],
      );
    }
    if (request.method() === 'GET' && path === `/api/v1/e/versport-demo/matches/${matchId}`) {
      reads.push(path);
      return json(mode === 'unassigned' ? { ...current, sportId: id(91) } : wireMatch());
    }
    if (path.endsWith('/score/sync-batch')) {
      expect(request.headers().authorization).toBe('Bearer scorekeeper-browser-token');
      const { operations } = request.postDataJSON();
      const results = [];
      for (const op of operations) {
        expect(op.version).toBe(current.version);
        if (mode === 'conflict') {
          results.push({ clientRequestId: op.clientRequestId, status: 'conflict' });
          continue;
        }
        current = {
          ...current,
          version: current.version + 1,
          resultStatus: op.action === 'submit' ? 'submitted' : 'live_provisional',
          status: op.action === 'submit' ? 'finished' : 'live',
          entries: current.entries.map((entry) => ({
            ...entry,
            ...op.entries.find((e: { entryId: string }) => e.entryId === entry.entryId),
          })),
        };
        results.push({ clientRequestId: op.clientRequestId, status: 'applied' });
      }
      if (mode === 'lost') return route.abort('failed');
      return json({ matchId, results });
    }
    if (path.endsWith('/score') || path.endsWith('/submit')) {
      const body = request.postDataJSON();
      writes.push({ method: request.method(), body, headers: request.headers() });
      const entryIds = body.entries.map((entry: { entryId: string }) => entry.entryId);
      if (options.ranking && path.endsWith('/score')) {
        expect(entryIds.length).toBeGreaterThanOrEqual(2);
        expect(current.entries.map(({ entryId }) => entryId)).toEqual(
          expect.arrayContaining(entryIds),
        );
      } else {
        expect(entryIds).toEqual(current.entries.map(({ entryId }) => entryId));
      }
      expect(request.headers()['idempotency-key']).toBe(body.client_request_id);
      expect(request.headers().authorization).toBe('Bearer scorekeeper-browser-token');
      if (mode === 'conflict' && writes.length === 1) {
        current = {
          ...current,
          version: 4,
          entries: current.entries.map((entry, index) => ({
            ...entry,
            scoreNumeric: index ? 2 : 4,
          })),
        };
        return error('OPTIMISTIC_LOCK_CONFLICT', 'Stale match version', 409);
      }
      if (body.version !== current.version)
        return error('OPTIMISTIC_LOCK_CONFLICT', 'Stale match version', 409);
      current = {
        ...current,
        version: current.version + 1,
        resultStatus: path.endsWith('/submit') ? 'submitted' : 'live_provisional',
        status: path.endsWith('/submit') ? 'finished' : 'live',
        entries: current.entries.map((entry) => ({
          ...entry,
          ...body.entries.find((item: { entryId: string }) => item.entryId === entry.entryId),
        })),
      };
      if (mode === 'lost' && writes.length === 1) return route.abort('failed');
      return json(current);
    }
    unexpected.push(`${request.method()} ${path}`);
    return error('UNEXPECTED_REQUEST', 'Unexpected request in contract test', 500);
  });
  await page.goto(`/login?returnTo=${encodeURIComponent(workspace)}`);
  const login = page.getByRole('button', { name: 'เข้าสู่ระบบ', exact: true });
  await expect(login).toBeEnabled();
  await page.getByLabel('บัญชีผู้ใช้').fill('scorekeeper');
  await page.getByLabel('รหัสผ่าน', { exact: true }).fill('test-password');
  await login.click();
  await expect(page).toHaveURL(workspace, { timeout: 20000 });
  await expect(page.getByRole('heading', { name: 'แมตช์ที่ได้รับมอบหมาย', exact: true })).toBeVisible({
    timeout: 20000,
  });
  return { writes, unexpected, reads };
}
