import type { EntryAthleteStatus, EntryStatus } from '@versport/database';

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
  athleteName?: string;
  groupName: string | null;
  seedNumber: number | null;
  status: EntryStatus;
  createdAt: string;
  updatedAt: string;
  team?: EntryTeamSummary;
}

export interface EntryAthleteItem {
  id: string;
  eventId: string;
  entryId: string;
  athleteId: string;
  roleInEntry: string | null;
  status: EntryAthleteStatus;
  createdAt: string;
  athlete: {
    id: string;
    teamId: string;
    studentCode: string;
    fullName: string;
    isVerified: boolean;
  };
}

export interface EntryRosterSummary {
  entryId: string;
  teamId: string;
  divisionId: string;
  minAthletesPerTeam: number | null;
  maxAthletesPerTeam: number | null;
  activeCount: number;
  athletes: EntryAthleteItem[];
}
