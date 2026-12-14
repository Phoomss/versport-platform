import { z } from 'zod';
import { AdapterError, type Entity, type Match, type SetupRecords } from '../contracts';

export const editableMatchStatuses = ['scheduled', 'postponed', 'cancelled'] as const;

const updateMatch = z
  .object({
    venueId: z.string().min(1).nullable().optional(),
    roundNumber: z.number().int().min(1).max(100).optional(),
    matchNumber: z.number().int().min(1).max(1000).optional(),
    startAt: z.string().datetime({ offset: true }).nullable().optional(),
    durationMinutes: z.number().int().min(5).max(480).optional(),
    status: z.enum(editableMatchStatuses).optional(),
    // This editor uses the two head-to-head slots shown by the public match view.
    entries: z
      .array(
        z.object({ entryId: z.string().min(1), slot: z.number().int().min(1).max(2) }).strict(),
      )
      .max(2)
      .optional(),
    overrideConflict: z.boolean().optional(),
    overrideReason: z.string().trim().min(3).max(1000).optional(),
  })
  .strict();

const createMatch = updateMatch.extend({
  divisionId: z.string().min(1),
  roundNumber: updateMatch.shape.roundNumber.unwrap(),
  matchNumber: updateMatch.shape.matchNumber.unwrap(),
});

export function parseScheduleCommand(command: unknown, match?: Match) {
  const result = (match ? updateMatch : createMatch).safeParse(command);
  if (!result.success) {
    throw new AdapterError(
      'VALIDATION',
      'ตรวจสอบรุ่น รอบ เลขแมตช์ เวลา และระยะเวลาแข่งขัน',
      result.error.issues.map(({ path }) => String(path[0] ?? '')),
    );
  }
  if (result.data.overrideConflict && !result.data.overrideReason) {
    throw new AdapterError('VALIDATION', 'กรุณาระบุเหตุผลในการยืนยัน', ['overrideReason']);
  }
  // FE-OPEN-06. The Backend flag exists, but the approved override policy is unresolved.
  if (result.data.overrideConflict) {
    throw new AdapterError('FORBIDDEN', 'ยังไม่อนุญาตให้บันทึกเมื่อช่วงเวลาแข่งขันซ้อนทับ');
  }
  return result.data;
}

export const scheduleLocked = (match: Match) =>
  match.locked ||
  Boolean(match.isBye) ||
  match.resultStatus !== 'pending' ||
  ['live', 'finished'].includes(match.matchStatus);

export function scheduleNumbers(match: Match) {
  return {
    roundNumber: match.roundNumber ?? (match.round === 'รอบชิงชนะเลิศ' ? 2 : 1),
    matchNumber: match.matchNumber ?? (Number(match.id.match(/\d+$/)?.[0]) || 1),
  };
}

export function eligibleScheduleEntries(
  entries: SetupRecords['entries'][],
  teams: Entity[],
  divisionId: string,
) {
  const teamIds = new Set(teams.map(({ id }) => id));
  return entries.filter(
    (entry) =>
      entry.divisionId === divisionId &&
      (entry.status ?? 'active') === 'active' &&
      teamIds.has(entry.teamId),
  );
}

export interface ScheduleCollision {
  matchId: string;
  venueId: string;
  teamIds: string[];
  startsAt: string;
  endsAt: string;
}

export class ScheduleConflict extends AdapterError {
  constructor(public readonly collisions: ScheduleCollision[]) {
    super(
      'CONFLICT',
      'สนามหรือทีมมีช่วงเวลาแข่งขันซ้อนทับ',
      collisions.map(({ matchId }) => matchId),
    );
  }
}

export function scheduleCollisions(candidate: Match, matches: Match[]): ScheduleCollision[] {
  const reservesTime = (match: Match) =>
    Boolean(match.startsAt) && !['cancelled', 'postponed'].includes(match.matchStatus);
  if (!reservesTime(candidate)) return [];
  const start = Date.parse(candidate.startsAt!);
  const end = start + candidate.duration * 60_000;
  return matches.flatMap((other) => {
    if (other.id === candidate.id || !reservesTime(other)) return [];
    const otherStart = Date.parse(other.startsAt!);
    const otherEnd = otherStart + other.duration * 60_000;
    if (start >= otherEnd || otherStart >= end) return [];
    const venueId = candidate.venueId === other.venueId ? other.venueId : '';
    const teamIds = [other.homeId, other.awayId].filter(
      (id) => id && (id === candidate.homeId || id === candidate.awayId),
    );
    if (!venueId && !teamIds.length) return [];
    return [
      {
        matchId: other.id,
        venueId,
        teamIds,
        startsAt: other.startsAt!,
        endsAt: new Date(otherEnd).toISOString(),
      },
    ];
  });
}
