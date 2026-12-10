import { UnprocessableEntityException } from '@nestjs/common';
import {
  DivisionFormat,
  MatchOutcome,
  MatchStatus,
  ResultStatus,
  ScoreType,
} from '@versport/database';
import {
  collectDownstreamMatchIds,
  computeCascadeImpactHash,
  hasBracketCycle,
  isMatchLockedForScorekeeper,
} from './bracket-graph.domain';
import { computeScheduledEndAt, findScheduleConflicts } from './schedule-conflict.domain';
import { evaluateMatchScores } from './score-validator.domain';

describe('MatchesScoring Pure Domain Engines (BR-002, BR-004, BR-006, RULE-03)', () => {
  describe('evaluateMatchScores', () => {
    it('evaluates points win/loss, allows round-robin draw, and blocks knockout draw (BR-004)', () => {
      const winRes = evaluateMatchScores({
        divisionFormat: DivisionFormat.knockout,
        scoreType: ScoreType.points,
        entries: [
          { entryId: 'e1', slot: 1, scoreNumeric: 3 },
          { entryId: 'e2', slot: 2, scoreNumeric: 1 },
        ],
        isFinalSubmission: true,
      });
      expect(winRes.winnerEntryId).toBe('e1');
      expect(winRes.loserEntryId).toBe('e2');
      expect(winRes.isDraw).toBe(false);

      const rrDraw = evaluateMatchScores({
        divisionFormat: DivisionFormat.round_robin,
        scoreType: ScoreType.points,
        entries: [
          { entryId: 'e1', slot: 1, scoreNumeric: 2 },
          { entryId: 'e2', slot: 2, scoreNumeric: 2 },
        ],
        isFinalSubmission: true,
      });
      expect(rrDraw.isDraw).toBe(true);
      expect(rrDraw.evaluatedEntries.every((e) => e.outcome === MatchOutcome.draw)).toBe(true);

      expect(() =>
        evaluateMatchScores({
          divisionFormat: DivisionFormat.knockout,
          scoreType: ScoreType.points,
          entries: [
            { entryId: 'e1', slot: 1, scoreNumeric: 2 },
            { entryId: 'e2', slot: 2, scoreNumeric: 2 },
          ],
          isFinalSubmission: true,
        }),
      ).toThrow(UnprocessableEntityException);
    });

    it('validates sets/esports BO3 & BO5 rules and rejects non-integers', () => {
      const bo3 = evaluateMatchScores({
        divisionFormat: DivisionFormat.esports,
        scoreType: ScoreType.esports,
        scoringConfig: { best_of: 3 },
        entries: [
          { entryId: 'e1', slot: 1, scoreNumeric: 2 },
          { entryId: 'e2', slot: 2, scoreNumeric: 1 },
        ],
        isFinalSubmission: true,
      });
      expect(bo3.winnerEntryId).toBe('e1');

      // Invalid BO3 (1-0 is unfinished)
      expect(() =>
        evaluateMatchScores({
          divisionFormat: DivisionFormat.esports,
          scoreType: ScoreType.esports,
          scoringConfig: { best_of: 3 },
          entries: [
            { entryId: 'e1', slot: 1, scoreNumeric: 1 },
            { entryId: 'e2', slot: 2, scoreNumeric: 0 },
          ],
          isFinalSubmission: true,
        }),
      ).toThrow(UnprocessableEntityException);

      // Non-integer sets rejected
      expect(() =>
        evaluateMatchScores({
          divisionFormat: DivisionFormat.knockout,
          scoreType: ScoreType.sets,
          entries: [
            { entryId: 'e1', slot: 1, scoreNumeric: 2.5 },
            { entryId: 'e2', slot: 2, scoreNumeric: 1 },
          ],
          isFinalSubmission: false,
        }),
      ).toThrow(UnprocessableEntityException);
    });

    it('evaluates time (lowest wins) and ranking heats with shared ties', () => {
      const swim = evaluateMatchScores({
        divisionFormat: DivisionFormat.ranking,
        scoreType: ScoreType.time,
        entries: [
          { entryId: 'e1', slot: 1, scoreNumeric: 11.42 },
          { entryId: 'e2', slot: 2, scoreNumeric: 10.95 },
          { entryId: 'e3', slot: 3, scoreNumeric: 11.42 },
        ],
        isFinalSubmission: true,
      });
      expect(swim.winnerEntryId).toBe('e2');
      expect(swim.evaluatedEntries.find((e) => e.entryId === 'e2')?.rankPosition).toBe(1);
      expect(swim.evaluatedEntries.find((e) => e.entryId === 'e1')?.rankPosition).toBe(2);
      expect(swim.evaluatedEntries.find((e) => e.entryId === 'e3')?.rankPosition).toBe(2);

      // Zero time rejected on final submit
      expect(() =>
        evaluateMatchScores({
          divisionFormat: DivisionFormat.knockout,
          scoreType: ScoreType.time,
          entries: [
            { entryId: 'e1', slot: 1, scoreNumeric: 0 },
            { entryId: 'e2', slot: 2, scoreNumeric: 12.1 },
          ],
          isFinalSubmission: true,
        }),
      ).toThrow(UnprocessableEntityException);
    });
  });

  describe('bracket-graph.domain', () => {
    it('detects cycles, traverses downstream BFS, computes deterministic impact hash, and enforces lock rule', () => {
      const nodes = [
        { id: 'sf1', nextMatchId: 'final', loserNextMatchId: 'third' },
        { id: 'sf2', nextMatchId: 'final', loserNextMatchId: 'third' },
        { id: 'final', nextMatchId: null, loserNextMatchId: null },
        { id: 'third', nextMatchId: null, loserNextMatchId: null },
      ];

      expect(
        hasBracketCycle(nodes, { id: 'qf1', nextMatchId: 'sf1', loserNextMatchId: null }),
      ).toBe(false);
      expect(
        hasBracketCycle(nodes, { id: 'final', nextMatchId: 'sf1', loserNextMatchId: null }),
      ).toBe(true);
      expect(
        hasBracketCycle(nodes, { id: 'final', nextMatchId: 'final', loserNextMatchId: null }),
      ).toBe(true);

      expect(collectDownstreamMatchIds('sf1', nodes)).toEqual(['final', 'third']);

      const hashA = computeCascadeImpactHash({
        rootMatchId: 'sf1',
        downstreamMatchIds: ['third', 'final'],
        affectedPlacementIds: ['p2', 'p1'],
        affectedCertificateIds: ['c1'],
      });
      const hashB = computeCascadeImpactHash({
        rootMatchId: 'sf1',
        downstreamMatchIds: ['final', 'third'],
        affectedPlacementIds: ['p1', 'p2'],
        affectedCertificateIds: ['c1'],
      });
      expect(hashA).toBe(hashB);
      expect(hashA).toHaveLength(16);

      expect(
        isMatchLockedForScorekeeper({
          status: MatchStatus.live,
          resultStatus: ResultStatus.live_provisional,
          nextMatchStatus: MatchStatus.scheduled,
        }),
      ).toBe(false);
      expect(
        isMatchLockedForScorekeeper({
          status: MatchStatus.finished,
          resultStatus: ResultStatus.submitted,
          nextMatchStatus: MatchStatus.live,
        }),
      ).toBe(true);
      expect(
        isMatchLockedForScorekeeper({
          status: MatchStatus.finished,
          resultStatus: ResultStatus.verified,
        }),
      ).toBe(true);
    });
  });

  describe('schedule-conflict.domain', () => {
    it('detects venue & team overlaps and allows back-to-back non-overlapping slots (BR-006)', () => {
      const t09 = new Date('2026-12-10T09:00:00Z');
      const t0930 = new Date('2026-12-10T09:30:00Z');
      const t10 = new Date('2026-12-10T10:00:00Z');

      expect(computeScheduledEndAt(t09, 60)?.toISOString()).toBe('2026-12-10T10:00:00.000Z');

      const existing = [
        {
          id: 'm1',
          venueId: 'v1',
          startAt: t09,
          durationMinutes: 60,
          status: MatchStatus.scheduled,
          teamIds: ['team-a', 'team-b'],
        },
        {
          id: 'm-cancelled',
          venueId: 'v1',
          startAt: t09,
          durationMinutes: 60,
          status: MatchStatus.cancelled,
          teamIds: ['team-a'],
        },
      ];

      // Overlapping venue & team
      const conflicts = findScheduleConflicts(
        {
          venueId: 'v1',
          startAt: t0930,
          durationMinutes: 60,
          status: MatchStatus.scheduled,
          teamIds: ['team-a', 'team-c'],
        },
        existing,
      );
      expect(conflicts).toHaveLength(2);
      expect(conflicts.map((c) => c.type).sort()).toEqual(['team', 'venue']);

      // Back-to-back 10:00 after 09:00-10:00 has 0 conflicts
      const backToBack = findScheduleConflicts(
        {
          venueId: 'v1',
          startAt: t10,
          durationMinutes: 60,
          status: MatchStatus.scheduled,
          teamIds: ['team-a', 'team-d'],
        },
        existing,
      );
      expect(backToBack).toHaveLength(0);
    });
  });
});
