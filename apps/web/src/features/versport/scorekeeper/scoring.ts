import {
  AdapterError,
  type Match,
  type RankedEntry,
  type ScoreType,
  type ScoreValue,
} from '../contracts';
import {
  canEnterScore,
  isScoreEditable,
  resultParticipants,
  scoreEntries,
} from '../event-admin/result-model';

export type RankedScore = { type: 'ranking'; metric: 'points' | 'time'; entries: RankedEntry[] };
export type AssignedScore = ScoreValue | RankedScore;

export const scoreTypeLabels: Record<ScoreType, string> = {
  points: 'นับคะแนน',
  sets: 'นับเซต',
  time: 'จับเวลา',
  esports: 'อีสปอร์ต',
};

export function canEnterAssignedScore(match: Match, type?: ScoreType) {
  if (!match.rankedEntries) return canEnterScore(match);
  return (
    (type === 'points' || type === 'time') &&
    isScoreEditable(match) &&
    match.rankedEntries.length >= 2 &&
    new Set(match.rankedEntries.map(({ entryId }) => entryId)).size === match.rankedEntries.length
  );
}

export function assignedParticipants(match: Match) {
  return JSON.stringify(
    match.rankedEntries?.map(({ entryId, slot }) => ({ entryId, slot })) ??
      resultParticipants(match),
  );
}

export function assignedScoreEntries(match: Match, score: AssignedScore, final = false) {
  if (score.type !== 'ranking') return scoreEntries(match, score);

  const filled = score.entries.filter(({ scoreNumeric }) => scoreNumeric !== null);
  if (final && filled.length !== score.entries.length)
    throw new AdapterError('VALIDATION', 'กรอกผลของผู้เข้าแข่งขันทุกคนก่อนส่งผล');
  const cleared = match.rankedEntries?.find(
    ({ entryId, scoreNumeric }) =>
      scoreNumeric !== null && !filled.some((entry) => entry.entryId === entryId),
  );
  if (cleared)
    throw new AdapterError(
      'VALIDATION',
      `กรอกค่าใหม่ให้ผู้เข้าแข่งขันลำดับที่ ${cleared.slot} ซึ่งมีผลที่บันทึกไว้แล้ว`,
    );
  if (filled.length < 2)
    throw new AdapterError('VALIDATION', 'กรอกผลอย่างน้อย 2 รายการก่อนบันทึกชั่วคราว');

  return filled.map(({ entryId, slot, scoreNumeric }) => {
    const value = scoreNumeric!;
    if (final && score.metric === 'time' && value <= 0)
      throw new AdapterError('VALIDATION', `เวลาของผู้เข้าแข่งขันลำดับที่ ${slot} ต้องมากกว่า 0 วินาที`);
    if (
      !Number.isFinite(value) ||
      value < 0 ||
      value > 999999999.999 ||
      Number(value.toFixed(3)) !== value
    )
      throw new AdapterError(
        'VALIDATION',
        `ตรวจสอบค่าของผู้เข้าแข่งขันลำดับที่ ${slot} กรอกตัวเลขตั้งแต่ 0 และทศนิยมได้ไม่เกิน 3 ตำแหน่ง`,
      );
    return {
      entryId,
      scoreNumeric: value,
      scoreDetail: { schema_version: 1 as const, score_type: score.metric },
    };
  });
}

export function matchesStoredScore(match: Match, score: AssignedScore) {
  if (score.type === 'ranking') {
    return (
      !!match.rankedEntries &&
      score.entries.every(
        ({ entryId, scoreNumeric }) =>
          (match.rankedEntries!.find((entry) => entry.entryId === entryId)?.scoreNumeric ??
            null) === scoreNumeric,
      )
    );
  }
  return (
    !!match.score &&
    JSON.stringify(scoreEntries(match, score)) === JSON.stringify(scoreEntries(match, match.score))
  );
}
