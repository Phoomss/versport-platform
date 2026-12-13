import { z } from 'zod';
import { AdapterError, type Match, type MedalType, type SetupRecords } from '../contracts';

export const medalLabels = { gold: 'ทอง', silver: 'เงิน', bronze: 'ทองแดง', none: 'ไม่มีเหรียญ' };

export function medalForRank(rank: number): MedalType {
  return rank === 1 ? 'gold' : rank === 2 ? 'silver' : rank === 3 ? 'bronze' : 'none';
}

export function placementReadiness(matches: Match[], divisionId: string) {
  const relevant = matches.filter(
    (match) => match.divisionId === divisionId && match.matchStatus !== 'cancelled',
  );
  const official = relevant.filter((match) => match.resultStatus === 'official').length;
  return {
    total: relevant.length,
    official,
    ready: relevant.length > 0 && official === relevant.length,
  };
}

const placementInputs = z
  .array(
    z
      .object({
        entryId: z.string().min(1),
        rank: z.number().int().min(1).max(32),
        medalType: z.enum(['gold', 'silver', 'bronze', 'none']),
        points: z.number().int().min(0).max(1000).default(0),
      })
      .strict(),
  )
  .min(1)
  .max(32);

export function validatePlacementInputs(
  raw: unknown,
  rule: SetupRecords['divisions']['thirdPlace'],
  entries: SetupRecords['entries'][],
) {
  const result = placementInputs.safeParse(raw);
  if (!result.success) {
    const issue = result.error.issues[0];
    const field = issue?.path[1];
    const message =
      field === 'points'
        ? 'คะแนนต้องเป็นจำนวนเต็ม 0–1000'
        : field === 'rank'
          ? 'อันดับต้องเป็นจำนวนเต็ม 1–32'
          : field === 'entryId'
            ? 'เลือกรายการสมัครในรุ่นนี้'
            : field === 'medalType'
              ? 'เลือกประเภทเหรียญ'
              : 'ระบุอันดับอย่างน้อย 1 รายการและไม่เกิน 32 รายการ';
    throw new AdapterError('VALIDATION', message, [issue?.path.join('.') ?? '']);
  }
  const seen = new Set<string>();
  const counts = new Map<number, number>();
  for (const [index, item] of result.data.entries()) {
    if (!entries.some(({ id }) => id === item.entryId))
      throw new AdapterError('VALIDATION', 'เลือกรายการสมัครในรุ่นนี้', [`${index}.entryId`]);
    if (seen.has(item.entryId))
      throw new AdapterError('CONFLICT', 'รายการสมัครซ้ำในรุ่นเดียวกัน', [`${index}.entryId`]);
    seen.add(item.entryId);
    if (item.medalType !== medalForRank(item.rank))
      throw new AdapterError('VALIDATION', 'อันดับและประเภทเหรียญไม่ตรงกัน', [`${index}.medalType`]);
    const count = (counts.get(item.rank) ?? 0) + 1;
    const limit = item.rank === 3 && rule === 'shared' ? 2 : 1;
    if (item.rank <= 3 && count > limit)
      throw new AdapterError('VALIDATION', `อันดับ ${item.rank} มีได้ไม่เกิน ${limit} รายการ`, [
        `${index}.rank`,
      ]);
    counts.set(item.rank, count);
  }
  return result.data;
}

export function placementEntryId(
  placement: SetupRecords['placements'],
  entries: SetupRecords['entries'][],
) {
  return (
    placement.entryId ??
    entries.find(
      (entry) => entry.divisionId === placement.divisionId && entry.teamId === placement.teamId,
    )?.id
  );
}
