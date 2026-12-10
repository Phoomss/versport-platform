import { MatchOutcome, MatchStatus, ResultStatus, ScoreType } from '@versport/database';
import type { ScoringConfigV1, TieBreakerRulesV1 } from '@versport/shared';

export type TieBreakerCriterion = TieBreakerRulesV1['criteria'][number];

export interface StandingsEntryInput {
  entryId: string;
  teamId: string;
  teamName: string;
  shortName: string | null;
  colorHex: string | null;
  logoUrl: string | null;
  groupName: string | null;
}

export interface StandingsMatchEntryInput {
  entryId: string;
  scoreNumeric: number | null;
  scoreDetail: Record<string, unknown> | null;
  outcome: MatchOutcome | null;
}

export interface StandingsMatchInput {
  id: string;
  groupName: string | null;
  isBye: boolean;
  status: MatchStatus;
  resultStatus: ResultStatus;
  entries: StandingsMatchEntryInput[];
}

export interface StandingsRow {
  rank: number;
  entryId: string;
  teamId: string;
  teamName: string;
  shortName: string | null;
  colorHex: string | null;
  logoUrl: string | null;
  groupName: string | null;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  setsWon: number;
  setsLost: number;
  setRatio: number | null;
  pointsFor: number;
  pointsAgainst: number;
  pointRatio: number | null;
  fairPlayPenalty: number;
  needsManualTieBreak: boolean;
}

export interface StandingsGroupTable {
  groupName: string | null;
  rows: StandingsRow[];
  hasManualTieBreak: boolean;
}

export interface ComputeStandingsInput {
  scoreType: ScoreType;
  scoringConfig?: Partial<ScoringConfigV1> | null;
  tieBreakerRules?: Partial<TieBreakerRulesV1> | null;
  entries: StandingsEntryInput[];
  matches: StandingsMatchInput[];
}

const DEFAULT_CRITERIA: TieBreakerCriterion[] = [
  'points',
  'head_to_head',
  'goal_difference',
  'goals_for',
  'coin_toss',
];

const EPSILON = 1e-9;

/**
 * Pure Round-Robin Standings & Multi-Way Tie-Breaker Engine (FR-08.2, BR-003, RULE-02).
 *
 * - Considers only verified/official finished non-Bye matches
 * - Computes full statistics (W/D/L, points, GF/GA/GD, set_ratio, point_ratio, fair_play)
 * - Resolves ties recursively in exact order of `divisions.tieBreakerRules.criteria`
 * - Flags `needsManualTieBreak: true` whenever two or more entries remain tied through all rules
 */
export function computeDivisionStandings(input: ComputeStandingsInput): StandingsGroupTable[] {
  const winPoints = input.scoringConfig?.win_points ?? 3;
  const drawPoints = input.scoringConfig?.draw_points ?? 1;
  const lossPoints = input.scoringConfig?.loss_points ?? 0;
  const criteria: TieBreakerCriterion[] =
    input.tieBreakerRules?.criteria && input.tieBreakerRules.criteria.length > 0
      ? input.tieBreakerRules.criteria
      : DEFAULT_CRITERIA;

  // Filter matches eligible for standings calculation
  const countableMatches = input.matches.filter(
    (m) =>
      !m.isBye &&
      m.status === MatchStatus.finished &&
      (m.resultStatus === ResultStatus.verified || m.resultStatus === ResultStatus.official) &&
      m.entries.length === 2 &&
      m.entries.every((e) => e.outcome !== null && e.outcome !== MatchOutcome.cancelled),
  );

  // Partition entries by groupName (null for single-table round robin)
  const groupNames = Array.from(new Set(input.entries.map((e) => e.groupName))).sort((a, b) => {
    if (a === null && b === null) return 0;
    if (a === null) return 1;
    if (b === null) return -1;
    return a.localeCompare(b);
  });

  return groupNames.map((groupName) => {
    const groupEntries = input.entries.filter((e) => e.groupName === groupName);
    const groupEntryIds = new Set(groupEntries.map((e) => e.entryId));
    const groupMatches = countableMatches.filter(
      (m) =>
        m.entries.every((e) => groupEntryIds.has(e.entryId)) &&
        (groupName === null || m.groupName === null || m.groupName === groupName),
    );

    const stats = buildStatsMap(
      groupEntries,
      groupMatches,
      input.scoreType,
      winPoints,
      drawPoints,
      lossPoints,
    );

    const rows = rankGroupEntries(
      Array.from(stats.values()),
      groupMatches,
      criteria,
      winPoints,
      drawPoints,
      lossPoints,
    );

    return {
      groupName,
      rows,
      hasManualTieBreak: rows.some((r) => r.needsManualTieBreak),
    };
  });
}

