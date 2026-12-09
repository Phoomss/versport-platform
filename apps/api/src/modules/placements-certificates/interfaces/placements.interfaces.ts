import type { MedalType } from '@versport/database';
import type { TeamMedalTallyRow } from '../domain/medal-tally.domain';

export interface PlacementItem {
  id: string;
  eventId: string;
  divisionId: string;
  entryId: string;
  teamId?: string;
  teamName?: string;
  teamShortName?: string | null;
  teamColorHex?: string | null;
  rank: number;
  medalType: MedalType;
  points: number;
  createdAt: string;
  updatedAt: string;
}

export interface EventMedalTallyResponse {
  eventId: string;
  cached: boolean;
  calculatedAt: string;
  standings: TeamMedalTallyRow[];
}
