import { DivisionFormat, MatchStatus, ResultStatus, ThirdPlaceRule } from '@versport/database';
import type { QualificationConfigV1 } from '@versport/shared';
import { computeScheduledEndAt, intervalsOverlap } from './schedule-conflict.domain';

export interface AutoScheduleEntryInput {
  entryId: string;
  teamId: string;
  teamName: string;
  seedNumber: number | null;
  groupName: string | null;
}

export interface VenueTimeWindowInput {
  venueId: string;
  startAt: Date;
  endAt: Date;
}

export interface ExistingScheduledMatchInput {
  id: string;
  venueId: string | null;
  startAt: Date;
  durationMinutes: number;
  teamIds: string[];
}

export interface AutoScheduleRequest {
  format: DivisionFormat;
  thirdPlaceRule: ThirdPlaceRule;
  qualificationConfig?: Partial<QualificationConfigV1> | null;
  entries: AutoScheduleEntryInput[];
  durationMinutes: number;
  minRestMinutes: number;
  venueWindows: VenueTimeWindowInput[];
  existingScheduledMatches: ExistingScheduledMatchInput[];
  doubleRoundRobin?: boolean;
}

export interface PlannedMatchSlot {
  slot: number;
  entryId: string;
  teamId: string;
  teamName: string;
}

export interface PlannedMatch {
  tempKey: string;
  roundNumber: number;
  matchNumber: number;
  stage: string;
  groupName: string | null;
  isBye: boolean;
  status: MatchStatus;
  resultStatus: ResultStatus;
  nextMatchTempKey: string | null;
  nextSlot: number | null;
  loserNextMatchTempKey: string | null;
  loserNextSlot: number | null;
  venueId: string | null;
  startAt: Date | null;
  scheduledEndAt: Date | null;
  durationMinutes: number;
  slots: PlannedMatchSlot[];
}

export interface UnscheduledMatchDiagnostic {
  tempKey: string;
  roundNumber: number;
  matchNumber: number;
  stage: string;
  groupName: string | null;
  reason: string;
}

export interface AutoSchedulePlanResult {
  format: DivisionFormat;
  totalMatches: number;
  playableMatches: number;
  byeMatches: number;
  groupAssignments: Array<{ entryId: string; groupName: string }>;
  matches: PlannedMatch[];
  unscheduledMatches: UnscheduledMatchDiagnostic[];
}

/**
 * Standard tournament seeding permutation of size B (power of 2) so that:
 * - Seed 1 & 2 are on opposite halves (meet only in Final)
 * - Top seeds receive Byes first when N < B (DEC-BIZ-004)
 * Example B=8 -> [1, 8, 4, 5, 2, 7, 3, 6]
 */
export function buildKnockoutSeedOrder(bracketSize: number): number[] {
  let order = [1];
  while (order.length < bracketSize) {
    const nextSize = order.length * 2;
    const expanded: number[] = [];
    for (const seed of order) {
      expanded.push(seed, nextSize + 1 - seed);
    }
    order = expanded;
  }
  return order;
}

export function getKnockoutStageLabel(bracketSizeInRound: number): string {
  switch (bracketSizeInRound) {
    case 2:
      return 'Final';
    case 4:
      return 'Semifinal';
    case 8:
      return 'Quarterfinal';
    default:
      return `Round of ${bracketSizeInRound}`;
  }
}

/**
 * Pure Auto-Scheduler & Constraint Solver Engine (FR-05.3, BR-004, DEC-BIZ-004).
 *
 * Generates bracket/schedule topology for:
 * - `knockout` (power-of-2 bracket, seeded Byes, optional 3rd-place playoff)
 * - `round_robin` (Circle Method / Berger rounds)
 * - `group_knockout` (snake-seeded groups + per-group round-robin + knockout stage skeleton)
 * - `ranking` (single ranked heat/final)
 *
 * Then runs a deterministic Constraint Solver across `venueWindows` enforcing:
 * - Zero venue overlap (against both existing event matches and newly generated matches)
 * - Zero team overlap + mandatory `minRestMinutes` recovery gap
 * - Round & bracket dependency ordering
 */
