import { MatchStatus, ResultStatus } from '@versport/database';
import { createHash } from 'node:crypto';

export interface BracketNodeEdge {
  id: string;
  nextMatchId: string | null;
  loserNextMatchId: string | null;
}

/**
 * Detects whether introducing edges `(sourceId -> nextMatchId)` and/or `(sourceId -> loserNextMatchId)`
 * creates a cycle in the division bracket DAG (FR-14.2, DBA-29).
 */
export function hasBracketCycle(
  existingNodes: BracketNodeEdge[],
  candidate: BracketNodeEdge,
): boolean {
  const adjacency = new Map<string, string[]>();

  const addEdges = (node: BracketNodeEdge) => {
    const targets: string[] = [];
    if (node.nextMatchId) targets.push(node.nextMatchId);
    if (node.loserNextMatchId) targets.push(node.loserNextMatchId);
    adjacency.set(node.id, targets);
  };

  for (const node of existingNodes) {
    addEdges(node);
  }
  addEdges(candidate);

  // Self-loop immediate check
  if (candidate.nextMatchId === candidate.id || candidate.loserNextMatchId === candidate.id) {
    return true;
  }

  // Standard 3-color DFS cycle detection across the graph
  const color = new Map<string, 0 | 1 | 2>();
  const visit = (nodeId: string): boolean => {
    color.set(nodeId, 1);
    const neighbors = adjacency.get(nodeId) ?? [];
    for (const next of neighbors) {
      const nextColor = color.get(next) ?? 0;
      if (nextColor === 1) return true;
      if (nextColor === 0 && visit(next)) return true;
    }
    color.set(nodeId, 2);
    return false;
  };

  for (const nodeId of adjacency.keys()) {
    if ((color.get(nodeId) ?? 0) === 0) {
      if (visit(nodeId)) return true;
    }
  }

  return false;
}

/**
 * BFS traversal collecting all downstream match IDs reachable from `rootMatchId`
 * via `nextMatchId` or `loserNextMatchId` (DEC-BIZ-009 Option A — Impact Preview & Cascade Reset).
 */
export function collectDownstreamMatchIds(
  rootMatchId: string,
  divisionNodes: BracketNodeEdge[],
): string[] {
  const byId = new Map<string, BracketNodeEdge>();
  for (const node of divisionNodes) {
    byId.set(node.id, node);
  }

  const visited = new Set<string>();
  const queue: string[] = [];

  const root = byId.get(rootMatchId);
  if (!root) return [];

  const enqueue = (id: string | null) => {
    if (id && id !== rootMatchId && !visited.has(id)) {
      visited.add(id);
      queue.push(id);
    }
  };

  enqueue(root.nextMatchId);
  enqueue(root.loserNextMatchId);

  const ordered: string[] = [];
  while (queue.length > 0) {
    const currentId = queue.shift()!;
    ordered.push(currentId);
    const node = byId.get(currentId);
    if (node) {
      enqueue(node.nextMatchId);
      enqueue(node.loserNextMatchId);
    }
  }

  return ordered;
}

/**
 * Deterministic Double-Confirmation Impact Hash (DEC-BIZ-009 Option A).
 * Guarantees Event Admin confirms the exact downstream scope computed during Impact Preview.
 */
export function computeCascadeImpactHash(params: {
  rootMatchId: string;
  downstreamMatchIds: string[];
  affectedPlacementIds: string[];
  affectedCertificateIds: string[];
}): string {
  const canonical = JSON.stringify({
    rootMatchId: params.rootMatchId,
    downstreamMatchIds: [...params.downstreamMatchIds].sort(),
    affectedPlacementIds: [...params.affectedPlacementIds].sort(),
    affectedCertificateIds: [...params.affectedCertificateIds].sort(),
  });
  return createHash('sha256').update(canonical).digest('hex').slice(0, 16);
}

/**
 * Bracket Lock Rule for Scorekeepers (RULE-03, FR-08.1):
 * Scorekeeper cannot modify a match once it is verified/official/disputed/cancelled,
 * or once its downstream match (`nextMatch` / `loserNextMatch`) is `live` or `finished`.
 */
export function isMatchLockedForScorekeeper(params: {
  status: MatchStatus;
  resultStatus: ResultStatus;
  nextMatchStatus?: MatchStatus | null;
  loserNextMatchStatus?: MatchStatus | null;
}): boolean {
  if (params.status === MatchStatus.cancelled) {
    return true;
  }

  if (
    params.resultStatus === ResultStatus.verified ||
    params.resultStatus === ResultStatus.official ||
    params.resultStatus === ResultStatus.disputed
  ) {
    return true;
  }

  if (
    params.nextMatchStatus === MatchStatus.live ||
    params.nextMatchStatus === MatchStatus.finished ||
    params.loserNextMatchStatus === MatchStatus.live ||
    params.loserNextMatchStatus === MatchStatus.finished
  ) {
    return true;
  }

  return false;
}
