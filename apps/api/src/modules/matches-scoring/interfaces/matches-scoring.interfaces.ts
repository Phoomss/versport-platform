import type { MatchOutcome, MatchStatus, ResultStatus } from '@versport/database';

export interface MatchEntryView {
  id: string;
  entryId: string;
  slot: number;
  teamId?: string;
  teamName?: string;
  teamShortName?: string | null;
  teamColorHex?: string | null;
  scoreNumeric: number | null;
  scoreDisplay: string | null;
  scoreDetail: unknown;
  outcome: MatchOutcome | null;
  rankPosition: number | null;
  version: number;
}

export interface MatchItem {
  id: string;
  eventId: string;
  divisionId: string;
  sportId?: string;
  venueId: string | null;
  roundNumber: number;
  matchNumber: number;
  stage: string | null;
  groupName: string | null;
  startAt: string | null;
  durationMinutes: number;
  scheduledEndAt: string | null;
  status: MatchStatus;
  isBye: boolean;
  nextMatchId: string | null;
  nextSlot: number | null;
  loserNextMatchId: string | null;
  loserNextSlot: number | null;
  resultStatus: ResultStatus;
  isProvisional: boolean;
  obsOverlayToken?: string;
  reportedBy: string | null;
  verifiedBy: string | null;
  verifiedAt: string | null;
  officializedAt: string | null;
  isUnlocked: boolean;
  unlockedBy: string | null;
  unlockedAt: string | null;
  version: number;
  entries: MatchEntryView[];
  createdAt: string;
  updatedAt: string;
}

export interface UnlockImpactPreview {
  matchId: string;
  downstreamMatches: Array<{
    id: string;
    roundNumber: number;
    matchNumber: number;
    status: MatchStatus;
    resultStatus: ResultStatus;
  }>;
  affectedPlacementIds: string[];
  affectedActiveCertificateIds: string[];
  impactHash: string;
}

export interface UnlockCascadeResult {
  match: MatchItem;
  cascadeSummary: {
    resetDownstreamMatches: number;
    removedPlacements: number;
    revokedCertificates: number;
  };
}

export interface ScoreBatchOperationOutcome {
  clientRequestId: string;
  action: 'update_score' | 'submit';
  status: 'applied' | 'conflict' | 'failed' | 'skipped';
  httpStatus?: number;
  errorCode?: string;
  message?: string;
  matchVersion?: number;
}

export interface ScoreBatchSyncResult {
  matchId: string;
  totalOperations: number;
  appliedCount: number;
  conflictCount: number;
  failedCount: number;
  skippedCount: number;
  results: ScoreBatchOperationOutcome[];
  latestMatch: MatchItem | null;
}