export function generateAutoSchedulePlan(request: AutoScheduleRequest): AutoSchedulePlanResult {
  const sortedEntries = [...request.entries].sort((a, b) => {
    if (a.seedNumber !== null && b.seedNumber !== null) return a.seedNumber - b.seedNumber;
    if (a.seedNumber !== null) return -1;
    if (b.seedNumber !== null) return 1;
    return a.teamName.localeCompare(b.teamName);
  });

  let planned: PlannedMatch[] = [];
  let groupAssignments: Array<{ entryId: string; groupName: string }> = [];

  if (request.format === DivisionFormat.knockout) {
    planned = buildKnockoutStructure(
      sortedEntries,
      request.thirdPlaceRule,
      request.durationMinutes,
      1,
      1,
    );
  } else if (request.format === DivisionFormat.round_robin) {
    planned = buildRoundRobinStructure(
      sortedEntries,
      null,
      'Group Stage',
      request.durationMinutes,
      1,
      1,
      Boolean(request.doubleRoundRobin),
    );
  } else if (request.format === DivisionFormat.group_knockout) {
    const built = buildGroupKnockoutStructure(
      sortedEntries,
      request.thirdPlaceRule,
      request.qualificationConfig ?? null,
      request.durationMinutes,
      Boolean(request.doubleRoundRobin),
    );
    planned = built.matches;
    groupAssignments = built.groupAssignments;
  } else {
    // ranking format: single ranked heat containing all active entries
    planned = [
      {
        tempKey: 'R1-M1',
        roundNumber: 1,
        matchNumber: 1,
        stage: 'Final',
        groupName: null,
        isBye: false,
        status: MatchStatus.scheduled,
        resultStatus: ResultStatus.pending,
        nextMatchTempKey: null,
        nextSlot: null,
        loserNextMatchTempKey: null,
        loserNextSlot: null,
        venueId: null,
        startAt: null,
        scheduledEndAt: null,
        durationMinutes: request.durationMinutes,
        slots: sortedEntries.map((entry, idx) => ({
          slot: idx + 1,
          entryId: entry.entryId,
          teamId: entry.teamId,
          teamName: entry.teamName,
        })),
      },
    ];
  }

  const unscheduledMatches =
    request.venueWindows.length > 0
      ? assignVenueTimeSlots(
          planned,
          request.venueWindows,
          request.existingScheduledMatches,
          request.minRestMinutes,
        )
      : [];

  const byeMatches = planned.filter((m) => m.isBye).length;
  return {
    format: request.format,
    totalMatches: planned.length,
    playableMatches: planned.length - byeMatches,
    byeMatches,
    groupAssignments,
    matches: planned,
    unscheduledMatches,
  };
}

