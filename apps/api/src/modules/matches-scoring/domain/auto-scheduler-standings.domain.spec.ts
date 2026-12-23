import {
  DivisionFormat,
  MatchOutcome,
  MatchStatus,
  ResultStatus,
  ScoreType,
  ThirdPlaceRule,
} from '@versport/database';
import {
  type AutoScheduleEntryInput,
  buildKnockoutSeedOrder,
  generateAutoSchedulePlan,
} from './auto-scheduler.domain';
import { computeDivisionStandings, type StandingsEntryInput } from './standings.domain';

function makeEntries(count: number, seeded = true): AutoScheduleEntryInput[] {
  return Array.from({ length: count }, (_, idx) => ({
    entryId: `entry-${idx + 1}`,
    teamId: `team-${idx + 1}`,
    teamName: `Team ${idx + 1}`,
    seedNumber: seeded ? idx + 1 : null,
    groupName: null,
  }));
}

describe('Sprint 3.1 Pure Domain — Auto-Scheduler Engine (FR-05.3, BR-004, DEC-BIZ-004)', () => {
  it('builds standard knockout seed order placing top seeds on opposite halves', () => {
    expect(buildKnockoutSeedOrder(4)).toEqual([1, 4, 2, 3]);
    expect(buildKnockoutSeedOrder(8)).toEqual([1, 8, 4, 5, 2, 7, 3, 6]);
  });

  it('generates 6-team knockout bracket with 2 seeded Byes auto-advancing top seeds & 3rd-place playoff', () => {
    const start = new Date('2026-12-15T09:00:00Z');
    const end = new Date('2026-12-15T20:00:00Z');

    const plan = generateAutoSchedulePlan({
      format: DivisionFormat.knockout,
      thirdPlaceRule: ThirdPlaceRule.single,
      entries: makeEntries(6),
      durationMinutes: 60,
      minRestMinutes: 30,
      venueWindows: [
        { venueId: 'venue-1', startAt: start, endAt: end },
        { venueId: 'venue-2', startAt: start, endAt: end },
      ],
      existingScheduledMatches: [],
    });

    // 8-bracket: 4 QF + 2 SF + 1 Third Place + 1 Final = 8 matches (2 Byes + 6 playable)
    expect(plan.totalMatches).toBe(8);
    expect(plan.byeMatches).toBe(2);
    expect(plan.playableMatches).toBe(6);
    expect(plan.unscheduledMatches).toHaveLength(0);

    // Seeds #1 and #2 received Round 1 Byes and were pre-placed into Semifinals
    const byes = plan.matches.filter((m) => m.isBye);
    expect(byes).toHaveLength(2);
    expect(byes.map((b) => b.slots[0]?.entryId).sort()).toEqual(['entry-1', 'entry-2']);

    const thirdPlace = plan.matches.find((m) => m.stage === 'Third Place');
    expect(thirdPlace).toBeDefined();
    const semis = plan.matches.filter((m) => m.stage === 'Semifinal');
    expect(semis).toHaveLength(2);
    expect(semis.every((sf) => sf.loserNextMatchTempKey === thirdPlace!.tempKey)).toBe(true);

    // Verify Final starts strictly after both Semifinals + 30 min rest
    const finalMatch = plan.matches.find((m) => m.stage === 'Final')!;
    for (const sf of semis) {
      expect(finalMatch.startAt!.getTime()).toBeGreaterThanOrEqual(
        sf.scheduledEndAt!.getTime() + 30 * 60_000,
      );
    }
  });

  it('generates odd-team Circle Method round-robin with unique pairs and zero same-round duplicate teams', () => {
    const plan = generateAutoSchedulePlan({
      format: DivisionFormat.round_robin,
      thirdPlaceRule: ThirdPlaceRule.shared,
      entries: makeEntries(5),
      durationMinutes: 45,
      minRestMinutes: 15,
      venueWindows: [
        {
          venueId: 'venue-1',
          startAt: new Date('2026-12-15T08:00:00Z'),
          endAt: new Date('2026-12-15T20:00:00Z'),
        },
        {
          venueId: 'venue-2',
          startAt: new Date('2026-12-15T08:00:00Z'),
          endAt: new Date('2026-12-15T20:00:00Z'),
        },
      ],
      existingScheduledMatches: [],
    });

    // 5 teams -> C(5,2) = 10 matches across 5 rounds
    expect(plan.totalMatches).toBe(10);
    expect(plan.unscheduledMatches).toHaveLength(0);

    const pairs = new Set(
      plan.matches.map((m) =>
        m.slots
          .map((s) => s.entryId)
          .sort()
          .join(':'),
      ),
    );
    expect(pairs.size).toBe(10);

    // Double round-robin for 4 teams -> 12 matches
    const doublePlan = generateAutoSchedulePlan({
      format: DivisionFormat.round_robin,
      thirdPlaceRule: ThirdPlaceRule.shared,
      entries: makeEntries(4),
      durationMinutes: 30,
      minRestMinutes: 0,
      venueWindows: [],
      existingScheduledMatches: [],
      doubleRoundRobin: true,
    });
    expect(doublePlan.totalMatches).toBe(12);
  });

  it('generates group_knockout with snake-seeded groups + knockout skeleton and respects existing cross-division conflicts', () => {
    const existingBusyStart = new Date('2026-12-16T09:00:00Z');

    const plan = generateAutoSchedulePlan({
      format: DivisionFormat.group_knockout,
      thirdPlaceRule: ThirdPlaceRule.single,
      qualificationConfig: {
        schema_version: 1,
        group_count: 2,
        advance_per_group: 2,
        best_third_count: 0,
      },
      entries: makeEntries(8),
      durationMinutes: 60,
      minRestMinutes: 30,
      venueWindows: [
        {
          venueId: 'court-a',
          startAt: new Date('2026-12-16T09:00:00Z'),
          endAt: new Date('2026-12-17T20:00:00Z'),
        },
        {
          venueId: 'court-b',
          startAt: new Date('2026-12-16T09:00:00Z'),
          endAt: new Date('2026-12-17T20:00:00Z'),
        },
      ],
      existingScheduledMatches: [
        {
          id: 'other-div-match-1',
          venueId: 'court-a',
          startAt: existingBusyStart,
          durationMinutes: 60,
          teamIds: ['team-1'],
        },
      ],
    });

    // 2 groups of 4 (6 matches each = 12) + 2 SF + 3rd Place + Final = 16 matches
    expect(plan.totalMatches).toBe(16);
    expect(plan.groupAssignments).toHaveLength(8);
    expect(plan.unscheduledMatches).toHaveLength(0);

    // No match placed on court-a at 09:00, and team-1 never plays before 10:30 (60m + 30m rest)
    for (const m of plan.matches) {
      if (m.venueId === 'court-a') {
        expect(m.startAt!.getTime()).not.toBe(existingBusyStart.getTime());
      }
      if (m.slots.some((s) => s.teamId === 'team-1')) {
        expect(m.startAt!.getTime()).toBeGreaterThanOrEqual(
          existingBusyStart.getTime() + 90 * 60_000,
        );
      }
    }
  });

  it('fits six 90-minute round-robin matches with 30-minute rests in a ten-hour window', () => {
    const startAt = new Date('2026-12-15T09:00:00Z');
    const endAt = new Date('2026-12-15T19:00:00Z');
    const minute = 60_000;
    const plan = generateAutoSchedulePlan({
      format: DivisionFormat.round_robin,
      thirdPlaceRule: ThirdPlaceRule.shared,
      entries: makeEntries(4),
      durationMinutes: 90,
      minRestMinutes: 30,
      venueWindows: [{ venueId: 'venue-1', startAt, endAt }],
      existingScheduledMatches: [],
    });

    expect(plan.unscheduledMatches).toEqual([]);
    expect(
      plan.matches.map((match) => (match.startAt!.getTime() - startAt.getTime()) / minute),
    ).toEqual([0, 90, 210, 300, 420, 510]);
    expect(plan.matches.at(-1)?.scheduledEndAt).toEqual(endAt);
  });

  it('reports unscheduledMatches when venue windows are too narrow & supports ranking format', () => {
    const tightPlan = generateAutoSchedulePlan({
      format: DivisionFormat.round_robin,
      thirdPlaceRule: ThirdPlaceRule.shared,
      entries: makeEntries(4),
      durationMinutes: 60,
      minRestMinutes: 30,
      venueWindows: [
        {
          venueId: 'v-1',
          startAt: new Date('2026-12-15T09:00:00Z'),
          endAt: new Date('2026-12-15T11:00:00Z'), // Only 2 slots for 6 matches!
        },
      ],
      existingScheduledMatches: [],
    });

    expect(tightPlan.unscheduledMatches.length).toBeGreaterThan(0);

    const rankingPlan = generateAutoSchedulePlan({
      format: DivisionFormat.ranking,
      thirdPlaceRule: ThirdPlaceRule.shared,
      entries: makeEntries(5),
      durationMinutes: 30,
      minRestMinutes: 0,
      venueWindows: [],
      existingScheduledMatches: [],
    });
    expect(rankingPlan.totalMatches).toBe(1);
    expect(rankingPlan.matches[0]!.slots).toHaveLength(5);
  });
});

