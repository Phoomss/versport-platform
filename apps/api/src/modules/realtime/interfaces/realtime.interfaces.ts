import { createHash } from 'node:crypto';
import type { MatchOutcome, MatchStatus, ResultStatus } from '@versport/database';
import type { SocialCardConfigV1 } from '@versport/shared';

export const REALTIME_EVENTS = {
  MATCH_SCORE_UPDATED: 'match:score_updated',
  MATCH_STATUS_CHANGED: 'match:status_changed',
  MATCH_RESULT_VERIFIED: 'match:result_verified',
  MEDAL_UPDATED: 'medal:updated',
  TICKER_UPDATED: 'ticker:updated',
  OBS_TOKEN_ROTATED: 'obs:token_rotated',
} as const;

// Separate from eventRoom so leave:event cannot keep a match subscription past unpublishing.
export const publicAudienceRoom = (eventId: string): string => `public-audience:${eventId}`;
export const eventRoom = (eventId: string): string => `event:${eventId}`;
export const matchRoom = (matchId: string): string => `match:${matchId}`;
export const obsRoom = (obsOverlayToken: string): string =>
  `obs:${createHash('sha256').update(obsOverlayToken).digest('hex')}`;

export interface LiveMatchEntrySlot {
  slot: number;
  entryId: string;
  teamId: string;
  teamName: string;
  shortName: string | null;
  colorHex: string | null;
  logoUrl: string | null;
  scoreNumeric: number | null;
  scoreDisplay: string | null;
  scoreDetail: Record<string, unknown> | null;
  outcome: MatchOutcome | null;
  rankPosition: number | null;
}

export interface LiveMatchStatePayload {
  matchId: string;
  eventId: string;
  eventSlug: string;
  eventName?: string;
  institutionName?: string;
  eventLogoUrl?: string | null;
  eventHeroBannerUrl?: string | null;
  eventThemePrimaryColor?: string | null;
  eventThemeAccentColor?: string | null;
  eventSocialCard?: SocialCardConfigV1 | null;
  divisionId: string;
  divisionName: string;
  sportId: string;
  sportName: string;
  venueId: string | null;
  venueName: string | null;
  roundNumber: number;
  matchNumber: number;
  stage: string | null;
  groupName: string | null;
  startAt: string | null;
  status: MatchStatus;
  resultStatus: ResultStatus;
  /** BR-007: Must display provisional badge whenever resultStatus !== 'official' */
  isProvisional: boolean;
  version: number;
  entries: LiveMatchEntrySlot[];
  serverTime: string;
}

export interface ObsOverlayPayload {
  matchId: string;
  eventId: string;
  eventName: string;
  sportName: string;
  divisionName: string;
  venueName: string | null;
  roundNumber: number;
  matchNumber: number;
  stage: string | null;
  status: MatchStatus;
  resultStatus: ResultStatus;
  /** BR-007: OBS graphic must display PROVISIONAL indicator until officialized */
  isProvisional: boolean;
  version: number;
  startAt: string | null;
  entries: LiveMatchEntrySlot[];
  serverTime: string;
}

export interface MatchRealtimeEventPayload {
  eventId: string;
  matchId: string;
  divisionId: string;
  obsOverlayToken?: string | null;
  status: MatchStatus;
  resultStatus: ResultStatus;
  isProvisional: boolean;
  version: number;
  entries: Array<{
    slot: number;
    entryId: string;
    scoreNumeric: number | null;
    scoreDisplay: string | null;
    scoreDetail: Record<string, unknown> | null;
    outcome: MatchOutcome | null;
    rankPosition: number | null;
  }>;
  emittedAt: string;
}

export interface MedalUpdatedPayload {
  eventId: string;
  divisionId?: string;
  reason: 'placements_recorded' | 'unlock_cascade';
  emittedAt: string;
}

export interface TickerUpdatedPayload {
  eventId: string;
  newsId: string;
  action: 'published' | 'updated' | 'removed';
  title?: string;
  tickerExpiresAt?: string | null;
  emittedAt: string;
}