function buildKnockoutStructure(
  entries: AutoScheduleEntryInput[],
  thirdPlaceRule: ThirdPlaceRule,
  durationMinutes: number,
  startRoundNumber: number,
  startMatchNumber: number,
  skeletonCount?: number,
): PlannedMatch[] {
  const participantCount = skeletonCount ?? entries.length;
  let bracketSize = 2;
  while (bracketSize < participantCount) {
    bracketSize *= 2;
  }

  const totalRounds = Math.log2(bracketSize);
  const seedOrder = buildKnockoutSeedOrder(bracketSize);

  const matchesByRound: PlannedMatch[][] = [];
  let matchCounter = startMatchNumber;

  // Create empty match shells round by round
  for (let r = 0; r < totalRounds; r += 1) {
    const matchesInRound = bracketSize / Math.pow(2, r + 1);
    const teamsInRound = bracketSize / Math.pow(2, r);
    const stage = getKnockoutStageLabel(teamsInRound);
    const roundList: PlannedMatch[] = [];

    for (let i = 0; i < matchesInRound; i += 1) {
      const roundNumber = startRoundNumber + r;
      roundList.push({
        tempKey: `KO-R${roundNumber}-M${matchCounter}`,
        roundNumber,
        matchNumber: matchCounter,
        stage,
        groupName: null,
        isBye: false,
        status: MatchStatus.scheduled,
        resultStatus: ResultStatus.pending,
        nextMatchTempKey: null,
        nextSlot: null,
        loserNextMatchTempKey: null,
        loserNextSlot: null,
        venueId: null,
        startAt: null,
        scheduledEndAt: null,
        durationMinutes,
        slots: [],
      });
      matchCounter += 1;
    }
    matchesByRound.push(roundList);
  }

  // Link winners forward across rounds
  for (let r = 0; r < totalRounds - 1; r += 1) {
    const currentRound = matchesByRound[r]!;
    const nextRound = matchesByRound[r + 1]!;
    for (let i = 0; i < currentRound.length; i += 1) {
      const match = currentRound[i]!;
      const target = nextRound[Math.floor(i / 2)]!;
      match.nextMatchTempKey = target.tempKey;
      match.nextSlot = (i % 2) + 1;
    }
  }

  // Optional 3rd Place Playoff linked from Semifinal losers
  let thirdPlaceMatch: PlannedMatch | null = null;
  if (thirdPlaceRule === ThirdPlaceRule.single && bracketSize >= 4 && totalRounds >= 2) {
    const finalRoundNumber = startRoundNumber + totalRounds - 1;
    thirdPlaceMatch = {
      tempKey: `KO-R${finalRoundNumber}-3RD`,
      roundNumber: finalRoundNumber,
      matchNumber: matchCounter,
      stage: 'Third Place',
      groupName: null,
      isBye: false,
      status: MatchStatus.scheduled,
      resultStatus: ResultStatus.pending,
      nextMatchTempKey: null,
      nextSlot: null,
      loserNextMatchTempKey: null,
      loserNextSlot: null,
      venueId: null,
      startAt: null,
      scheduledEndAt: null,
      durationMinutes,
      slots: [],
    };
    matchCounter += 1;

    const semifinals = matchesByRound[totalRounds - 2]!;
    if (semifinals[0] && semifinals[1]) {
      semifinals[0].loserNextMatchTempKey = thirdPlaceMatch.tempKey;
      semifinals[0].loserNextSlot = 1;
      semifinals[1].loserNextMatchTempKey = thirdPlaceMatch.tempKey;
      semifinals[1].loserNextSlot = 2;
    }
  }

  // Populate Round 1 entries (only when not generating a pure knockout skeleton)
  if (!skeletonCount && entries.length > 0) {
    const round1 = matchesByRound[0]!;
    const byTempKey = new Map<string, PlannedMatch>();
    for (const round of matchesByRound) {
      for (const m of round) {
        byTempKey.set(m.tempKey, m);
      }
    }

    for (let i = 0; i < round1.length; i += 1) {
      const m = round1[i]!;
      const seed1 = seedOrder[i * 2]!;
      const seed2 = seedOrder[i * 2 + 1]!;
      const entry1 = entries[seed1 - 1] ?? null;
      const entry2 = entries[seed2 - 1] ?? null;

      if (entry1) {
        m.slots.push({
          slot: 1,
          entryId: entry1.entryId,
          teamId: entry1.teamId,
          teamName: entry1.teamName,
        });
      }
      if (entry2) {
        m.slots.push({
          slot: 2,
          entryId: entry2.entryId,
          teamId: entry2.teamId,
          teamName: entry2.teamName,
        });
      }

      // Single-side Bye auto-advances immediately into Round 2 slot (DEC-BIZ-004)
      if (m.slots.length === 1) {
        const lone = m.slots[0]!;
        m.isBye = true;
        m.status = MatchStatus.finished;
        m.resultStatus = ResultStatus.official;
        if (m.nextMatchTempKey && m.nextSlot) {
          const nextMatch = byTempKey.get(m.nextMatchTempKey);
          if (nextMatch) {
            nextMatch.slots.push({
              slot: m.nextSlot,
              entryId: lone.entryId,
              teamId: lone.teamId,
              teamName: lone.teamName,
            });
            nextMatch.slots.sort((a, b) => a.slot - b.slot);
          }
        }
      }
    }
  }

  const all: PlannedMatch[] = [];
  for (let r = 0; r < matchesByRound.length; r += 1) {
    const round = matchesByRound[r]!;
    if (thirdPlaceMatch && r === matchesByRound.length - 1) {
      // Schedule 3rd place match before Final
      all.push(thirdPlaceMatch, ...round);
    } else {
      all.push(...round);
    }
  }

  return all;
}

