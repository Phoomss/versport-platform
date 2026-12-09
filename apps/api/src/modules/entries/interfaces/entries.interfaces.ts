import type { EntryStatus } from '@versport/database';

export interface EntryTeamSummary {
  id: string;
  name: string;
  shortName: string | null;
  colorHex: string | null;
  logoUrl: string | null;
}

export interface EntryItem {
  id: string;
  eventId: string;
  divisionId: string;
  teamId: string;
  athleteId: string | null;
  groupName: string | null;
  seedNumber: number | null;
  status: EntryStatus;
  createdAt: string;
  updatedAt: string;
  team?: EntryTeamSummary;
}
