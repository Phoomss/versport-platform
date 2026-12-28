import { mock } from 'node:test';
import { expect, test } from '@playwright/test';
import { createRealScorekeeperAdapter } from '../../../apps/web/src/features/versport/scorekeeper/real-adapter';
import type { TenantMatchItemDto } from '../../../apps/web/src/lib/api-event-admin';
import type { ScoreValue } from '../../../apps/web/src/features/versport/contracts';
import {
  evaluateScore,
  scoreEntries,
} from '../../../apps/web/src/features/versport/event-admin/result-model';

import {
  timestamp,
  id,
  eventId,
  sportId,
  divisionId,
  matchId,
  profile,
  member,
  sport,
  venue,
  match,
  command,
} from '../support/scorekeeper-fixtures';

test.describe('Scorekeeper verified API contracts', () => {
  let previousMode: string | undefined;
  test.beforeEach(() => {
    previousMode = process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT;
    process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT = 'real';
    Object.defineProperty(globalThis, 'window', { value: {}, configurable: true });
  });
  test.afterEach(() => {
    if (previousMode === undefined) delete process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT;
    else process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT = previousMode;
    Reflect.deleteProperty(globalThis, 'window');
    mock.restoreAll();
  });

  function setup(
    options: {
      empty?: boolean;
      revoked?: boolean;
      private?: boolean;
      conflict?: boolean;
      lostResponse?: boolean;
      scoreType?: 'points' | 'sets' | 'time' | 'esports';
      matchOverride?: Partial<TenantMatchItemDto>;
      downstream?: 'live' | 'finished';
    } = {},
  ) {
    const calls: { url: URL; init?: RequestInit }[] = [];
    const currentMatch = {
      ...match,
      ...options.matchOverride,
      ...(options.downstream ? { nextMatchId: id(50) } : {}),
    };
    const nextMatch = { ...match, id: id(50), status: options.downstream ?? 'scheduled' };
    mock.method(globalThis, 'fetch', async (input: string | URL | Request, init?: RequestInit) => {
      const url = new URL(String(input), 'http://localhost');
      calls.push({ url, init });
      const path = url.pathname;
      if (path === '/api/v1/users/me/memberships')
        return Response.json({
          items: options.revoked
            ? []
            : [{ ...member, assignedSports: options.empty ? [] : member.assignedSports }],
        });
      if (path === `/api/v1/e/${profile.slug}/competition/scorekeeper`)
        return Response.json({
          profile: { ...profile, isPublic: !options.private },
          venues: [venue],
          sports: [
            {
              ...sport,
              divisions: sport.divisions.map((division) => ({
                ...division,
                scoreType: options.scoreType ?? division.scoreType,
              })),
            },
          ],
        });
      if (path.endsWith('/matches'))
        return Response.json([
          currentMatch,
          { ...match, id: id(90), sportId: id(91) },
          ...(options.downstream ? [nextMatch] : []),
        ]);
      if (path.endsWith(`/matches/${matchId}`)) return Response.json(currentMatch);
      if (path.endsWith(`/matches/${id(50)}`)) return Response.json(nextMatch);
      if (path.endsWith(`/matches/${id(90)}`))
        return Response.json({ ...match, id: id(90), sportId: id(91) });
      if (path.endsWith('/score') || path.endsWith('/submit')) {
        if (options.lostResponse) throw new TypeError('Connection lost after sending request');
        if (options.conflict)
          return Response.json(
            {
              error: {
                code: 'OPTIMISTIC_LOCK_CONFLICT',
                message: 'Stale version',
                details: [],
                request_id: 'test',
                timestamp,
              },
            },
            { status: 409 },
          );
        return Response.json({
          ...match,
          version: 4,
          resultStatus: path.endsWith('/submit') ? 'submitted' : 'live_provisional',
        });
      }
      throw new Error(`Unexpected API request: ${path}`);
    });
    const adapter = createRealScorekeeperAdapter((run) => run('scorekeeper-test-token'));
    return { adapter, calls };
  }

  test('loads assigned sports and names without requesting administrative resources', async () => {
    const { adapter, calls } = setup();
    const data = await adapter.assigned(profile.slug);
    expect(data.matches.map((item) => item.id)).toEqual([matchId]);
    expect(data.teams.map((item) => item.name)).toEqual(['ทีมแดง', 'ทีมฟ้า']);
    expect(data.divisions[0]).toMatchObject({ scoreType: 'points', name: 'ทั่วไป' });
    expect(data.matches[0]).toMatchObject({ version: 3, scoreDisplay: '0 : 0' });
    expect(data.matches[0]?.scoreSummary).toEqual([0, 0]);
    const read = calls.find(({ url }) => url.pathname.endsWith('/matches'))!;
    expect(read.url.searchParams.get('sportId')).toBe(sportId);
    expect(new Headers(read.init?.headers).get('Authorization')).toBe(
      'Bearer scorekeeper-test-token',
    );
    expect(calls.some(({ url }) => /settings|memberships\?/.test(url.pathname))).toBe(false);
    await expect(adapter.assigned(profile.slug, id(90))).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    expect(calls.some(({ url }) => url.pathname.endsWith(`/matches/${id(90)}`))).toBe(false);
  });

  test('empty assignments issue no match reads and revoked membership fails before event reads', async () => {
    const empty = setup({ empty: true });
    expect((await empty.adapter.assigned(profile.slug)).matches).toEqual([]);
    expect(empty.calls.some(({ url }) => url.pathname.endsWith('/matches'))).toBe(false);
    mock.restoreAll();
    const revoked = setup({ revoked: true });
    await expect(revoked.adapter.assigned(profile.slug)).rejects.toMatchObject({
      code: 'FORBIDDEN',
    });
    expect(revoked.calls).toHaveLength(1);
  });

  test('sends version, entry IDs and idempotency key for save and submit', async () => {
    const { adapter, calls } = setup();
    await adapter.saveAssignedScore(profile.slug, matchId, command);
    await adapter.submitAssignedResult(profile.slug, matchId, command);
    expect(calls).toHaveLength(2);
    expect(calls.map(({ init }) => init?.method)).toEqual(['PATCH', 'POST']);
    for (const { init } of calls) {
      expect(JSON.parse(String(init?.body))).toEqual(command);
      expect(new Headers(init?.headers).get('Idempotency-Key')).toBe(command.client_request_id);
    }
  });

  test('does not retry conflicting or uncertain score writes', async () => {
    const conflict = setup({ conflict: true });
    await expect(
      conflict.adapter.saveAssignedScore(profile.slug, matchId, command),
    ).rejects.toMatchObject({ code: 'CONFLICT' });
    expect(conflict.calls).toHaveLength(1);
    mock.restoreAll();
    const uncertain = setup({ lostResponse: true });
    await expect(
      uncertain.adapter.submitAssignedResult(profile.slug, matchId, command),
    ).rejects.toMatchObject({ code: 'UNKNOWN_OUTCOME' });
    expect(uncertain.calls).toHaveLength(1);
  });

  test('uses only authenticated reads for private scoring metadata and detail', async () => {
    const { adapter, calls } = setup({
      private: true,
      matchOverride: { obsOverlayToken: 'legacy-secret' },
    });
    const data = await adapter.assigned(profile.slug, matchId);
    expect(data.event.visibility).toBe('private');
    expect(data.matches[0]?.id).toBe(matchId);
    expect(data.matches[0]).not.toHaveProperty('obsOverlayToken');
    expect(data.venues[0]?.qrCodeToken).toBeUndefined();
    expect(
      calls.every(
        ({ url, init }) =>
          !/public|settings/.test(url.pathname) && new Headers(init?.headers).has('Authorization'),
      ),
    ).toBe(true);
  });

  test('marks downstream locks in list and detail using server match states', async () => {
    const { adapter, calls } = setup({ downstream: 'live' });
    expect(
      (await adapter.assigned(profile.slug)).matches.find((item) => item.id === matchId)?.locked,
    ).toBe(true);
    expect((await adapter.assigned(profile.slug, matchId)).matches[0]?.locked).toBe(true);
    expect(calls.some(({ url }) => url.pathname.endsWith(`/matches/${id(50)}`))).toBe(true);
  });

  test('preserves legacy set totals without inventing period points or allowing edits', async () => {
    const { adapter } = setup({
      scoreType: 'sets',
      matchOverride: {
        entries: match.entries.map((entry, index) => ({ ...entry, scoreNumeric: index ? 1 : 2 })),
      },
    });
    const result = (await adapter.assigned(profile.slug, matchId)).matches[0]!;
    expect(result.scoreDisplay).toBe('2 : 1');
    expect(result.scoreSummary).toEqual([2, 1]);
    expect(result.score).toBeNull();
    expect(result.scoreEntryBlockedReason).toContain('ไม่มีคะแนนรายเซต');
  });

  for (const score of [
    {
      type: 'sets',
      sets: [
        { home: 25, away: 20 },
        { home: 18, away: 25 },
        { home: 25, away: 21 },
      ],
    },
    { type: 'time', homeSeconds: 54.6, awaySeconds: 56.1 },
    { type: 'esports', home: 2, away: 0, map: 'Arena' },
  ] satisfies ScoreValue[]) {
    test(`round-trips ${score.type} entry IDs, numeric values and score detail`, async () => {
      const totals = score.type === 'sets' ? [2, 1] : score.type === 'time' ? [54.6, 56.1] : [2, 0];
      const entries = match.entries.map((entry, index) => ({
        ...entry,
        scoreNumeric: totals[index]!,
        scoreDetail: {
          schema_version: 1,
          score_type: score.type,
          ...(score.type === 'sets'
            ? {
                periods: score.sets.map((set, i) => ({
                  label: String(i + 1),
                  value: index ? set.away : set.home,
                })),
              }
            : {}),
          ...(score.type === 'esports' ? { metadata: { map: 'Arena' } } : {}),
        },
      }));
      const { adapter, calls } = setup({ scoreType: score.type, matchOverride: { entries } });
      const result = (await adapter.assigned(profile.slug, matchId)).matches[0]!;
      expect(result.score).toEqual(score);
      const command = {
        version: result.version,
        client_request_id: 'round-trip',
        entries: scoreEntries(result, score),
      };
      await adapter.saveAssignedScore(profile.slug, matchId, command);
      expect(JSON.parse(String(calls.at(-1)?.init?.body)).entries).toEqual(
        entries.map(({ entryId, scoreNumeric, scoreDetail }) => ({
          entryId,
          scoreNumeric,
          scoreDetail,
        })),
      );
    });
  }

  test('client rejects esports knockout draws even without a best-of configuration', async () => {
    const { adapter } = setup({ scoreType: 'esports' });
    const result = await adapter.assigned(profile.slug, matchId);
    const division = { ...result.divisions[0]!, format: 'esports' as const };
    expect(() =>
      evaluateScore(
        result.matches[0]!,
        division,
        scoreEntries(result.matches[0]!, { type: 'esports', home: 1, away: 1, map: '' }),
        true,
      ),
    ).toThrow('ต้องมีผู้ชนะ');
  });

  test('rejects malformed match IDs before reading event or match resources', async () => {
    const { adapter, calls } = setup();
    await expect(adapter.assigned(profile.slug, 'not-a-match-id')).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    expect(calls).toHaveLength(1);
  });

  for (const problem of ['invalid-period', 'wrong-total', 'mismatched-labels'] as const) {
    test(`keeps set totals read-only for ${problem} service data`, async () => {
      const entries = match.entries.map((entry, index) => ({
        ...entry,
        scoreNumeric: index ? 0 : 1,
        scoreDetail: {
          schema_version: 1,
          score_type: 'sets',
          periods: [
            {
              label: problem === 'mismatched-labels' && index ? '2' : '1',
              value:
                problem === 'invalid-period'
                  ? 'unknown'
                  : problem === 'wrong-total'
                    ? 0
                    : index
                      ? 20
                      : 25,
            },
          ],
        },
      }));
      const { adapter } = setup({ scoreType: 'sets', matchOverride: { entries } });
      const result = (await adapter.assigned(profile.slug, matchId)).matches[0]!;
      expect(result.scoreDisplay).toBe('1 : 0');
      expect(result.score).toBeNull();
      expect(result.scoreEntryBlockedReason).toBeTruthy();
    });
  }
});