/**
 * Circle Method (Berger Round-Robin) pairing algorithm.
 * Guarantees every pair meets once per leg and no entry plays twice in the same round.
 */
function buildRoundRobinStructure(
  entries: AutoScheduleEntryInput[],
  groupName: string | null,
  stageLabel: string,
  durationMinutes: number,
  startRoundNumber: number,
  startMatchNumber: number,
  doubleRoundRobin: boolean,
): PlannedMatch[] {
  const pool: Array<AutoScheduleEntryInput | null> = [...entries];
  if (pool.length % 2 === 1) {
    pool.push(null); // Bye dummy
  }

  const n = pool.length;
  const singleLegRounds = n - 1;
  const legs = doubleRoundRobin ? 2 : 1;
  const matches: PlannedMatch[] = [];
  let matchCounter = startMatchNumber;

  for (let leg = 0; leg < legs; leg += 1) {
    const rotating = [...pool];
    for (let r = 0; r < singleLegRounds; r += 1) {
      const roundNumber = startRoundNumber + leg * singleLegRounds + r;
      for (let i = 0; i < n / 2; i += 1) {
        const home = leg === 0 ? rotating[i] : rotating[n - 1 - i];
        const away = leg === 0 ? rotating[n - 1 - i] : rotating[i];
        if (!home || !away) continue;

        matches.push({
          tempKey: `${groupName ? `${groupName}-` : ''}RR-R${roundNumber}-M${matchCounter}`,
          roundNumber,
          matchNumber: matchCounter,
          stage: stageLabel,
          groupName,
          isBye: false,
          status: MatchStatus.scheduled,
          resultStatus: ResultStatus.pending,
          nextMatchTempKey: null,
          nextSlot: null,
          loserNextMatchTempKey: null,
          loserNextSlot: null,
          venueId: null,
          startAt: null,
          scheduledEndAt: null,
          durationMinutes,
          slots: [
            { slot: 1, entryId: home.entryId, teamId: home.teamId, teamName: home.teamName },
            { slot: 2, entryId: away.entryId, teamId: away.teamId, teamName: away.teamName },
          ],
        });
        matchCounter += 1;
      }

      // Rotate all elements except index 0 clockwise
      const fixed = rotating[0] ?? null;
      const tail = rotating.slice(1);
      const last = tail.pop() ?? null;
      rotating.splice(0, rotating.length, fixed, last, ...tail);
    }
  }

  return matches;
}

