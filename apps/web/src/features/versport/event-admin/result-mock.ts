import {
  AdapterError,
  type ImpactPreview,
  type Match,
  type ResultCommand,
  type ResultExceptionCommand,
  type ResultScoreCommand,
  type SetupRecords,
  type UnlockCommand,
} from '../contracts';
import { bracketEdges } from './bracket-model';
import {
  canEnterScore,
  evaluateScore,
  exceptionSchema,
  resultCommandSchema,
  resultParticipants,
  scoreEntries,
  resultProtected,
  scoreCommandSchema,
  unlockSchema,
  validated,
} from './result-model';
import { ScheduleConflict, scheduleCollisions } from './schedule-model';

interface ResultState {
  matches: Match[];
  records: {
    divisions: SetupRecords['divisions'][];
    placements: SetupRecords['placements'][];
    venues: SetupRecords['venues'][];
  };
}

interface Context {
  state: ResultState;
  actor: { id: string; name: string };
}

type Operation = 'score' | 'submit' | 'verify' | 'officialize' | 'exception' | 'unlock';
type Changes = { matches: Match[]; placements?: SetupRecords['placements'][] };

function findMatch(state: ResultState, id: string) {
  const match = state.matches.find((item) => item.id === id);
  if (!match) throw new AdapterError('NOT_FOUND', 'ไม่พบผลการแข่งขันในงานนี้');
  return match;
}

function withMatch(matches: Match[], next: Match) {
  return matches.map((match) => (match.id === next.id ? next : match));
}

function assertAvailable(match: Match, matches: Match[]) {
  const collisions = scheduleCollisions(match, matches);
  if (collisions.length) throw new ScheduleConflict(collisions);
}

function advance(
  matches: Match[],
  source: Match,
  entryId: string | undefined,
  targetId: string | null | undefined,
  slot: number | null | undefined,
) {
  if (!entryId || !targetId || !slot) return matches;
  const participant = resultParticipants(source).find((entry) => entry.entryId === entryId);
  const target = matches.find(({ id }) => id === targetId);
  if (
    !participant ||
    !target ||
    target.divisionId !== source.divisionId ||
    (slot !== 1 && slot !== 2)
  ) {
    throw new AdapterError('VALIDATION', 'ปลายทางหรือรายการสมัครในสายแข่งขันไม่ถูกต้อง');
  }
  const side = slot === 1 ? 'homeId' : 'awayId';
  const otherSide = slot === 1 ? 'awayId' : 'homeId';
  if (
    resultProtected(target) ||
    ['live', 'finished', 'cancelled'].includes(target.matchStatus) ||
    target.resultStatus !== 'pending' ||
    (target[side] && target[side] !== participant.teamId) ||
    target[otherSide] === participant.teamId
  ) {
    throw new AdapterError('CONFLICT', 'ช่องปลายทางถูกใช้แล้วหรือเปิดให้อ่านอย่างเดียว');
  }
  const next = {
    ...target,
    [side]: participant.teamId,
    version: target.version + 1,
    entries: [
      ...(target.entries ?? []).filter((entry) => entry.slot !== slot),
      { entryId, slot, advancedFromMatchId: source.id },
    ],
  };
  assertAvailable(next, matches);
  return withMatch(matches, next);
}

