import type { EventStatus } from '@versport/database';

export const RESERVED_EVENT_SLUGS: ReadonlySet<string> = new Set([
  'admin',
  'api',
  'auth',
  'health',
  'metrics',
  'obs',
  'verify',
  'public',
  'login',
  'logout',
  'register',
  'activate',
  'reset-password',
  'static',
  'assets',
  'e',
  'system',
  'docs',
]);

/**
 * Approved Event Lifecycle State Machine (FR-13.4, BR-001, DEC-BIZ-010, DEC-DB-003).
 * Uses `archived` instead of hard delete; archived events are permanently read-only.
 */
export const ALLOWED_EVENT_STATUS_TRANSITIONS: Record<EventStatus, readonly EventStatus[]> = {
  draft: ['active', 'archived'],
  active: ['archived'],
  archived: [],
};

export const EVENT_AUDIT_ACTIONS = {
  EVENT_CREATED: 'EVENT_CREATED',
  EVENT_CLONED: 'EVENT_CLONED',
  EVENT_STATUS_CHANGED: 'EVENT_STATUS_CHANGED',
  EVENT_SETTINGS_UPDATED: 'EVENT_SETTINGS_UPDATED',
  EVENT_ASSET_UPLOADED: 'EVENT_ASSET_UPLOADED',
} as const;

export const EVENT_ASSET_TYPES = ['logo', 'hero_banner', 'favicon'] as const;
export type EventAssetType = (typeof EVENT_ASSET_TYPES)[number];
