import type { PaginatedResult } from '@versport/shared';

export interface VenueItem {
  id: string;
  eventId: string;
  name: string;
  locationNote: string | null;
  mapLat: number | null;
  mapLng: number | null;
  mapImageUrl: string | null;
  googleMapsUrl: string | null;
  qrCodeToken: string;
  createdAt: string;
  updatedAt: string;
}

export interface PublicVenueMatchSummary {
  id: string;
  divisionId: string;
  roundNumber: number;
  matchNumber: number;
  stage: string | null;
  startAt: string | null;
  durationMinutes: number;
  status: string;
  resultStatus: string;
}

export interface PublicVenueQrLanding {
  event: {
    id: string;
    slug: string;
    name: string;
    institutionName: string;
    teamLabel: string;
    themeConfig: unknown;
  };
  venue: Omit<VenueItem, 'createdAt' | 'updatedAt'>;
  upcomingMatches: PublicVenueMatchSummary[];
}

export type PaginatedVenues = PaginatedResult<VenueItem>;
