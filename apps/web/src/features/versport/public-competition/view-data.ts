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
  Partial<Pick<Match, 'score'>> & { unsupportedParticipants?: boolean };

export type CompetitionData = Pick<
  EventData,
  'event' | 'bracket' | 'medals' | 'medalsByDivision'
> & {
  sports: Pick<EventData['sports'][number], 'id' | 'name'>[];
  divisions: (Pick<EventData['divisions'][number], 'id' | 'name' | 'sportId'> & {
    format: EventData['divisions'][number]['format'] | 'ranking' | 'esports';
  })[];
  teams: Pick<EventData['teams'][number], 'id' | 'name'>[];
  venues: Pick<EventData['venues'][number], 'id' | 'name'>[];
  matches: CompetitionMatch[];
  published?: boolean;
};