function buildStatsMap(
  entries: StandingsEntryInput[],
  matches: StandingsMatchInput[],
  scoreType: ScoreType,
  winPoints: number,
  drawPoints: number,
  lossPoints: number,
): Map<string, StandingsRow> {
  const map = new Map<string, StandingsRow>();

  for (const entry of entries) {
    map.set(entry.entryId, {
      rank: 1,
      entryId: entry.entryId,
      teamId: entry.teamId,
      teamName: entry.teamName,
      shortName: entry.shortName,
      colorHex: entry.colorHex,
      logoUrl: entry.logoUrl,
      groupName: entry.groupName,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      points: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      setsWon: 0,
      setsLost: 0,
      setRatio: null,
      pointsFor: 0,
      pointsAgainst: 0,
      pointRatio: null,
      fairPlayPenalty: 0,
      needsManualTieBreak: false,
    });
  }

  for (const match of matches) {
    const [a, b] = match.entries;
    if (!a || !b) continue;
    const rowA = map.get(a.entryId);
    const rowB = map.get(b.entryId);
    if (!rowA || !rowB) continue;

    applyMatchSide(rowA, a, b, scoreType, winPoints, drawPoints, lossPoints);
    applyMatchSide(rowB, b, a, scoreType, winPoints, drawPoints, lossPoints);
  }

  for (const row of map.values()) {
    row.goalDifference = row.goalsFor - row.goalsAgainst;
    row.setRatio = computeRatio(row.setsWon, row.setsLost);
    row.pointRatio = computeRatio(row.pointsFor, row.pointsAgainst);
  }

  return map;
}

function applyMatchSide(
  row: StandingsRow,
  self: StandingsMatchEntryInput,
  opp: StandingsMatchEntryInput,
  scoreType: ScoreType,
  winPoints: number,
  drawPoints: number,
  lossPoints: number,
): void {
  row.played += 1;

  if (self.outcome === MatchOutcome.win) {
    row.won += 1;
    row.points += winPoints;
  } else if (self.outcome === MatchOutcome.draw) {
    row.drawn += 1;
    row.points += drawPoints;
  } else {
    row.lost += 1;
    row.points += lossPoints;
  }

  const selfScore = self.scoreNumeric ?? 0;
  const oppScore = opp.scoreNumeric ?? 0;
  row.goalsFor += selfScore;
  row.goalsAgainst += oppScore;

  if (scoreType === ScoreType.sets) {
    row.setsWon += selfScore;
    row.setsLost += oppScore;
    const selfSetPts = extractSubPoints(self.scoreDetail);
    const oppSetPts = extractSubPoints(opp.scoreDetail);
    row.pointsFor += selfSetPts ?? selfScore;
    row.pointsAgainst += oppSetPts ?? oppScore;
  } else {
    row.pointsFor += selfScore;
    row.pointsAgainst += oppScore;
  }

  row.fairPlayPenalty += extractFairPlayPenalty(self.scoreDetail);
}

