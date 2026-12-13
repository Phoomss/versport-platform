/**
 * BullMQ Queue Names shared between `apps/api` (producer) and `apps/worker` (consumer).
 * Uses a single Redis 7+ instance per CR-001 & DEC-TECH-004.
 * Note: BullMQ v5 forbids `:` in queue names (uses `:` internally for Redis key prefixes).
 */
export const QUEUE_NAMES = {
  NOTIFICATIONS: 'versport-notifications',
  CERTIFICATES: 'versport-certificates',
  MEDIA: 'versport-media',
  EXPORTS: 'versport-exports',
  EMAILS: 'versport-emails',
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];
