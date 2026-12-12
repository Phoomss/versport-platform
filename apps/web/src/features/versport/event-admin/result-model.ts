import { scoreDetailV1Schema } from '@versport/shared';
import { z } from 'zod';
import {
  AdapterError,
  type Match,
  type MedalRow,
  type ScoreEntryInput,
  type ScoreType,
  type ScoreValue,
  type SetupRecords,
} from '../contracts';

const version = z.number().int().min(1);
const requestId = z.string().trim().min(1).max(128).optional();
const base = { version, client_request_id: requestId };
export const resultCommandSchema = z
  .object({ ...base, note: z.string().trim().max(1000).optional() })
  .strict();
export const scoreCommandSchema = z
  .object({
    ...base,
    entries: z
      .array(
        z
          .object({
            entryId: z.string().min(1),
            scoreNumeric: z.number().finite().nonnegative(),
            scoreDisplay: z.string().trim().max(64).nullish(),
            scoreDetail: scoreDetailV1Schema.nullish(),
          })
          .strict(),
      )
      .length(2),
  })
  .strict();
export const exceptionSchema = z
  .object({
    version,
    exceptionType: z.enum(['walkover', 'dq', 'cancelled', 'postponed']),
    reason: z.string().trim().min(3).max(1000),
    winnerEntryId: z.string().min(1).optional(),
    disqualifiedEntryId: z.string().min(1).optional(),
    newStartAt: z.string().datetime({ offset: true }).nullish(),
    newVenueId: z.string().min(1).nullish(),
    overrideConflict: z.boolean().optional(),
  })
  .strict();
export const unlockSchema = z
  .object({
    ...base,
    confirmCascade: z.literal(true),
    expectedImpactHash: z.string().length(16),
    reason: z.string().trim().min(5).max(1000),
  })
  .strict();

export function validated<T>(schema: z.ZodType<T>, command: unknown): T {
  const result = schema.safeParse(command);
  if (!result.success)
    throw new AdapterError(
      'VALIDATION',
      'ตรวจสอบข้อมูลผลการแข่งขันและช่องที่จำเป็น',
      result.error.issues.map(({ path }) => path.join('.')),
    );
  return result.data;
}

// Some original mock matches predate entry records. Keep their stable team-to-slot mapping.
export function resultParticipants(match: Match) {
  if (
    !match.homeId ||
    !match.awayId ||
    match.homeId === match.awayId ||
    (match.entries?.length ?? 0) > 2 ||
    (match.entries ?? []).some(({ slot }) => slot !== 1 && slot !== 2)
  )
    return [];
  const sides = [match.homeId, match.awayId].map((teamId, index) => ({
    teamId,
    entryId:
      match.entries?.find(({ slot }) => slot === index + 1)?.entryId ??
      `fixture:${match.divisionId}:${teamId}`,
  }));
  return sides[0]!.entryId === sides[1]!.entryId ? [] : sides;
}

export const resultProtected = (match: Match) =>
  match.locked || match.isBye || ['verified', 'official', 'disputed'].includes(match.resultStatus);
export const canEnterScore = (match: Match) =>
  !resultProtected(match) &&
  resultParticipants(match).length === 2 &&
  ['scheduled', 'live', 'finished'].includes(match.matchStatus) &&
  match.resultStatus !== 'submitted';

export function initialScore(type: ScoreType, score: Match['score'], value = NaN): ScoreValue {
  if (score?.type === type) return score;
  if (type === 'sets') return { type, sets: [{ home: value, away: value }] };
  if (type === 'time') return { type, homeSeconds: value, awaySeconds: value };
  if (type === 'esports') return { type, home: value, away: value, map: '' };
  return { type, home: value, away: value };
}

function totals(score: ScoreValue): [number, number] {
  if (score.type === 'time') return [score.homeSeconds, score.awaySeconds];
  if (score.type === 'sets')
    return [
      score.sets.filter(({ home, away }) => home > away).length,
      score.sets.filter(({ home, away }) => away > home).length,
    ];
  return [score.home, score.away];
}

export function scoreEntries(match: Match, score: ScoreValue): ScoreEntryInput[] {
  const numeric = totals(score);
  return resultParticipants(match).map(({ entryId }, index) => ({
    entryId,
    scoreNumeric: numeric[index]!,
    scoreDetail: {
      schema_version: 1,
      score_type: score.type,
      ...(score.type === 'sets'
        ? {
            periods: score.sets.map((set, setIndex) => ({
              label: String(setIndex + 1),
              value: index === 0 ? set.home : set.away,
            })),
          }
        : {}),
      ...(score.type === 'esports' && score.map.trim()
        ? { metadata: { map: score.map.trim() } }
        : {}),
    },
  }));
}