function extractSubPoints(detail: Record<string, unknown> | null): number | null {
  if (!detail) return null;
  const periods = detail.periods;
  if (Array.isArray(periods) && periods.length > 0) {
    let total = 0;
    let found = false;
    for (const p of periods) {
      if (p && typeof p === 'object' && 'value' in p) {
        const val = Number((p as { value: unknown }).value);
        if (Number.isFinite(val)) {
          total += val;
          found = true;
        }
      }
    }
    if (found) return total;
  }
  return null;
}

function extractFairPlayPenalty(detail: Record<string, unknown> | null): number {
  if (!detail) return 0;
  const meta = detail.metadata as Record<string, unknown> | undefined;
  const penalty = Number(meta?.fair_play_penalty ?? 0);
  return Number.isFinite(penalty) && penalty > 0 ? penalty : 0;
}

function computeRatio(forVal: number, againstVal: number): number | null {
  if (forVal === 0 && againstVal === 0) return null;
  if (againstVal === 0) return Number.POSITIVE_INFINITY;
  return Number((forVal / againstVal).toFixed(4));
}

function rankGroupEntries(
  rows: StandingsRow[],
  groupMatches: StandingsMatchInput[],
  criteria: TieBreakerCriterion[],
  winPoints: number,
  drawPoints: number,
  lossPoints: number,
): StandingsRow[] {
  const orderedGroups = resolveTiedCluster(
    rows,
    groupMatches,
    criteria,
    0,
    winPoints,
    drawPoints,
    lossPoints,
  );

  const result: StandingsRow[] = [];
  let currentRank = 1;

  for (const cluster of orderedGroups) {
    const isUnresolvedTie = cluster.length > 1;
    const sortedCluster = [...cluster].sort((a, b) => a.teamName.localeCompare(b.teamName));
    for (const row of sortedCluster) {
      result.push({
        ...row,
        rank: currentRank,
        needsManualTieBreak: isUnresolvedTie,
      });
    }
    currentRank += cluster.length;
  }

  return result;
}

/**
 * Recursively partitions a tied cluster using criteria[idx], then descends on any remaining ties.
 */
function resolveTiedCluster(
  cluster: StandingsRow[],
  groupMatches: StandingsMatchInput[],
  criteria: TieBreakerCriterion[],
  criterionIdx: number,
  winPoints: number,
  drawPoints: number,
  lossPoints: number,
): StandingsRow[][] {
  if (cluster.length <= 1 || criterionIdx >= criteria.length) {
    return [cluster];
  }

  const criterion = criteria[criterionIdx]!;
  if (criterion === 'coin_toss') {
    // Explicit manual tie-break sentinel: cannot break ties automatically
    return [cluster];
  }

  const metricByEntryId = computeCriterionMetric(
    cluster,
    groupMatches,
    criterion,
    winPoints,
    drawPoints,
    lossPoints,
  );

  // Higher metric ranks first for all criteria (fair_play negated to match descending sort)
  const sorted = [...cluster].sort((a, b) => {
    const valA = metricByEntryId.get(a.entryId) ?? 0;
    const valB = metricByEntryId.get(b.entryId) ?? 0;
    return compareNumbersDesc(valA, valB);
  });

  // Split into sub-clusters of equal metric values
  const subClusters: StandingsRow[][] = [];
  for (const row of sorted) {
    const val = metricByEntryId.get(row.entryId) ?? 0;
    const lastCluster = subClusters[subClusters.length - 1];
    if (!lastCluster) {
      subClusters.push([row]);
    } else {
      const prevVal = metricByEntryId.get(lastCluster[0]!.entryId) ?? 0;
      if (numbersEqual(val, prevVal)) {
        lastCluster.push(row);
      } else {
        subClusters.push([row]);
      }
    }
  }

  // Recurse on each sub-cluster with the next criterion
  const resolved: StandingsRow[][] = [];
  for (const sub of subClusters) {
    if (sub.length === 1) {
      resolved.push(sub);
    } else {
      resolved.push(
        ...resolveTiedCluster(
          sub,
          groupMatches,
          criteria,
          criterionIdx + 1,
          winPoints,
          drawPoints,
          lossPoints,
        ),
      );
    }
  }

  return resolved;
}

