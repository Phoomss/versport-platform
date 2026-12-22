import type { EventStatus } from '@versport/database';
import type { PaginatedResult } from '@versport/shared';

export interface UploadedFilePayload {
  buffer: Buffer;
  originalname: string;
  mimetype: string;
  size: number;
}

export interface EventSummaryItem {
  id: string;
  slug: string;
  institutionName: string;
  name: string;
  description: string | null;
  teamLabel: string;
  logoUrl: string | null;
  heroBannerUrl: string | null;
  faviconUrl: string | null;
  themeConfig: unknown;
  status: EventStatus;
  isPublic: boolean;
  startDate: string | null;
  endDate: string | null;
  timezone: string;
  registrationOpenAt: string | null;
  registrationCloseAt: string | null;
  approvedBy: string | null;
  approvedAt: string | null;
  clonedFromEventId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformEventDetail extends EventSummaryItem {
  counts: {
    venues: number;
    sports: number;
    divisions: number;
    teams: number;
    matches: number;
  };
}

export interface PublicEventProfile {
  id: string;
  slug: string;
  institutionName: string;
  name: string;
  description: string | null;
  teamLabel: string;
  logoUrl: string | null;
  heroBannerUrl: string | null;
  faviconUrl: string | null;
  themeConfig: unknown;
  status: EventStatus;
  startDate: string | null;
  endDate: string | null;
  timezone: string;
  registrationOpenAt: string | null;
  registrationCloseAt: string | null;
}

export interface CloneEventResult {
  event: EventSummaryItem;
  clonedSummary: {
    sourceEventId: string;
    venuesCopied: number;
    sportsCopied: number;
    divisionsCopied: number;
    themeCopied: boolean;
  };
}

export type PaginatedEvents = PaginatedResult<EventSummaryItem>;

export interface PublicEventDirectoryCounts {
  all: number;
  active: number;
  archived: number;
}

export interface PaginatedPublicEvents extends PaginatedResult<PublicEventProfile> {
  counts: PublicEventDirectoryCounts;
}
