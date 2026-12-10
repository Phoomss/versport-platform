import type { NotificationChannel } from '@versport/database';

export interface SubscriptionItem {
  id: string;
  eventId: string;
  teamId: string | null;
  channel: NotificationChannel;
  notificationTypes: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OutboxEnqueueParams {
  eventId: string;
  eventType: 'match_reminder_15m' | 'match_postponed' | 'result_official' | 'dispute_resolved';
  matchId?: string | null;
  teamIds: string[];
  dedupScopeKey: string;
}
