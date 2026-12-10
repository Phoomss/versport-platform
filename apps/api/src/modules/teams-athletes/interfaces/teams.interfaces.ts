import type { PaginatedResult } from '@versport/shared';

export interface TeamItem {
  id: string;
  eventId: string;
  name: string;
  shortName: string | null;
  colorHex: string | null;
  logoUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export type PaginatedTeams = PaginatedResult<TeamItem>;