function buildGroupKnockoutStructure(
  entries: AutoScheduleEntryInput[],
  thirdPlaceRule: ThirdPlaceRule,
  qualificationConfig: Partial<QualificationConfigV1> | null,
  durationMinutes: number,
  doubleRoundRobin: boolean,
): { matches: PlannedMatch[]; groupAssignments: Array<{ entryId: string; groupName: string }> } {
  const existingGroups = Array.from(
    new Set(entries.map((e) => e.groupName).filter((g): g is string => Boolean(g))),
  ).sort();

  const groupCount =
    qualificationConfig?.group_count ??
    (existingGroups.length >= 2
      ? existingGroups.length
      : Math.min(2, Math.max(1, Math.floor(entries.length / 2))));
  const advancePerGroup = qualificationConfig?.advance_per_group ?? 2;
  const bestThirdCount = qualificationConfig?.best_third_count ?? 0;

  const groupNames: string[] =
    existingGroups.length === groupCount && entries.every((e) => e.groupName !== null)
      ? existingGroups
      : Array.from({ length: groupCount }, (_, i) => `Group ${String.fromCharCode(65 + i)}`);

  const grouped = new Map<string, AutoScheduleEntryInput[]>(groupNames.map((name) => [name, []]));
  const groupAssignments: Array<{ entryId: string; groupName: string }> = [];

  const allPreAssigned = entries.every((e) => e.groupName !== null && grouped.has(e.groupName!));

  if (allPreAssigned) {
    for (const entry of entries) {
      grouped.get(entry.groupName!)!.push(entry);
      groupAssignments.push({ entryId: entry.entryId, groupName: entry.groupName! });
    }
  } else {
    // Snake seeding across groups: 0,1,2,3, 3,2,1,0, ...
    entries.forEach((entry, index) => {
      const cycle = Math.floor(index / groupCount);
      const offset = index % groupCount;
      const groupIdx = cycle % 2 === 0 ? offset : groupCount - 1 - offset;
      const assignedGroup = groupNames[groupIdx]!;
      grouped.get(assignedGroup)!.push(entry);
      groupAssignments.push({ entryId: entry.entryId, groupName: assignedGroup });
    });
  }

  const allMatches: PlannedMatch[] = [];
  let matchCounter = 1;
  let maxGroupRound = 0;

  for (const name of groupNames) {
    const groupEntries = grouped.get(name) ?? [];
    if (groupEntries.length < 2) continue;
    const rrMatches = buildRoundRobinStructure(
      groupEntries,
      name,
      'Group Stage',
      durationMinutes,
      1,
      matchCounter,
      doubleRoundRobin,
    );
    matchCounter += rrMatches.length;
    for (const m of rrMatches) {
      if (m.roundNumber > maxGroupRound) maxGroupRound = m.roundNumber;
    }
    allMatches.push(...rrMatches);
  }

  // Interleave group stage ordering by roundNumber so Round 1 of all groups plays before Round 2
  allMatches.sort((a, b) => a.roundNumber - b.roundNumber || a.matchNumber - b.matchNumber);
  allMatches.forEach((m, idx) => {
    m.matchNumber = idx + 1;
  });
  matchCounter = allMatches.length + 1;

  // Knockout stage skeleton for qualifying teams
  const qualifiers = Math.max(2, groupCount * advancePerGroup + bestThirdCount);
  const knockoutSkeleton = buildKnockoutStructure(
    [],
    thirdPlaceRule,
    durationMinutes,
    maxGroupRound + 1,
    matchCounter,
    qualifiers,
  );

  allMatches.push(...knockoutSkeleton);
  return { matches: allMatches, groupAssignments };
}

interface BusyInterval {
  venueId: string | null;
  startAt: Date;
  endAt: Date;
  teamIds: string[];
}

/**
 * Deterministic Greedy Constraint Solver over Venue Time Windows.
 * Guarantees:
 * - Zero venue overlap
 * - Zero team overlap + `minRestMinutes` buffer between team matches
 * - Precedence ordering (later rounds start after predecessor matches finish)
 */
