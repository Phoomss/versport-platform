import type { EventStatus } from '@versport/database';

/**
 * Aggregated Cross-Institution Platform Overview Report (FR-16.1, PERM-PLT-01, ROLE-05).
 * Strictly contains aggregated metrics only — ZERO PII.
 */
export interface PlatformEventReportRow {
  eventId: string;
  slug: string;
  name: string;
  institutionName: string;
  status: EventStatus;
  startDate: string | null;
  endDate: string | null;
  teamsCount: number;
  athletesCount: number;
  matchesCount: number;
  officialMatchesCount: number;
  progressPercent: number;
}

export interface PlatformOverviewReport {
  generatedAt: string;
  filters: {
    year: number | null;
    status: EventStatus | null;
  };
  totals: {
    totalEvents: number;
    totalInstitutions: number;
    byStatus: {
      draft: number;
      pending: number;
      active: number;
      suspended: number;
      archived: number;
    };
    totalTeams: number;
    totalAthletes: number;
    totalMatches: number;
    officialMatches: number;
    completionRatePercent: number;
  };
  events: PlatformEventReportRow[];
}
