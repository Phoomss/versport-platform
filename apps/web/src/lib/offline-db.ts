import Dexie, { type Table } from 'dexie';

export type OfflineQueueStatus = 'pending' | 'syncing' | 'conflict' | 'auth_required' | 'failed';

export interface OfflineScoreMutation {
  id?: number;
  clientRequestId: string;
  eventSlug: string;
  matchId: string;
  expectedVersion: number;
  endpoint: string;
  payload: Record<string, unknown>;
  status: OfflineQueueStatus;
  retryCount: number;
  createdAt: number;
  expiresAt: number; // TTL 24 hours per DEC-TECH-003
  lastError?: string;
}

/**
 * Dexie.js IndexedDB Offline FIFO Queue (FR-06.3, DEC-TECH-003, SRS-ERR-11)
 * - Persists scorekeeper mutations across network drops and browser restarts.
 * - TTL: 24 hours, Max Retries: 5 (Exponential Backoff).
 * - Preserves queue on 401 Unauthorized until user completes Re-Login.
 */
class VersportOfflineDB extends Dexie {
  scoreQueue!: Table<OfflineScoreMutation, number>;

  constructor() {
    super('versport-offline-db');
    this.version(1).stores({
      scoreQueue: '++id, &clientRequestId, matchId, status, createdAt, expiresAt',
    });
  }
}

export const offlineDb = new VersportOfflineDB();
export const OFFLINE_QUEUE_TTL_MS = 24 * 60 * 60 * 1000;
export const OFFLINE_QUEUE_MAX_RETRIES = 5;