describe('Sprint 3.1 Pure Domain — Round-Robin Standings & Multi-Way Tie-Breaker (FR-08.2, BR-003)', () => {
  const makeStandingsEntries = (
    names: string[],
    groupName: string | null = null,
  ): StandingsEntryInput[] =>
    names.map((name) => ({
      entryId: `e-${name}`,
      teamId: `t-${name}`,
      teamName: `Team ${name}`,
      shortName: name,
      colorHex: null,
      logoUrl: null,
      groupName,
    }));

  it('resolves 3-way point tie using Head-to-Head mini-league before overall Goal Difference', () => {
    const entries = makeStandingsEntries(['A', 'B', 'C', 'D']);

    // A, B, C all finish with 6 pts (2W 1L), D has 0 pts (0W 3L).
    // Among A, B, C: A beat B 2-0, B beat C 1-0, C beat A 1-0 -> all 3 pts in H2H,
    // H2H GD: A = +1 (2-1), B = -1 (1-2), C = 0 (1-1) -> Expected order: A, C, B, D!
    // Even though B hammered D 10-0 (overall GD = +9)!
    const tables = computeDivisionStandings({
      scoreType: ScoreType.points,
      scoringConfig: { schema_version: 1, win_points: 3, draw_points: 1, loss_points: 0 },
      tieBreakerRules: {
        schema_version: 1,
        criteria: ['points', 'head_to_head', 'goal_difference', 'goals_for', 'coin_toss'],
      },
      entries,
      matches: [
        {
          id: 'm1',
          groupName: null,
          isBye: false,
          status: MatchStatus.finished,
          resultStatus: ResultStatus.verified,
          entries: [
            { entryId: 'e-A', scoreNumeric: 2, scoreDetail: null, outcome: MatchOutcome.win },
            { entryId: 'e-B', scoreNumeric: 0, scoreDetail: null, outcome: MatchOutcome.loss },
          ],
        },
        {
          id: 'm2',
          groupName: null,
          isBye: false,
          status: MatchStatus.finished,
          resultStatus: ResultStatus.official,
          entries: [
            { entryId: 'e-B', scoreNumeric: 1, scoreDetail: null, outcome: MatchOutcome.win },
            { entryId: 'e-C', scoreNumeric: 0, scoreDetail: null, outcome: MatchOutcome.loss },
          ],
        },
        {
          id: 'm3',
          groupName: null,
          isBye: false,
          status: MatchStatus.finished,
          resultStatus: ResultStatus.official,
          entries: [
            { entryId: 'e-C', scoreNumeric: 1, scoreDetail: null, outcome: MatchOutcome.win },
            { entryId: 'e-A', scoreNumeric: 0, scoreDetail: null, outcome: MatchOutcome.loss },
          ],
        },
        {
          id: 'm4',
          groupName: null,
          isBye: false,
          status: MatchStatus.finished,
          resultStatus: ResultStatus.official,
          entries: [
            { entryId: 'e-A', scoreNumeric: 1, scoreDetail: null, outcome: MatchOutcome.win },
            { entryId: 'e-D', scoreNumeric: 0, scoreDetail: null, outcome: MatchOutcome.loss },
          ],
        },
        {
          id: 'm5',
          groupName: null,
          isBye: false,
          status: MatchStatus.finished,
          resultStatus: ResultStatus.official,
          entries: [
            { entryId: 'e-B', scoreNumeric: 10, scoreDetail: null, outcome: MatchOutcome.win },
            { entryId: 'e-D', scoreNumeric: 0, scoreDetail: null, outcome: MatchOutcome.loss },
          ],
        },
        {
          id: 'm6',
          groupName: null,
          isBye: false,
          status: MatchStatus.finished,
          resultStatus: ResultStatus.official,
          entries: [
            { entryId: 'e-C', scoreNumeric: 1, scoreDetail: null, outcome: MatchOutcome.win },
            { entryId: 'e-D', scoreNumeric: 0, scoreDetail: null, outcome: MatchOutcome.loss },
          ],
        },
        // Unverified provisional match must be ignored
        {
          id: 'm-ignored',
          groupName: null,
          isBye: false,
          status: MatchStatus.live,
          resultStatus: ResultStatus.live_provisional,
          entries: [
            { entryId: 'e-D', scoreNumeric: 99, scoreDetail: null, outcome: MatchOutcome.win },
            { entryId: 'e-A', scoreNumeric: 0, scoreDetail: null, outcome: MatchOutcome.loss },
          ],
        },
      ],
    });

    expect(tables).toHaveLength(1);
    const rows = tables[0]!.rows;
    expect(rows.map((r) => r.entryId)).toEqual(['e-A', 'e-C', 'e-B', 'e-D']);
    expect(rows.map((r) => r.rank)).toEqual([1, 2, 3, 4]);
    expect(tables[0]!.hasManualTieBreak).toBe(false);
  });

  it('resolves sets-based set_ratio, point_ratio, fair_play, and flags needsManualTieBreak when still tied', () => {
    const entries = makeStandingsEntries(['X', 'Y']);

    // Identical 1-1 draw -> completely tied across points, H2H, GD, GF -> coin_toss flags needsManualTieBreak
    const tiedTables = computeDivisionStandings({
      scoreType: ScoreType.points,
      tieBreakerRules: {
        schema_version: 1,
        criteria: ['points', 'head_to_head', 'goal_difference', 'goals_for', 'coin_toss'],
      },
      entries,
      matches: [
        {
          id: 'draw-1',
          groupName: null,
          isBye: false,
          status: MatchStatus.finished,
          resultStatus: ResultStatus.official,
          entries: [
            { entryId: 'e-X', scoreNumeric: 1, scoreDetail: null, outcome: MatchOutcome.draw },
            { entryId: 'e-Y', scoreNumeric: 1, scoreDetail: null, outcome: MatchOutcome.draw },
          ],
        },
      ],
    });

    expect(tiedTables[0]!.hasManualTieBreak).toBe(true);
    expect(tiedTables[0]!.rows[0]!.rank).toBe(1);
    expect(tiedTables[0]!.rows[1]!.rank).toBe(1);
    expect(tiedTables[0]!.rows[0]!.needsManualTieBreak).toBe(true);
    expect(tiedTables[0]!.rows[1]!.needsManualTieBreak).toBe(true);

    // Fair play tie-breaker resolves when X has fewer penalty points than Y
    const fairPlayTables = computeDivisionStandings({
      scoreType: ScoreType.sets,
      tieBreakerRules: {
        schema_version: 1,
        criteria: ['points', 'set_ratio', 'point_ratio', 'fair_play', 'coin_toss'],
      },
      entries,
      matches: [
        {
          id: 'sets-1',
          groupName: null,
          isBye: false,
          status: MatchStatus.finished,
          resultStatus: ResultStatus.official,
          entries: [
            {
              entryId: 'e-X',
              scoreNumeric: 1,
              scoreDetail: {
                periods: [
                  { label: 'S1', value: 21 },
                  { label: 'S2', value: 19 },
                ],
                metadata: { fair_play_penalty: 1 },
              },
              outcome: MatchOutcome.draw,
            },
            {
              entryId: 'e-Y',
              scoreNumeric: 1,
              scoreDetail: {
                periods: [
                  { label: 'S1', value: 19 },
                  { label: 'S2', value: 21 },
                ],
                metadata: { fair_play_penalty: 3 },
              },
              outcome: MatchOutcome.draw,
            },
          ],
        },
      ],
    });

    expect(fairPlayTables[0]!.hasManualTieBreak).toBe(false);
    expect(fairPlayTables[0]!.rows.map((r) => r.entryId)).toEqual(['e-X', 'e-Y']);
    expect(fairPlayTables[0]!.rows[0]!.setRatio).toBe(1);
    expect(fairPlayTables[0]!.rows[0]!.pointRatio).toBe(1);
  });
});
