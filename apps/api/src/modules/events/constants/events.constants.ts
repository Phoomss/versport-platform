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
 * - `draft` -> `pending` (awaiting approval), `active` (direct activation), or `archived`
 * - `pending` -> `active` (approved), `draft` (returned for edits), or `archived`
 * - `active` -> `suspended` (temporarily frozen) or `archived` (completed)
 * - `suspended` -> `active` (resumed) or `archived` (permanently closed)
 * - `archived` -> terminal read-only state (never hard-deleted)
 */
export const ALLOWED_EVENT_STATUS_TRANSITIONS: Record<EventStatus, readonly EventStatus[]> = {
  draft: ['pending', 'active', 'archived'],
  pending: ['active', 'draft', 'archived'],
  active: ['suspended', 'archived'],
  suspended: ['active', 'archived'],
  archived: [],
};

export const EVENT_AUDIT_ACTIONS = {
  EVENT_CREATED: 'EVENT_CREATED',
  EVENT_CLONED: 'EVENT_CLONED',
  EVENT_STATUS_CHANGED: 'EVENT_STATUS_CHANGED',
  EVENT_SETTINGS_UPDATED: 'EVENT_SETTINGS_UPDATED',
  EVENT_ASSET_UPLOADED: 'EVENT_ASSET_UPLOADED',
} as const;

export const EVENT_ASSET_TYPES = [
  'logo',
  'hero_banner',
  'favicon',
  'social_card_logo',
  'social_card_bg',
] as const;
export type EventAssetType = (typeof EVENT_ASSET_TYPES)[number];