function assignVenueTimeSlots(
  matches: PlannedMatch[],
  venueWindows: VenueTimeWindowInput[],
  existingScheduledMatches: ExistingScheduledMatchInput[],
  minRestMinutes: number,
): UnscheduledMatchDiagnostic[] {
  const restMs = Math.max(0, minRestMinutes) * 60_000;
  const unscheduled: UnscheduledMatchDiagnostic[] = [];

  const busy: BusyInterval[] = existingScheduledMatches.map((m) => ({
    venueId: m.venueId,
    startAt: m.startAt,
    endAt: computeScheduledEndAt(m.startAt, m.durationMinutes)!,
    teamIds: m.teamIds,
  }));

  // Build candidate slots sorted chronologically across all venue windows
  const sortedWindows = [...venueWindows].sort((a, b) => a.startAt.getTime() - b.startAt.getTime());

  // Track predecessor completion timestamps per tempKey and max end time per roundNumber
  const predecessorMap = new Map<string, string[]>();
  for (const m of matches) {
    if (m.nextMatchTempKey) {
      const list = predecessorMap.get(m.nextMatchTempKey) ?? [];
      list.push(m.tempKey);
      predecessorMap.set(m.nextMatchTempKey, list);
    }
    if (m.loserNextMatchTempKey) {
      const list = predecessorMap.get(m.loserNextMatchTempKey) ?? [];
      list.push(m.tempKey);
      predecessorMap.set(m.loserNextMatchTempKey, list);
    }
  }

  const endTimeByKey = new Map<string, Date>();
  const maxEndTimeByRound = new Map<number, Date>();

  // Process playable matches in round order
  const ordered = [...matches].sort(
    (a, b) => a.roundNumber - b.roundNumber || a.matchNumber - b.matchNumber,
  );

  for (const match of ordered) {
    if (match.isBye) {
      continue;
    }

    const durationMs = match.durationMinutes * 60_000;
    let earliestAllowedMs = 0;

    // Respect explicit bracket predecessors
    const preds = predecessorMap.get(match.tempKey) ?? [];
    for (const predKey of preds) {
      const predEnd = endTimeByKey.get(predKey);
      if (predEnd) {
        earliestAllowedMs = Math.max(earliestAllowedMs, predEnd.getTime() + restMs);
      }
    }

    // For empty knockout skeleton matches (e.g. group_knockout stage), wait for previous round
    if (preds.length === 0 && match.slots.length === 0 && match.roundNumber > 1) {
      const prevRoundEnd = maxEndTimeByRound.get(match.roundNumber - 1);
      if (prevRoundEnd) {
        earliestAllowedMs = Math.max(earliestAllowedMs, prevRoundEnd.getTime() + restMs);
      }
    }

    const teamIds = match.slots.map((s) => s.teamId);

    // Generate candidate start times across all venue windows and pick the earliest valid one
    let bestCandidate: { venueId: string; startAt: Date; endAt: Date } | null = null;

    for (const win of sortedWindows) {
      const stepStartMs = Math.max(win.startAt.getTime(), earliestAllowedMs);
      // Align step to duration increments starting from window start
      const offsetSteps = Math.max(
        0,
        Math.ceil((stepStartMs - win.startAt.getTime()) / durationMs),
      );
      let cursorMs = win.startAt.getTime() + offsetSteps * durationMs;

      while (cursorMs + durationMs <= win.endAt.getTime()) {
        if (bestCandidate && cursorMs >= bestCandidate.startAt.getTime()) {
          break;
        }

        const candStart = new Date(cursorMs);
        const candEnd = new Date(cursorMs + durationMs);

        if (isSlotConflictFree(win.venueId, candStart, candEnd, teamIds, busy, restMs)) {
          bestCandidate = { venueId: win.venueId, startAt: candStart, endAt: candEnd };
          break;
        }

        cursorMs += durationMs;
      }
    }

    if (!bestCandidate) {
      unscheduled.push({
        tempKey: match.tempKey,
        roundNumber: match.roundNumber,
        matchNumber: match.matchNumber,
        stage: match.stage,
        groupName: match.groupName,
        reason:
          'No conflict-free venue slot satisfies venue availability and team rest constraints',
      });
      continue;
    }

    match.venueId = bestCandidate.venueId;
    match.startAt = bestCandidate.startAt;
    match.scheduledEndAt = bestCandidate.endAt;

    busy.push({
      venueId: bestCandidate.venueId,
      startAt: bestCandidate.startAt,
      endAt: bestCandidate.endAt,
      teamIds,
    });
    endTimeByKey.set(match.tempKey, bestCandidate.endAt);

    const prevRoundMax = maxEndTimeByRound.get(match.roundNumber);
    if (!prevRoundMax || bestCandidate.endAt > prevRoundMax) {
      maxEndTimeByRound.set(match.roundNumber, bestCandidate.endAt);
    }
  }

  return unscheduled;
}

function isSlotConflictFree(
  venueId: string,
  startAt: Date,
  endAt: Date,
  teamIds: string[],
  busy: BusyInterval[],
  restMs: number,
): boolean {
  const teamStartWithRest = new Date(startAt.getTime() - restMs);
  const teamEndWithRest = new Date(endAt.getTime() + restMs);
  const teamSet = new Set(teamIds);

  for (const item of busy) {
    if (item.venueId === venueId && intervalsOverlap(startAt, endAt, item.startAt, item.endAt)) {
      return false;
    }

    if (teamSet.size > 0 && item.teamIds.length > 0) {
      const sharesTeam = item.teamIds.some((id) => teamSet.has(id));
      if (
        sharesTeam &&
        intervalsOverlap(teamStartWithRest, teamEndWithRest, item.startAt, item.endAt)
      ) {
        return false;
      }
    }
  }

  return true;
}