const setPoints = z.number().int().min(0);
export function evaluateScore(
  match: Match,
  division: SetupRecords['divisions'],
  entries: ScoreEntryInput[],
  final: boolean,
) {
  const participants = resultParticipants(match);
  const ordered = participants.map(({ entryId }) =>
    entries.find((entry) => entry.entryId === entryId),
  );
  if (
    entries.length !== 2 ||
    ordered.length !== 2 ||
    ordered.some((entry) => !entry) ||
    new Set(entries.map(({ entryId }) => entryId)).size !== 2
  ) {
    throw new AdapterError('VALIDATION', 'คะแนนต้องอ้างถึงรายการสมัครทั้งสองช่องและไม่ซ้ำกัน');
  }
  const [home, away] = ordered as [ScoreEntryInput, ScoreEntryInput];
  const type = division.scoreType;
  const config = division.scoringConfig;
  const a = home.scoreNumeric;
  const b = away.scoreNumeric;
  if (
    entries.some((entry) => entry.scoreDetail && entry.scoreDetail.score_type !== type) ||
    ((type === 'sets' || type === 'esports') && (!Number.isInteger(a) || !Number.isInteger(b)))
  ) {
    throw new AdapterError('VALIDATION', 'คะแนนไม่ตรงกับชนิดคะแนนของรุ่น');
  }

  let score: ScoreValue;
  if (type === 'sets') {
    const first = home.scoreDetail?.periods ?? [];
    const second = away.scoreDetail?.periods ?? [];
    if (!first.length || first.length !== second.length || first.length > (config?.best_of ?? 32)) {
      throw new AdapterError('VALIDATION', 'ระบุคะแนนของทั้งสองฝ่ายในทุกเซต');
    }
    const sets = first.map(({ value }, index) => ({
      home: validated(setPoints, value),
      away: validated(setPoints, second[index]!.value),
    }));
    score = { type, sets };
    if (totals(score)[0] !== a || totals(score)[1] !== b)
      throw new AdapterError('VALIDATION', 'จำนวนเซตที่ชนะไม่ตรงกับคะแนนแต่ละเซต');
    if (
      final &&
      sets.some(
        (set) =>
          set.home === set.away ||
          (config?.points_per_set !== undefined &&
            Math.max(set.home, set.away) < config.points_per_set) ||
          (config?.win_by_margin !== undefined &&
            Math.abs(set.home - set.away) < config.win_by_margin),
      )
    ) {
      throw new AdapterError('VALIDATION', 'คะแนนแต่ละเซตยังไม่ตรงเงื่อนไขการจบเซต');
    }
    if (final && config?.best_of) {
      const wins = totals({ type, sets: sets.slice(0, -1) });
      if (Math.max(...wins) >= Math.ceil(config.best_of / 2))
        throw new AdapterError('VALIDATION', 'มีเซตเพิ่มเติมหลังจากตัดสินผู้ชนะแล้ว');
    }
  } else if (type === 'time') {
    if (final && (a === 0 || b === 0))
      throw new AdapterError('VALIDATION', 'เวลาของผลจบแมตช์ต้องมากกว่า 0');
    score = { type, homeSeconds: a, awaySeconds: b };
  } else if (type === 'esports') {
    const map = home.scoreDetail?.metadata?.map;
    score = { type, home: a, away: b, map: typeof map === 'string' ? map : '' };
  } else {
    score = { type, home: a, away: b };
  }

  if (
    final &&
    (type === 'sets' || type === 'esports') &&
    config?.best_of &&
    (Math.max(a, b) !== Math.ceil(config.best_of / 2) || a === b)
  ) {
    throw new AdapterError('VALIDATION', `จำนวนเซตหรือเกมที่ชนะไม่ตรงกับ Best of ${config.best_of}`);
  }
  if (
    final &&
    a === b &&
    (division.format === 'knockout' ||
      (division.format === 'group_knockout' &&
        match.stage &&
        match.stage.toLowerCase() !== 'group') ||
      config?.allow_draw === false)
  ) {
    throw new AdapterError('VALIDATION', 'รุ่นหรือรอบนี้ต้องมีผู้ชนะ');
  }
  const decisive = final && a !== b;
  const homeWins = type === 'time' && config?.time_direction !== 'highest_wins' ? a < b : a > b;
  return {
    score,
    scoreDisplay: `${a} : ${b}`,
    winnerEntryId: decisive ? (homeWins ? home.entryId : away.entryId) : undefined,
    loserEntryId: decisive ? (homeWins ? away.entryId : home.entryId) : undefined,
  };
}

export function tallyPlacements(
  placements: SetupRecords['placements'][],
  teams: SetupRecords['teams'][],
) {
  const tally = new Map<string, MedalRow>();
  for (const placement of placements) {
    const row = tally.get(placement.teamId) ?? {
      teamId: placement.teamId,
      team: teams.find(({ id }) => id === placement.teamId)?.name ?? placement.name,
      rank: 0,
      gold: 0,
      silver: 0,
      bronze: 0,
    };
    const medal = (['gold', 'silver', 'bronze'] as const)[placement.rank - 1]!;
    row[medal]++;
    tally.set(row.teamId, row);
  }
  const compare = (a: MedalRow, b: MedalRow) =>
    b.gold - a.gold || b.silver - a.silver || b.bronze - a.bronze;
  const rows = [...tally.values()].sort(compare);
  rows.forEach((row, index) => {
    const previous = rows[index - 1];
    row.rank = previous && compare(previous, row) === 0 ? previous.rank : index + 1;
  });
  return rows;
}
