import { z } from 'zod';
import { AdapterError, type BracketSlot, type Entity, type Match } from '../contracts';
import { scheduleLocked, scheduleNumbers } from './schedule-model';

export const bracketEntryLimit = 32;
const target = z.string().min(1).nullable().optional();
const targetSlot = z.number().int().min(1).max(2).nullable().optional();
const label = z.string().trim().min(1).max(64).nullable().optional();
const patch = z
  .object({
    roundNumber: z.number().int().min(1).max(100).optional(),
    matchNumber: z.number().int().min(1).max(1000).optional(),
    stage: label,
    groupName: label,
    isBye: z.boolean().optional(),
    entries: z
      .array(
        z.object({ entryId: z.string().min(1), slot: z.number().int().min(1).max(2) }).strict(),
      )
      .max(2)
      .optional(),
    nextMatchId: target,
    nextSlot: targetSlot,
    loserNextMatchId: target,
    loserNextSlot: targetSlot,
  })
  .strict();
const create = patch.extend({
  divisionId: z.string().min(1),
  roundNumber: patch.shape.roundNumber.unwrap(),
  matchNumber: patch.shape.matchNumber.unwrap(),
});

export function parseBracketCommand(command: unknown, existing: boolean) {
  const result = (existing ? patch : create).safeParse(command);
  if (!result.success)
    throw new AdapterError('VALIDATION', 'ตรวจสอบหมายเลขรอบ แมตช์ และข้อมูลช่องแข่งขัน');
  return result.data;
}

const position = (slot?: number | null) => (slot === 1 ? 'home' : slot === 2 ? 'away' : undefined);
const number = (slot?: 'home' | 'away') => (slot === 'home' ? 1 : slot === 'away' ? 2 : null);

export function bracketFixture(match: Match, slot: BracketSlot): Match {
  return {
    ...match,
    bracketConfigured: true,
    isBye: Boolean(slot.bye),
    nextMatchId: slot.nextMatchId || null,
    nextSlot: number(slot.nextSlot),
    loserNextMatchId: slot.loserNextMatchId || null,
    loserNextSlot: number(slot.loserNextSlot),
  };
}

export function bracketEdges(match: Match) {
  return [
    { kind: 'winner', id: match.nextMatchId, slot: match.nextSlot },
    { kind: 'loser', id: match.loserNextMatchId, slot: match.loserNextSlot },
  ] as const;
}

export function bracketLocked(match: Match, matches: Match[]) {
  const byId = new Map(
    matches
      .filter(({ divisionId }) => divisionId === match.divisionId)
      .map((item) => [item.id, item]),
  );
  const visited = new Set<string>();
  function locked(item: Match): boolean {
    if (visited.has(item.id)) return false;
    visited.add(item.id);
    return (
      scheduleLocked(item) ||
      bracketEdges(item).some(({ id }) => {
        const target = id ? byId.get(id) : undefined;
        return target ? locked(target) : false;
      })
    );
  }
  return locked(match);
}

export function bracketOrder(a: Match, b: Match) {
  const left = scheduleNumbers(a);
  const right = scheduleNumbers(b);
  return left.roundNumber - right.roundNumber || left.matchNumber - right.matchNumber;
}

export function bracketProjection(matches: Match[], teams: Entity[]): BracketSlot[] {
  const configured = matches
    .filter(({ bracketConfigured }) => bracketConfigured)
    .sort(bracketOrder);
  const names = new Map(teams.map(({ id, name }) => [id, name]));
  const incoming = new Map<string, string>();
  for (const match of configured) {
    for (const edge of bracketEdges(match)) {
      if (edge.id)
        incoming.set(
          `${edge.id}:${edge.slot}`,
          `${edge.kind === 'winner' ? 'รอผู้ชนะ' : 'รอผู้แพ้'} ${match.id}`,
        );
    }
  }
  return configured.map((match) => ({
    matchId: match.id,
    label: match.round,
    home: names.get(match.homeId) ?? incoming.get(`${match.id}:1`) ?? 'รอคู่แข่งขัน',
    away: names.get(match.awayId) ?? incoming.get(`${match.id}:2`) ?? 'รอคู่แข่งขัน',
    nextMatchId: match.nextMatchId ?? '',
    nextSlot: position(match.nextSlot),
    loserNextMatchId: match.loserNextMatchId ?? undefined,
    loserNextSlot: position(match.loserNextSlot),
    bye: match.isBye,
  }));
}

export function validateBracketGraph(matches: Match[]) {
  const byId = new Map(
    matches.filter(({ bracketConfigured }) => bracketConfigured).map((match) => [match.id, match]),
  );
  const targets = new Set<string>();
  const visited = new Set<string>();
  const path = new Set<string>();
  function visit(match: Match) {
    if (path.has(match.id)) throw new AdapterError('VALIDATION', 'สายแข่งขันมีลิงก์วน');
    if (visited.has(match.id)) return;
    path.add(match.id);
    for (const edge of bracketEdges(match)) {
      if (!edge.id && edge.slot == null) continue;
      if (!edge.id || (edge.slot !== 1 && edge.slot !== 2)) {
        throw new AdapterError('VALIDATION', 'ระบุทั้งแมตช์และช่องปลายทาง');
      }
      const next = byId.get(edge.id);
      if (!next || next.divisionId !== match.divisionId) {
        throw new AdapterError('VALIDATION', 'เลือกแมตช์ปลายทางในสายและรุ่นเดียวกัน');
      }
      visit(next);
      const key = `${next.id}:${edge.slot}`;
      const assigned = edge.slot === 1 ? next.homeId : next.awayId;
      const advanced = match.homeId || match.awayId;
      const advancedByAdapter = next.entries?.some(
        ({ slot, advancedFromMatchId }) => slot === edge.slot && advancedFromMatchId === match.id,
      );
      if (
        targets.has(key) ||
        (assigned &&
          !advancedByAdapter &&
          !(match.isBye && edge.kind === 'winner' && advanced === assigned))
      ) {
        throw new AdapterError('CONFLICT', `ช่องปลายทาง ${next.id} / ${edge.slot} ถูกใช้แล้ว`);
      }
      targets.add(key);
    }
    path.delete(match.id);
    visited.add(match.id);
  }
  for (const match of byId.values()) visit(match);
}