function impactFor(state: ResultState, root: Match): ImpactPreview {
  if (
    (!root.locked && !['verified', 'official'].includes(root.resultStatus)) ||
    root.isBye ||
    root.resultStatus === 'disputed'
  ) {
    throw new AdapterError('CONFLICT', 'ผลนี้ยังไม่สามารถเปิดการแก้ย้อนหลังได้');
  }
  const byId = new Map(
    state.matches
      .filter(({ divisionId }) => divisionId === root.divisionId)
      .map((item) => [item.id, item]),
  );
  const affected = new Map<string, Match>();
  const seen = new Set([root.id]);
  const pending = [root];
  for (const match of pending) {
    for (const { id } of bracketEdges(match)) {
      if (!id || seen.has(id)) continue;
      const downstream = byId.get(id);
      if (!downstream) throw new AdapterError('CONFLICT', 'ไม่พบแมตช์ปลายทางของสาย');
      seen.add(id);
      affected.set(id, downstream);
      pending.push(downstream);
    }
  }
  const affectedPlacements = state.records.placements.filter(
    ({ divisionId }) => divisionId === root.divisionId,
  );
  // A deterministic local snapshot fingerprint. The production Backend uses its own impact hash.
  const input = JSON.stringify([
    root.id,
    root.version,
    [...affected.values()].sort((a, b) => a.id.localeCompare(b.id)),
    [...affectedPlacements].sort((a, b) => a.id.localeCompare(b.id)),
  ]);
  let hash = 0xcbf29ce484222325n;
  for (const character of input)
    hash = BigInt.asUintN(64, (hash ^ BigInt(character.codePointAt(0)!)) * 0x100000001b3n);
  return {
    matchId: root.id,
    version: root.version,
    impactHash: hash.toString(16).padStart(16, '0'),
    downstreamMatches: [...affected.values()].map(({ id, round, matchStatus, resultStatus }) => ({
      id,
      round,
      matchStatus,
      resultStatus,
    })),
    affectedPlacements: structuredClone(affectedPlacements),
  };
}

