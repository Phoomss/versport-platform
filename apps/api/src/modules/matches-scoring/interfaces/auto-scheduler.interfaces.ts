import type { DivisionFormat, MatchStatus, ResultStatus } from '@versport/database';
import type { StandingsGroupTable } from '../domain/standings.domain';

export interface SerializedPlannedMatch {
  tempKey: string;
  matchId?: string;
  roundNumber: number;
  matchNumber: number;
  stage: string;
  groupName: string | null;
  isBye: boolean;
  status: MatchStatus;
  resultStatus: ResultStatus;
  nextMatchTempKey: string | null;
  nextSlot: number | null;
  loserNextMatchTempKey: string | null;
  loserNextSlot: number | null;
  venueId: string | null;
  startAt: string | null;
  scheduledEndAt: string | null;
  durationMinutes: number;
  slots: Array<{
    slot: number;
    entryId: string;
    teamId: string;
    teamName: string;
  }>;
}

export interface AutoSchedulePreviewResponse {
  divisionId: string;
  format: DivisionFormat;
  totalMatches: number;
  playableMatches: number;
  byeMatches: number;
  groupAssignments: Array<{ entryId: string; groupName: string }>;
  matches: SerializedPlannedMatch[];
}

export interface AutoScheduleCommitResponse extends AutoSchedulePreviewResponse {
  committed: true;
  createdMatchIds: string[];
}

export interface DivisionStandingsResponse {
  eventId: string;
  divisionId: string;
  divisionName: string;
  format: DivisionFormat;
  cached: boolean;
  calculatedAt: string;
  groups: StandingsGroupTable[];
}
