import { CalendarDays, ChevronRight, MapPin, Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { TeamWorkspaceData } from './contracts';
import { TeamCrest } from './team-crest';
import { dateLabel, matchStatusLabels, resultStatusLabels, timeLabel } from './ui';
import styles from './team-workspace.module.css';

type TeamMatch = TeamWorkspaceData['matches'][number];
const matchVariants = {
  scheduled: 'neutral',
  live: 'live',
  postponed: 'warning',
  finished: 'finished',
  cancelled: 'danger',
} as const;
const resultVariants = {
  pending: 'neutral',
  live_provisional: 'provisional',
  submitted: 'submitted',
  verified: 'verified',
  official: 'verified',
  disputed: 'warning',
} as const;

export function matchTeamIdentity(data: TeamWorkspaceData, id: string): TeamWorkspaceData['opponents'][string] {
  return data.teams.find((team) => team.id === id) ?? data.opponents[id] ?? { name: 'รอคู่แข่งขัน' };
}

export function teamMatchLabel(match: TeamMatch) {
  return match.matchNumber === undefined ? match.id : `แมตช์ ${match.matchNumber}`;
}

export function TeamMatchCard({
  data,
  match,
  featured = false,
  detail = false,
  onOpen,
}: {
  data: TeamWorkspaceData;
  match: TeamMatch;
  featured?: boolean;
  detail?: boolean;
  onOpen?: () => void;
}) {
  const team = data.teams[0];
  const division = data.divisions.find(({ id }) => id === match.divisionId);
  const sport = data.sports.find(({ id }) => id === division?.sportId);
  const venue = data.venues.find(({ id }) => id === match.venueId);
  const emphasis = featured || detail;
  const matchLabel = teamMatchLabel(match);
  const title = [matchLabel, sport?.name, division?.name].filter(Boolean).join(' · ');

  return (
    <Card className={styles.surface} asChild>
      <article
        className={`grid min-w-0 p-4 ${onOpen ? styles.matchAction : ''} ${emphasis
          ? `${styles.feature} ${styles.pitch} relative isolate gap-5 overflow-hidden sm:p-6`
          : 'gap-4 sm:p-5'}`}
      >
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 [overflow-wrap:anywhere]">
            {detail ? <h2 className="text-lg font-bold">{title}</h2> : <h3 className="text-sm">{title}</h3>}
            {match.round && (
              <p className="text-xs text-muted-foreground">
                {match.round}
              </p>
            )}
          </div>
          <Badge variant={matchVariants[match.matchStatus]}>{matchStatusLabels[match.matchStatus]}</Badge>
        </div>
        {match.rankedEntries?.length ? (
          <ul className="divide-y divide-border">
            {match.rankedEntries.map(({ entryId, teamId, teamName, rankPosition, scoreNumeric }) => {
              const identity = teamId ? matchTeamIdentity(data, teamId) : undefined;
              return (
                <li key={entryId} className="flex flex-wrap items-center gap-2 py-2 text-sm">
                  <TeamCrest name={identity?.name ?? teamName ?? 'รอคู่แข่งขัน'} logoUrl={identity?.logoUrl} size="sm" />
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{identity?.name ?? teamName}</span>
                  {scoreNumeric !== null && <strong className="tabular-nums">{scoreNumeric}</strong>}
                  {rankPosition !== null && <Badge variant="outline">อันดับ {rankPosition}</Badge>}
                </li>
              );
            })}
          </ul>
        ) : <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 text-center sm:gap-4">
          {[match.homeId, match.awayId].map((id, slot) => {
            const { name, logoUrl } = matchTeamIdentity(data, id);
            return (
              <div
                key={slot}
                className={`grid min-w-0 justify-items-center gap-2 ${slot === 0 ? 'col-start-1' : 'col-start-3'} row-start-1`}
              >
                <TeamCrest
                  name={name}
                  logoUrl={logoUrl}
                  size={emphasis ? 'lg' : 'md'}
                  highlighted={emphasis && team?.id === id}
                />
                <p className={`min-w-0 max-w-full font-semibold [overflow-wrap:anywhere] ${emphasis ? 'text-sm sm:text-base' : 'text-sm'}`}>
                  {name}
                </p>
              </div>
            );
          })}
          <div className={`col-start-2 row-start-1 max-w-[32vw] rounded-xl bg-muted px-2 py-2 text-foreground sm:max-w-[14rem] sm:px-4 ${emphasis ? styles.scoreHighlight : ''}`}>
            <strong
              className={`block font-[family-name:var(--vs-font-numeric)] leading-none tabular-nums [overflow-wrap:anywhere] ${emphasis ? 'text-2xl sm:text-4xl' : 'text-xl'}`}
              lang="en"
            >
              {match.scoreDisplay ?? (match.matchStatus === 'finished' || match.matchStatus === 'cancelled' ? '–' : 'VS')}
            </strong>
          </div>
        </div>}
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <CalendarDays size={14} className="shrink-0" aria-hidden="true" />
            <span>{dateLabel(match.startsAt)}{match.startsAt && ` · ${timeLabel(match.startsAt)}`}</span>
          </span>
          {venue && (
            <span className="inline-flex min-w-0 items-center gap-1.5 [overflow-wrap:anywhere]">
              <MapPin size={14} className="shrink-0" aria-hidden="true" />
              <span className="min-w-0">{venue.name}</span>
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <Badge variant={resultVariants[match.resultStatus]}>
            <Trophy size={13} aria-hidden="true" /> สถานะผล {resultStatusLabels[match.resultStatus]}
          </Badge>
          {onOpen && (
            <ShadcnButton variant={featured ? 'default' : 'outline'} size="sm" onClick={onOpen}>
              ดูรายละเอียด {matchLabel} <ChevronRight size={15} aria-hidden="true" />
            </ShadcnButton>
          )}
        </div>
      </article>
    </Card>
  );
}
