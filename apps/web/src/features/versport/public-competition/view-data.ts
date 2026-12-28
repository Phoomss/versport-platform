import type { EventData, Match } from '../contracts';

export type CompetitionMatch = Pick<
  Match,
  | 'id'
  | 'divisionId'
  | 'homeId'
  | 'awayId'
  | 'venueId'
  | 'round'
  | 'matchNumber'
  | 'startsAt'
  | 'updatedAt'
  | 'matchStatus'
  | 'resultStatus'
  | 'scoreDisplay'
  | 'isBye'
> &
  Partial<Pick<Match, 'score' | 'scoreSummary' | 'rankedEntries'>> & {
    unsupportedParticipants?: boolean;
  };

export type CompetitionData = Pick<
  EventData,
  'event' | 'bracket' | 'medals' | 'medalsByDivision' | 'opponentNames' | 'standingsByDivision'
> & {
  sports: Pick<EventData['sports'][number], 'id' | 'name'>[];
  divisions: (Pick<EventData['divisions'][number], 'id' | 'name' | 'sportId'> & {
    scoreType?: EventData['divisions'][number]['scoreType'];
    format: EventData['divisions'][number]['format'] | 'ranking' | 'esports';
  })[];
  teams: (Pick<EventData['teams'][number], 'id' | 'name'> & { logoUrl?: string | null })[];
  venues: Pick<EventData['venues'][number], 'id' | 'name'>[];
  matches: CompetitionMatch[];
  published?: boolean;
};