function computeCriterionMetric(
  cluster: StandingsRow[],
  groupMatches: StandingsMatchInput[],
  criterion: Exclude<TieBreakerCriterion, 'coin_toss'>,
  winPoints: number,
  drawPoints: number,
  lossPoints: number,
): Map<string, number> {
  const result = new Map<string, number>();

  if (criterion === 'head_to_head') {
    const tiedIds = new Set(cluster.map((r) => r.entryId));
    const h2hMatches = groupMatches.filter((m) => m.entries.every((e) => tiedIds.has(e.entryId)));
    const h2hPoints = new Map<string, number>(cluster.map((r) => [r.entryId, 0]));
    const h2hGd = new Map<string, number>(cluster.map((r) => [r.entryId, 0]));
    const h2hGf = new Map<string, number>(cluster.map((r) => [r.entryId, 0]));

    for (const m of h2hMatches) {
      const [a, b] = m.entries;
      if (!a || !b) continue;
      const ptsA =
        a.outcome === MatchOutcome.win
          ? winPoints
          : a.outcome === MatchOutcome.draw
            ? drawPoints
            : lossPoints;
      const ptsB =
        b.outcome === MatchOutcome.win
          ? winPoints
          : b.outcome === MatchOutcome.draw
            ? drawPoints
            : lossPoints;
      const sA = a.scoreNumeric ?? 0;
      const sB = b.scoreNumeric ?? 0;

      h2hPoints.set(a.entryId, (h2hPoints.get(a.entryId) ?? 0) + ptsA);
      h2hPoints.set(b.entryId, (h2hPoints.get(b.entryId) ?? 0) + ptsB);
      h2hGd.set(a.entryId, (h2hGd.get(a.entryId) ?? 0) + (sA - sB));
      h2hGd.set(b.entryId, (h2hGd.get(b.entryId) ?? 0) + (sB - sA));
      h2hGf.set(a.entryId, (h2hGf.get(a.entryId) ?? 0) + sA);
      h2hGf.set(b.entryId, (h2hGf.get(b.entryId) ?? 0) + sB);
    }

    // Encode H2H composite tuple (points primary, GD secondary, GF tertiary) cleanly
    for (const row of cluster) {
      const pts = h2hPoints.get(row.entryId) ?? 0;
      const gd = h2hGd.get(row.entryId) ?? 0;
      const gf = h2hGf.get(row.entryId) ?? 0;
      result.set(row.entryId, pts * 1_000_000 + gd * 1_000 + gf);
    }
    return result;
  }

  for (const row of cluster) {
    switch (criterion) {
      case 'points':
        result.set(row.entryId, row.points);
        break;
      case 'goal_difference':
        result.set(row.entryId, row.goalDifference);
        break;
      case 'goals_for':
        result.set(row.entryId, row.goalsFor);
        break;
      case 'set_ratio':
        result.set(row.entryId, row.setRatio ?? -1);
        break;
      case 'point_ratio':
        result.set(row.entryId, row.pointRatio ?? -1);
        break;
      case 'fair_play':
        // Lower fair-play penalty ranks higher -> negate
        result.set(row.entryId, -row.fairPlayPenalty);
        break;
    }
  }

  return result;
}

function compareNumbersDesc(a: number, b: number): number {
  if (a === b) return 0;
  if (a === Number.POSITIVE_INFINITY) return -1;
  if (b === Number.POSITIVE_INFINITY) return 1;
  if (Math.abs(a - b) <= EPSILON) return 0;
  return b - a;
}

function numbersEqual(a: number, b: number): boolean {
  if (a === b) return true;
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) <= EPSILON;
}
