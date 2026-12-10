export interface VerifiedQrAthleteResult {
  eligible: true;
  alreadyCheckedIn: boolean;
  checkedInAt: string | null;
  matchId: string;
  entryId: string;
  slot: number;
  athlete: {
    id: string;
    teamId: string;
    teamName: string;
    studentCode: string;
    fullName: string;
    isVerified: boolean;
    photoSignedUrl: string | null;
  };
}

export interface MatchCheckinConfirmation {
  rosterId: string;
  matchId: string;
  entryId: string;
  slot: number;
  method: 'qr' | 'manual';
  checkedInAt: string;
  checkedInBy: string;
  athlete: {
    id: string;
    teamId: string;
    teamName: string;
    studentCode: string;
    fullName: string;
    photoSignedUrl: string | null;
  };
}

export interface MatchRosterAthleteStatus {
  athleteId: string;
  studentCode: string;
  fullName: string;
  isVerified: boolean;
  roleInEntry: string | null;
  checkedIn: boolean;
  checkedInAt: string | null;
  checkedInBy: string | null;
}

export interface MatchRosterEntryView {
  entryId: string;
  slot: number;
  teamId: string;
  teamName: string;
  checkedInCount: number;
  eligibleCount: number;
  athletes: MatchRosterAthleteStatus[];
}

export interface MatchRosterView {
  matchId: string;
  eventId: string;
  divisionId: string;
  sportId: string;
  entries: MatchRosterEntryView[];
}
