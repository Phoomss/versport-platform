import { CalendarDays, ChevronRight, MapPin, Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { StatusDotBadge } from './control-ui';
import type { TeamWorkspaceData } from './contracts';
import { TeamCrest } from './team-crest';
import { dateLabel, matchStatusLabels, resultStatusLabels, timeLabel } from './ui';

type TeamMatch = TeamWorkspaceData['matches'][number];

const matchStatusTones = {
  scheduled: 'neutral',
  live: 'live',
  postponed: 'warning',
  finished: 'finished',
  cancelled: 'danger',
} as const;

const resultStatusTones = {
  pending: 'neutral',
  live_provisional: 'provisional',
  submitted: 'submitted',
  verified: 'verified',
  official: 'verified',
  disputed: 'warning',
} as const;

export function matchTeamIdentity(
  data: TeamWorkspaceData,
  id: string,
): TeamWorkspaceData['opponents'][string] {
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
    <Card
      asChild
      className={cn(
        'border-border bg-card shadow-[0_1px_2px_rgba(17,23,16,0.03)] transition-all',
        onOpen && 'hover:border-foreground/20 hover:shadow-sm',
        featured && 'border-accent-foreground/25 bg-gradient-to-br from-card via-card to-accent/60',
      )}
    >
      <article
        className={cn('grid min-w-0', emphasis ? 'gap-5 p-4 sm:p-6' : 'gap-4 p-4 sm:p-5')}
      >
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 [overflow-wrap:anywhere]">
            {detail ? (
              <h2 className="text-lg font-bold text-foreground">{title}</h2>
            ) : (
              <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            )}
            {match.round && <p className="mt-0.5 text-xs text-muted-foreground">{match.round}</p>}
          </div>
          <StatusDotBadge status={matchStatusTones[match.matchStatus]}>
            {matchStatusLabels[match.matchStatus]}
          </StatusDotBadge>
        </div>

        {match.rankedEntries?.length ? (
          <ul className="divide-y divide-border rounded-xl border border-border bg-background/60 px-3">
            {match.rankedEntries.map(
              ({ entryId, teamId, teamName, rankPosition, scoreNumeric }) => {
                const identity = teamId ? matchTeamIdentity(data, teamId) : undefined;
                const isOwnTeam = Boolean(teamId && team?.id === teamId);
                return (
                  <li
                    key={entryId}
                    className={cn(
                      'flex flex-wrap items-center gap-2.5 py-2.5 text-sm',
                      isOwnTeam && 'font-semibold text-foreground',
                    )}
                  >
                    <TeamCrest
                      name={identity?.name ?? teamName ?? 'รอคู่แข่งขัน'}
                      logoUrl={identity?.logoUrl}
                      size="sm"
                      highlighted={isOwnTeam}
                    />
                    <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                      {identity?.name ?? teamName}
                    </span>
                    {scoreNumeric !== null && (
                      <strong className="font-[family-name:var(--vs-font-numeric)] tabular-nums">
                        {scoreNumeric}
                      </strong>
                    )}
                    {rankPosition !== null && <Badge variant="outline">อันดับ {rankPosition}</Badge>}
                  </li>
                );
              },
            )}
          </ul>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-xl border border-border/70 bg-background/60 px-3 py-4 text-center sm:gap-4 sm:px-5">
            {[match.homeId, match.awayId].map((id, slot) => {
              const { name, logoUrl } = matchTeamIdentity(data, id);
              const isOwnTeam = team?.id === id;
              return (
                <div
                  key={slot}
                  className={cn(
                    'grid min-w-0 justify-items-center gap-2 row-start-1',
                    slot === 0 ? 'col-start-1' : 'col-start-3',
                  )}
                >
                  <TeamCrest
                    name={name}
                    logoUrl={logoUrl}
                    size={emphasis ? 'lg' : 'md'}
                    highlighted={isOwnTeam}
                  />
                  <p
                    className={cn(
                      'min-w-0 max-w-full [overflow-wrap:anywhere]',
                      emphasis ? 'text-sm sm:text-base' : 'text-sm',
                      isOwnTeam ? 'font-bold text-foreground' : 'font-semibold text-foreground/85',
                    )}
                  >
                    {name}
                  </p>
                </div>
              );
            })}
            <div
              className={cn(
                'col-start-2 row-start-1 max-w-[32vw] rounded-xl border px-3 py-2 text-foreground sm:max-w-[14rem] sm:px-4',
                emphasis
                  ? 'border-border bg-card shadow-xs'
                  : 'border-border/60 bg-muted/60',
              )}
            >
              <strong
                className={cn(
                  'block font-[family-name:var(--vs-font-numeric)] leading-none tabular-nums [overflow-wrap:anywhere]',
                  emphasis ? 'text-2xl font-bold sm:text-4xl' : 'text-xl font-bold',
                )}
                lang="en"
              >
                {match.scoreDisplay ??
                  (match.matchStatus === 'finished' || match.matchStatus === 'cancelled'
                    ? '–'
                    : 'VS')}
              </strong>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <CalendarDays size={14} className="shrink-0 text-accent-foreground" aria-hidden="true" />
            <span>
              {dateLabel(match.startsAt)}
              {match.startsAt && ` · ${timeLabel(match.startsAt)}`}
            </span>
          </span>
          {venue && (
            <span className="inline-flex min-w-0 items-center gap-1.5 [overflow-wrap:anywhere]">
              <MapPin size={14} className="shrink-0 text-accent-foreground" aria-hidden="true" />
              <span className="min-w-0">{venue.name}</span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <StatusDotBadge status={resultStatusTones[match.resultStatus]}>
            <Trophy size={12} aria-hidden="true" />
            สถานะผล {resultStatusLabels[match.resultStatus]}
          </StatusDotBadge>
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
