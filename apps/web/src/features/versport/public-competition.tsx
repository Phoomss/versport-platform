'use client';

import type { EventData } from './contracts';
import type { ScreenRoute } from './routes';
import { Bracket } from './public-competition/bracket';
import { MatchDetail } from './public-competition/match-detail';
import { CompetitionList } from './public-competition/match-list';
import { Medals } from './public-competition/medals';

export function isCompetitionScreen(section: string) {
  return ['schedule', 'matches', 'results', 'bracket', 'medals'].includes(section);
}

export function PublicCompetition(props: { route: ScreenRoute; data: EventData; real?: boolean }) {
  switch (props.route.section) {
    case 'schedule':
    case 'results':
      return <CompetitionList {...props} />;
    case 'matches':
      return <MatchDetail {...props} />;
    case 'bracket':
      return <Bracket {...props} />;
    case 'medals':
      return <Medals {...props} />;
    default:
      return null;
  }
}
