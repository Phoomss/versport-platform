import { UnprocessableEntityException } from '@nestjs/common';
import { DivisionFormat, MatchOutcome, ScoreType } from '@versport/database';
import { ERROR_CODES, type ScoringConfigV1 } from '@versport/shared';

export interface ScoreEvaluationInputEntry {
  entryId: string;
  slot: number;
  scoreNumeric: number;
  scoreDisplay?: string | null;
  scoreDetail?: Record<string, unknown> | null;
}

export interface EvaluatedMatchEntry extends ScoreEvaluationInputEntry {
  outcome: MatchOutcome | null;
  rankPosition: number | null;
}

export interface ScoreEvaluationResult {
  winnerEntryId: string | null;
  loserEntryId: string | null;
  isDraw: boolean;
  evaluatedEntries: EvaluatedMatchEntry[];
}

/**
 * Pure Domain Multi-Sport Score Validator & Outcome Evaluator (BR-002, BR-004, DEC-BIZ-002).
 * Supports: `points`, `sets`, `time`, and `esports` (BO3/BO5) across all 5 division formats.
 */
export function evaluateMatchScores(params: {
  divisionFormat: DivisionFormat;
  stage?: string | null;
  scoreType: ScoreType;
  scoringConfig?: Partial<ScoringConfigV1> | null;
  entries: ScoreEvaluationInputEntry[];
  isFinalSubmission: boolean;
}): ScoreEvaluationResult {
  const { divisionFormat, stage, scoreType, scoringConfig, entries, isFinalSubmission } = params;

  if (entries.length < 2) {
    throw new UnprocessableEntityException({
      code: ERROR_CODES.VALIDATION_FAILED,
      message: 'At least 2 match entries are required to record scores',
      details: [{ field: 'entries', message: 'Minimum 2 competitors required' }],
    });
  }

  for (const entry of entries) {
    if (!Number.isFinite(entry.scoreNumeric) || entry.scoreNumeric < 0) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Score values must be finite non-negative numbers',
        details: [{ field: 'scoreNumeric', message: `Invalid score for slot ${entry.slot}` }],
      });
    }

    if (scoreType === ScoreType.time && isFinalSubmission && entry.scoreNumeric <= 0) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Time-based final scores must be greater than 0',
        details: [{ field: 'scoreNumeric', message: `Slot ${entry.slot} time must be > 0` }],
      });
    }

    if (
      (scoreType === ScoreType.sets || scoreType === ScoreType.esports) &&
      !Number.isInteger(entry.scoreNumeric)
    ) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: `Score type '${scoreType}' requires integer set/game counts`,
        details: [{ field: 'scoreNumeric', message: `Slot ${entry.slot} must be an integer` }],
      });
    }
  }

  const lowestWins =
    scoreType === ScoreType.time && scoringConfig?.time_direction !== 'highest_wins';

  // Live provisional scoring validates values without locking final win/loss outcomes
  if (!isFinalSubmission) {
    return {
      winnerEntryId: null,
      loserEntryId: null,
      isDraw: false,
      evaluatedEntries: entries.map((e) => ({
        ...e,
        outcome: null,
        rankPosition: null,
      })),
    };
  }

  // Ranking format (multi-competitor heat/race)
  if (divisionFormat === DivisionFormat.ranking || entries.length > 2) {
    const sorted = [...entries].sort((a, b) =>
      lowestWins ? a.scoreNumeric - b.scoreNumeric : b.scoreNumeric - a.scoreNumeric,
    );

    const rankByEntryId = new Map<string, number>();
    let currentRank = 1;
    sorted.forEach((item, index) => {
      if (index > 0 && sorted[index - 1]!.scoreNumeric !== item.scoreNumeric) {
        currentRank = index + 1;
      }
      rankByEntryId.set(item.entryId, currentRank);
    });

    return {
      winnerEntryId: sorted[0]?.entryId ?? null,
      loserEntryId: null,
      isDraw: false,
      evaluatedEntries: entries.map((e) => ({
        ...e,
        rankPosition: rankByEntryId.get(e.entryId) ?? null,
        outcome: rankByEntryId.get(e.entryId) === 1 ? MatchOutcome.win : MatchOutcome.loss,
      })),
    };
  }

  // 2-Competitor Head-to-Head Match
  const [first, second] = entries as [ScoreEvaluationInputEntry, ScoreEvaluationInputEntry];

  if ((scoreType === ScoreType.sets || scoreType === ScoreType.esports) && scoringConfig?.best_of) {
    const requiredToWin = Math.ceil(scoringConfig.best_of / 2);
    const maxScore = Math.max(first.scoreNumeric, second.scoreNumeric);
    const minScore = Math.min(first.scoreNumeric, second.scoreNumeric);
    if (maxScore !== requiredToWin || minScore >= requiredToWin) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: `Best-of-${scoringConfig.best_of} match requires winner to reach exactly ${requiredToWin} sets/games`,
        details: [
          {
            field: 'entries',
            code: 'INVALID_BEST_OF_SCORE',
            message: `Expected winner=${requiredToWin}, loser<${requiredToWin}`,
          },
        ],
      });
    }
  }

  const isTie = first.scoreNumeric === second.scoreNumeric;
  const isKnockoutStage =
    divisionFormat === DivisionFormat.knockout ||
    divisionFormat === DivisionFormat.esports ||
    (divisionFormat === DivisionFormat.group_knockout &&
      stage !== null &&
      stage !== undefined &&
      stage.toLowerCase() !== 'group');

  const drawDisallowed = isKnockoutStage || scoringConfig?.allow_draw === false;

  if (isTie) {
    if (drawDisallowed) {
      throw new UnprocessableEntityException({
        code: ERROR_CODES.VALIDATION_FAILED,
        message: 'Draw results are not allowed in Knockout matches (BR-004)',
        details: [
          {
            field: 'entries',
            code: 'DRAW_NOT_ALLOWED_IN_KNOCKOUT',
            message: 'Enter tie-break or penalty winner score before submitting',
          },
        ],
      });
    }

    return {
      winnerEntryId: null,
      loserEntryId: null,
      isDraw: true,
      evaluatedEntries: [
        { ...first, outcome: MatchOutcome.draw, rankPosition: 1 },
        { ...second, outcome: MatchOutcome.draw, rankPosition: 1 },
      ],
    };
  }

  const firstWins = lowestWins
    ? first.scoreNumeric < second.scoreNumeric
    : first.scoreNumeric > second.scoreNumeric;

  const winner = firstWins ? first : second;
  const loser = firstWins ? second : first;

  return {
    winnerEntryId: winner.entryId,
    loserEntryId: loser.entryId,
    isDraw: false,
    evaluatedEntries: entries.map((e) => ({
      ...e,
      outcome: e.entryId === winner.entryId ? MatchOutcome.win : MatchOutcome.loss,
      rankPosition: e.entryId === winner.entryId ? 1 : 2,
    })),
  };
}