export function createResultMock({
  access,
  accessAssigned,
  beforeCommit,
  afterCommit,
}: {
  access: (slug: string, write: boolean) => Context;
  accessAssigned?: (slug: string, matchId: string) => Context;
  beforeCommit?: (operation: Operation) => void;
  afterCommit?: (operation: Operation) => void;
}) {
  const receipts = new Map<string, { fingerprint: string; expiresAt: number }>();
  function mutate(
    slug: string,
    id: string,
    operation: Operation,
    command: { version: number; client_request_id?: string },
    reduce: (context: Context, match: Match) => Changes,
    context = access(slug, true),
  ) {
    const { state, actor } = context;
    const match = findMatch(state, id);
    const key = command.client_request_id && JSON.stringify([actor.id, command.client_request_id]);
    const fingerprint = JSON.stringify([slug, operation, id, command], (_name, value: unknown) =>
      value && typeof value === 'object' && !Array.isArray(value)
        ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)))
        : value,
    );
    const receipt = key ? receipts.get(key) : undefined;
    if (receipt && receipt.expiresAt > Date.now()) {
      if (receipt.fingerprint !== fingerprint)
        throw new AdapterError('CONFLICT', 'รหัสคำขอเดิมมีข้อมูลหรือการทำงานต่างกัน');
      return;
    }
    if (match.version !== command.version)
      throw new AdapterError('CONFLICT', 'ข้อมูลมีการเปลี่ยนแปลง กรุณาตรวจสอบข้อมูลล่าสุด');
    const changes = structuredClone(reduce(context, match));
    beforeCommit?.(operation);
    state.matches = changes.matches;
    if (changes.placements) state.records.placements = changes.placements;
    if (key) receipts.set(key, { fingerprint, expiresAt: Date.now() + 24 * 60 * 60 * 1000 });
    afterCommit?.(operation);
  }

  function writeScore(
    slug: string,
    id: string,
    raw: ResultScoreCommand,
    final: boolean,
    context: Context,
  ) {
    const command = validated(scoreCommandSchema, raw);
    mutate(
      slug,
      id,
      final ? 'submit' : 'score',
      command,
      ({ state, actor }, match) => {
        const division = state.records.divisions.find(({ id }) => id === match.divisionId);
        if (!division || !canEnterScore(match))
          throw new AdapterError('CONFLICT', 'แมตช์นี้เปิดให้อ่านอย่างเดียวหรือไม่มีคู่แข่งขันสองช่อง');
        const evaluation = evaluateScore(match, division, command.entries, final);
        return {
          matches: withMatch(state.matches, {
            ...match,
            ...evaluation,
            version: match.version + 1,
            matchStatus: final ? 'finished' : 'live',
            resultStatus: final ? 'submitted' : 'live_provisional',
            reportedBy: actor.name,
            reportedById: actor.id,
            updatedAt: new Date().toISOString(),
          }),
        };
      },
      context,
    );
  }

  function assignedContext(slug: string, id: string) {
    if (!accessAssigned) throw new AdapterError('FORBIDDEN', 'ไม่มีสิทธิ์บันทึกคะแนน');
    return accessAssigned(slug, id);
  }

  return {
    async saveProvisional(slug: string, id: string, command: ResultScoreCommand) {
      writeScore(slug, id, command, false, access(slug, true));
    },
    async submitResult(slug: string, id: string, command: ResultScoreCommand) {
      writeScore(slug, id, command, true, access(slug, true));
    },
    async saveAssignedScore(slug: string, id: string, command: ResultScoreCommand) {
      writeScore(slug, id, command, false, assignedContext(slug, id));
    },
    async submitAssignedResult(slug: string, id: string, command: ResultScoreCommand) {
      writeScore(slug, id, command, true, assignedContext(slug, id));
    },
    async verifyResult(slug: string, id: string, raw: ResultCommand) {
      const command = validated(resultCommandSchema, raw);
      mutate(slug, id, 'verify', command, ({ state, actor }, match) => {
        if (match.resultStatus !== 'submitted' || resultProtected(match) || match.score === null) {
          throw new AdapterError('CONFLICT', 'ตรวจรับรองได้เมื่อส่งผลจบแมตช์แล้ว');
        }
        const division = state.records.divisions.find(({ id }) => id === match.divisionId);
        if (!division) throw new AdapterError('NOT_FOUND', 'ไม่พบรุ่นการแข่งขัน');
        const { winnerEntryId, loserEntryId } =
          match.winnerEntryId || match.loserEntryId
            ? match
            : evaluateScore(match, division, scoreEntries(match, match.score), true);
        const next: Match = {
          ...match,
          winnerEntryId,
          loserEntryId,
          resultStatus: 'verified',
          locked: true,
          verifiedBy: actor.name,
          selfVerified: match.reportedById === actor.id,
          updatedAt: new Date().toISOString(),
          version: match.version + 1,
        };
        let matches = advance(
          withMatch(state.matches, next),
          match,
          winnerEntryId,
          match.nextMatchId,
          match.nextSlot,
        );
        if (division.thirdPlace === 'single')
          matches = advance(
            matches,
            match,
            loserEntryId,
            match.loserNextMatchId,
            match.loserNextSlot,
          );
        return { matches };
      });
    },
    async officializeResult(slug: string, id: string, raw: ResultCommand) {
      const command = validated(resultCommandSchema, raw);
      mutate(slug, id, 'officialize', command, ({ state }, match) => {
        if (match.resultStatus !== 'verified')
          throw new AdapterError('CONFLICT', 'ต้องตรวจรับรองผลก่อนประกาศอย่างเป็นทางการ');
        return {
          matches: withMatch(state.matches, {
            ...match,
            resultStatus: 'official',
            locked: true,
            version: match.version + 1,
            updatedAt: new Date().toISOString(),
          }),
        };
      });
    },
    async recordResultException(slug: string, id: string, raw: ResultExceptionCommand) {
      const command = validated(exceptionSchema, raw);
      mutate(slug, id, 'exception', command, ({ state, actor }, match) => {
        if (resultProtected(match) || match.matchStatus === 'cancelled')
          throw new AdapterError('CONFLICT', 'ผลนี้เปิดให้อ่านอย่างเดียว');
        if (command.overrideConflict)
          throw new AdapterError('FORBIDDEN', 'ยังไม่อนุญาตให้ข้ามข้อขัดแย้งของตาราง');
        const exception = command.exceptionType === 'dq' ? 'disqualified' : command.exceptionType;
        const next: Match = {
          ...match,
          exception,
          exceptionReason: command.reason,
          version: match.version + 1,
          updatedAt: new Date().toISOString(),
        };
        if (command.exceptionType === 'postponed') {
          const venue =
            command.newVenueId === undefined ? match.venueId : (command.newVenueId ?? '');
          if (venue && !state.records.venues.some(({ id }) => id === venue))
            throw new AdapterError('VALIDATION', 'สนามแข่งขันต้องอยู่ในงานนี้');
          next.venueId = venue;
          next.startsAt =
            command.newStartAt === undefined
              ? match.startsAt
              : command.newStartAt
                ? new Date(command.newStartAt).toISOString()
                : null;
          next.matchStatus = command.newStartAt ? 'scheduled' : 'postponed';
          assertAvailable({ ...next, matchStatus: 'scheduled' }, state.matches);
          return { matches: withMatch(state.matches, next) };
        }
        next.locked = true;
        next.verifiedBy = actor.name;
        if (command.exceptionType === 'cancelled') {
          next.matchStatus = 'cancelled';
          next.resultStatus = 'official';
          next.winnerEntryId = undefined;
          next.loserEntryId = undefined;
          return { matches: withMatch(state.matches, next) };
        }
        const participants = resultParticipants(match);
        const winner = participants.find(({ entryId }) => entryId === command.winnerEntryId);
        const loser = participants.find(({ entryId }) => entryId !== winner?.entryId);
        if (
          !winner ||
          !loser ||
          (command.disqualifiedEntryId && command.disqualifiedEntryId !== loser.entryId)
        ) {
          throw new AdapterError('VALIDATION', 'เลือกผู้ชนะและคู่แข่งขันที่ถูกต้อง');
        }
        const division = state.records.divisions.find(({ id }) => id === match.divisionId);
        const win = division?.scoringConfig?.walkover_win_score;
        const loss = division?.scoringConfig?.walkover_loss_score;
        const homeWon = winner === participants[0];
        if (win !== undefined && loss !== undefined) {
          next.scoreDisplay = homeWon ? `${win} : ${loss}` : `${loss} : ${win}`;
          next.score = null;
        }
        next.matchStatus = 'finished';
        next.resultStatus = 'verified';
        next.winnerEntryId = winner.entryId;
        next.loserEntryId = loser.entryId;
        return {
          matches: advance(
            withMatch(state.matches, next),
            match,
            winner.entryId,
            match.nextMatchId,
            match.nextSlot,
          ),
        };
      });
    },
    async previewUnlock(slug: string, id: string) {
      const { state } = access(slug, false);
      return impactFor(state, findMatch(state, id));
    },
    async unlock(slug: string, id: string, raw: UnlockCommand) {
      const command = validated(unlockSchema, raw);
      // The current controller does not pass the optional unlock request ID to an idempotency handler.
      mutate(slug, id, 'unlock', { version: command.version }, ({ state }, match) => {
        const impact = impactFor(state, match);
        if (impact.impactHash !== command.expectedImpactHash)
          throw new AdapterError('CONFLICT', 'ผลกระทบเปลี่ยนแล้ว กรุณาตรวจสอบข้อมูลล่าสุด');
        const downstream = new Set(impact.downstreamMatches.map(({ id }) => id));
        const placements = new Set(impact.affectedPlacements.map(({ id }) => id));
        const now = new Date().toISOString();
        return {
          matches: state.matches.map((item): Match => {
            if (item.id === match.id)
              return {
                ...item,
                matchStatus: 'live',
                resultStatus: 'live_provisional',
                locked: false,
                verifiedBy: undefined,
                selfVerified: undefined,
                winnerEntryId: undefined,
                loserEntryId: undefined,
                exception: undefined,
                exceptionReason: undefined,
                version: item.version + 1,
                updatedAt: now,
              };
            if (!downstream.has(item.id)) return item;
            return {
              ...item,
              matchStatus: 'scheduled',
              resultStatus: 'pending',
              locked: false,
              entries: [],
              homeId: '',
              awayId: '',
              score: null,
              scoreDisplay: null,
              isBye: false,
              reportedBy: undefined,
              reportedById: undefined,
              verifiedBy: undefined,
              selfVerified: undefined,
              winnerEntryId: undefined,
              loserEntryId: undefined,
              exception: undefined,
              exceptionReason: undefined,
              version: item.version + 1,
              updatedAt: now,
            };
          }),
          placements: state.records.placements.filter(({ id }) => !placements.has(id)),
        };
      });
    },
  };
}
