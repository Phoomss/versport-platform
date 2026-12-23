import type { DivisionFormat, ScoreType, SportCategory, ThirdPlaceRule } from '@versport/database';
import type { CompetitionTrack, PaginatedResult } from '@versport/shared';

export interface DivisionItem {
  id: string;
  eventId: string;
  sportId: string;
  name: string;
  format: DivisionFormat;
  thirdPlaceRule: ThirdPlaceRule;
  scoreType: ScoreType;
  tieBreakerRules: unknown;
  scoringConfig: unknown;
  qualificationConfig: unknown;
  createdAt: string;
  updatedAt: string;
}

export interface SportItem {
  id: string;
  eventId: string;
  name: string;
  slug: string;
  sportCategory: SportCategory;
  competitionTrack: CompetitionTrack;
  iconUrl: string | null;
  coverImage: string | null;
  description: string | null;
  rulesContent: string | null;
  rulebookUrl: string | null;
  defaultVenueId: string | null;
  contactInfo: string | null;
  minAthletesPerTeam: number | null;
  maxAthletesPerTeam: number | null;
  defaultMatchDurationMin: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  divisions?: DivisionItem[];
}

export type PaginatedSports = PaginatedResult<SportItem>;
