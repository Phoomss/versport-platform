import Dexie, { type Table } from 'dexie';
import type { BatchScoreOperation } from './api-event-admin';
import type { AssignedScore } from '@/features/versport/scorekeeper/scoring';

export interface OfflineScoreMutation extends BatchScoreOperation {
  id?: number;
  scope: string;
  matchId: string;
  participants: string;
  score: AssignedScore;
  status: 'pending' | 'review';
  createdAt: number;
  expiresAt: number;
}

class VersportOfflineDB extends Dexie {
  scoreQueue!: Table<OfflineScoreMutation, number>;
  constructor() {
    super('versport-offline-db');
    this.version(1).stores({
      scoreQueue: '++id, &clientRequestId, matchId, status, createdAt, expiresAt',
    });
    // Legacy rows lack the verified membership scope and must never be replayed.
    this.version(2).stores({ scoreQueue: '++id, &clientRequestId, scope, expiresAt' });
  }
}
export const offlineDb = new VersportOfflineDB();
const queue = offlineDb.scoreQueue;
export const OFFLINE_QUEUE_TTL_MS = 24 * 60 * 60 * 1000;

export function scoreScope(membershipId: string, slug: string, matchId: string) {
  return JSON.stringify([membershipId, slug, matchId]);
}

export async function readQueue(scope: string) {
  await queue.where('expiresAt').belowOrEqual(Date.now()).delete();
  return queue.where('scope').equals(scope).sortBy('id');
}

export function appendScore(row: Omit<OfflineScoreMutation, 'createdAt' | 'expiresAt' | 'id'>) {
  return offlineDb.transaction('rw', queue, async () => {
    const items = await readQueue(row.scope);
    const last = items.at(-1);
    if (
      items.length >= 50 ||
      (last &&
        (last.action === 'submit' ||
          last.status === 'review' ||
          last.version + 1 !== row.version ||
          last.participants !== row.participants))
    )
      throw new Error('Queue changed');
    const createdAt = Date.now();
    const id = await queue.add({ ...row, createdAt, expiresAt: createdAt + OFFLINE_QUEUE_TTL_MS });
    return [...items, { ...row, createdAt, expiresAt: createdAt + OFFLINE_QUEUE_TTL_MS, id }];
  });
}

// Claim the exact FIFO snapshot atomically across tabs. Interrupted requests require review.
export function claimScores(items: OfflineScoreMutation[]) {
  return offlineDb.transaction('rw', queue, async () => {
    const stored = await readQueue(items[0]!.scope);
    if (
      stored.length !== items.length ||
      stored.some(
        (row, i) => row.status !== 'pending' || row.clientRequestId !== items[i]?.clientRequestId,
      )
    )
      throw new Error('Queue changed');
    await queue.bulkPut(stored.map((row) => ({ ...row, status: 'review' as const })));
  });
}
export function removeScores(items: OfflineScoreMutation[]) {
  return queue.bulkDelete(items.map((row) => row.id!));
}
