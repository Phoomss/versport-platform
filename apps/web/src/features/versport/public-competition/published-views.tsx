'use client';

import { uuidSchema } from '@versport/shared';
import { Info, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';
import { ShadcnAlert } from '@/components/ui/alert';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { BracketSlot } from '../contracts';
import type { PublishedEvent } from '../public-event-profile';
import { readSports, readTeams, readVenues } from '../public-supporting/content-api';
import { ContentResult, usePublicContent } from '../public-supporting/content-query';
import { eventPath, type ScreenRoute } from '../routes';
import { dateLabel, timeLabel } from '../ui';
import { Bracket } from './bracket';
import { Heading, PublicMatchCard } from './controls';
import { MatchDetail } from './match-detail';
import { CompetitionList } from './match-list';
import { MedalTable } from './medals';
import { StandingsTable } from './standings-table';
import {
  readBracket,
  readMatches,
  readMedals,
  readPlacements,
  readStandings,
  type PublishedMatch,
} from './published-api';
import type { CompetitionData, CompetitionMatch } from './view-data';

function StatusNotice({ children }: { children: ReactNode }) {
  return (
    <ShadcnAlert variant="neutral" role="status">
      <Info className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </ShadcnAlert>
  );
}

function EmptyNotice({ children }: { children: ReactNode }) {
  return (
    <Card
      role="status"
      className="flex flex-col items-center justify-center border-dashed border-border bg-card/80 px-4 py-8 text-center text-sm text-muted-foreground shadow-none"
    >
      {children}
    </Card>
  );
}

function useCompetitionContent<T>(
  key: readonly string[],
  load: (signal: AbortSignal) => Promise<T>,
) {
  return usePublicContent(key, load, true);
}

function useDirectory(event: PublishedEvent) {
  return useCompetitionContent([event.slug, event.id, 'competition-directory'], async (signal) => {
    const [sports, teams, venues] = await Promise.all([
      readSports(event, signal),
      readTeams(event, signal),
      readVenues(event, signal),
    ]);
    return {
      event,
      teams,
      venues,
      sports: sports.map(({ id, name }) => ({ id, name })),
      divisions: sports.flatMap(({ id, divisions }) =>
        divisions.map((division) => ({ ...division, sportId: id })),
      ),
      matches: [],
      bracket: [],
      medals: [],
      published: true,
    } satisfies CompetitionData;
  });
}

function projectMatch(row: PublishedMatch, data: CompetitionData): CompetitionMatch {
  const paired =
    row.entries.length <= 2 &&
    new Set(row.entries.map(({ slot }) => slot)).size === row.entries.length &&
    row.entries.every(({ slot }) => slot === 1 || slot === 2);
  const home = paired ? row.entries.find(({ slot }) => slot === 1) : undefined;
  const away = paired ? row.entries.find(({ slot }) => slot === 2) : undefined;
  const score = (item: typeof home) => item?.scoreDisplay?.trim() || item?.scoreNumeric;
  const left = score(home);
  const right = score(away);
  const team = (id?: string) => data.teams.find((item) => item.id === id)?.id ?? '';
  return {
    id: row.id,
    divisionId: row.divisionId,
    homeId: team(home?.teamId),
    awayId: team(away?.teamId),
    venueId: row.venueId ?? '',
    round: [`รอบ ${row.roundNumber}`, row.groupName].filter(Boolean).join(' · '),
    matchNumber: row.matchNumber,
    isBye: row.isBye,
    unsupportedParticipants: !paired,
    startsAt: row.startAt,
    updatedAt: row.updatedAt,
    matchStatus: row.status,
    resultStatus: row.resultStatus,
    scoreDisplay: left == null && right == null ? null : `${left ?? '–'} : ${right ?? '–'}`,
  };
}

function checkedMatches(rows: PublishedMatch[], data: CompetitionData) {
  const divisions = new Map(data.divisions.map((division) => [division.id, division.sportId]));
  return rows
    .filter((row) => {
      const sport = divisions.get(row.divisionId);
      return sport && (!row.sportId || row.sportId === sport);
    })
    .map((row) => projectMatch(row, data));
}

function MatchViews({
  event,
  route,
  data,
}: {
  event: PublishedEvent;
  route: ScreenRoute;
  data: CompetitionData;
}) {
  const query = useCompetitionContent([event.slug, event.id, 'competition-matches'], (signal) =>
    readMatches(event, signal),
  );
  return (
    <ContentResult query={query} missing={<StatusNotice>ไม่พบข้อมูลการแข่งขันสาธารณะ</StatusNotice>}>
      {(rows) => {
        const view = { ...data, matches: checkedMatches(rows, data) };
        return route.section === 'matches' ? (
          <MatchDetail route={route} data={view} />
        ) : (
          <CompetitionList route={route} data={view} />
        );
      }}
    </ContentResult>
  );
}

function Freshness({ calculatedAt, cached }: { calculatedAt: string; cached: boolean }) {
  return (
    <p className="text-xs text-muted-foreground">
      คำนวณเมื่อ{' '}
      <time dateTime={calculatedAt}>
        {dateLabel(calculatedAt, 'long')} · {timeLabel(calculatedAt)} น.
      </time>
      {cached && ' · จากข้อมูลที่จัดเก็บไว้'}
    </p>
  );
}

function Refresh({ children, refresh }: { children: ReactNode; refresh: () => void }) {
  return (
    <section className="grid min-w-0 content-start gap-4">
      {children}
      <div className="flex flex-wrap gap-2">
        <ShadcnButton
          type="button"
          variant="outline"
          onClick={refresh}
          className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
        >
          <RefreshCw className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
          <span>โหลดข้อมูลล่าสุด</span>
        </ShadcnButton>
      </div>
    </section>
  );
}

function Standings({ event, divisionId }: { event: PublishedEvent; divisionId: string }) {
  const query = useCompetitionContent([event.slug, event.id, 'standings', divisionId], (signal) =>
    readStandings(event, divisionId, signal),
  );
  return (
    <ContentResult query={query} missing={<StatusNotice>ไม่พบตารางคะแนนของรุ่นนี้</StatusNotice>}>
      {(table) => (
        <Refresh refresh={() => void query.refetch()}>
          <h2 className="text-base font-bold text-foreground">ตารางคะแนน</h2>
          <Freshness {...table} />
          {!table.groups.some((group) => group.rows.length) && (
            <EmptyNotice>ยังไม่มีข้อมูลตารางคะแนน</EmptyNotice>
          )}
          {table.groups
            .filter((group) => group.rows.length)
            .map((group) => (
              <StandingsTable
                key={group.groupName ?? ''}
                caption={group.groupName ?? 'ทุกทีม'}
                teamLabel={event.teamLabel}
                rows={group.rows}
              />
            ))}
        </Refresh>
      )}
    </ContentResult>
  );
}

const medalLabel = { gold: 'ทอง', silver: 'เงิน', bronze: 'ทองแดง', none: '–' };

function Placements({ event, divisionId }: { event: PublishedEvent; divisionId: string }) {
  const query = useCompetitionContent([event.slug, event.id, 'placements', divisionId], (signal) =>
    readPlacements(event, divisionId, signal),
  );
  return (
    <section className="grid min-w-0 content-start gap-4">
      <h2 className="text-base font-bold text-foreground">อันดับของรุ่นการแข่งขัน</h2>
      <ContentResult query={query} missing={<StatusNotice>ไม่พบรุ่นการแข่งขัน</StatusNotice>}>
        {(rows) =>
          rows.length ? (
            <Card className="overflow-hidden border-border bg-card">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[300px] border-collapse text-sm">
                  <caption className="border-b border-border px-4 py-3 text-left text-base font-semibold text-foreground">
                    อันดับที่เผยแพร่
                  </caption>
                  <thead>
                    <tr className="border-b border-border bg-background/70 text-xs font-semibold text-muted-foreground">
                      <th scope="col" className="w-16 px-3 py-3 text-center">
                        อันดับ
                      </th>
                      <th scope="col" className="px-3 py-3 text-left">
                        {event.teamLabel}
                      </th>
                      <th scope="col" className="w-24 px-3 py-3 text-center">
                        เหรียญ
                      </th>
                      <th scope="col" className="w-20 px-3 py-3 text-center">
                        คะแนน
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {rows.map((row) => (
                      <tr key={row.id} className="transition-colors hover:bg-accent/40">
                        <td className="px-3 py-3 text-center font-numeric font-bold tabular-nums text-foreground">
                          {row.rank}
                        </td>
                        <th
                          scope="row"
                          className="px-3 py-3 text-left text-sm font-semibold text-foreground [overflow-wrap:anywhere]"
                        >
                          {row.teamName ?? 'ไม่ระบุทีม'}
                        </th>
                        <td className="px-3 py-3 text-center font-medium text-muted-foreground">
                          {medalLabel[row.medalType]}
                        </td>
                        <td className="px-3 py-3 text-center font-numeric font-bold tabular-nums text-accent-foreground">
                          {row.points}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ) : (
            <EmptyNotice>ยังไม่มีอันดับที่เผยแพร่</EmptyNotice>
          )
        }
      </ContentResult>
    </section>
  );
}

function BracketDetail({
  event,
  route,
  data,
  divisionId,
}: {
  event: PublishedEvent;
  route: ScreenRoute;
  data: CompetitionData;
  divisionId: string;
}) {
  const query = useCompetitionContent([event.slug, event.id, 'bracket', divisionId], (signal) =>
    readBracket(event, divisionId, signal),
  );
  return (
    <ContentResult query={query} missing={<StatusNotice>ไม่พบสายแข่งขันของรุ่นนี้</StatusNotice>}>
      {(rows) => {
        const matches = checkedMatches(rows, data);
        const byId = new Map(rows.map((row) => [row.id, row]));
        const available = new Set(matches.map((row) => row.id));
        const team = (id: string) =>
          data.teams.find((item) => item.id === id)?.name ?? 'รอคู่แข่งขัน';
        const bracket = matches.flatMap((match): BracketSlot[] => {
          const row = byId.get(match.id);
          if (!row) return [];
          const roundNumber = row.roundNumber;
          function link(id: string | null, slot: number | null) {
            const target = id && available.has(id) ? byId.get(id) : undefined;
            return target && target.roundNumber > roundNumber && (slot === 1 || slot === 2)
              ? target.id
              : undefined;
          }
          return [
            {
              matchId: match.id,
              label: match.round,
              home: team(match.homeId),
              away: team(match.awayId),
              bye: row.isBye,
              nextMatchId: link(row.nextMatchId, row.nextSlot) ?? '',
              loserNextMatchId: link(row.loserNextMatchId, row.loserNextSlot),
            },
          ];
        });
        return (
          <div className="grid min-w-0 content-start gap-4">
            <Bracket route={route} data={{ ...data, matches, bracket }} />
            <div className="flex flex-wrap gap-2">
              <ShadcnButton
                type="button"
                variant="outline"
                onClick={() => void query.refetch()}
                className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
              >
                <RefreshCw className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                <span>โหลดสายแข่งขันล่าสุด</span>
              </ShadcnButton>
            </div>
          </div>
        );
      }}
    </ContentResult>
  );
}

function BracketViews({
  event,
  data,
  route,
}: {
  event: PublishedEvent;
  data: CompetitionData;
  route: ScreenRoute;
}) {
  const division = data.divisions.find((item) => item.id === route.resourceId);
  if (!route.resourceId)
    return (
      <section className="grid min-w-0 content-start gap-4">
        <Heading title={route.title} />
        {data.divisions.length ? (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {data.divisions.map((item) => (
              <ShadcnButton
                key={item.id}
                asChild
                variant="outline"
                className="justify-start rounded-2xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
              >
                <Link href={eventPath(event.slug, `/bracket/${item.id}`)}>{item.name}</Link>
              </ShadcnButton>
            ))}
          </div>
        ) : (
          <EmptyNotice>ยังไม่มีรุ่นการแข่งขัน</EmptyNotice>
        )}
      </section>
    );
  if (!division) return <StatusNotice>ไม่พบรุ่นการแข่งขัน</StatusNotice>;
  return (
    <div className="grid min-w-0 content-start gap-5">
      {division.format === 'knockout' || division.format === 'group_knockout' ? (
        <BracketDetail
          key={division.id}
          event={event}
          route={route}
          data={data}
          divisionId={division.id}
        />
      ) : (
        <Heading title={division.name} />
      )}
      {['round_robin', 'group_knockout'].includes(division.format) && (
        <Standings event={event} divisionId={division.id} />
      )}
      {['ranking', 'esports'].includes(division.format) && (
        <StatusNotice>ยังไม่รองรับผังสายของรูปแบบนี้</StatusNotice>
      )}
      <Placements event={event} divisionId={division.id} />
      <div className="flex flex-wrap gap-2">
        <ShadcnButton
          asChild
          variant="outline"
          className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
        >
          <Link href={eventPath(event.slug, '/bracket')}>เลือกรุ่นการแข่งขัน</Link>
        </ShadcnButton>
      </div>
    </div>
  );
}

function PublishedMedals({
  event,
  route,
  data,
}: {
  event: PublishedEvent;
  route: ScreenRoute;
  data: CompetitionData;
}) {
  const query = useCompetitionContent([event.slug, event.id, 'medals'], (signal) =>
    readMedals(event, signal),
  );
  const params = useSearchParams();
  const team = params.get('team');
  return (
    <ContentResult query={query} missing={<StatusNotice>ไม่พบตารางเหรียญสาธารณะ</StatusNotice>}>
      {(result) => (
        <Refresh refresh={() => void query.refetch()}>
          <Heading title={route.title}>อันดับตามทอง → เงิน → ทองแดง → คะแนน</Heading>
          <Freshness {...result} />
          {result.standings.some((row) => !team || row.teamId === team) ? (
            <MedalTable
              rows={result.standings
                .filter((row) => !team || row.teamId === team)
                .map(({ teamName, ...row }) => ({ ...row, team: teamName }))}
              label={event.teamLabel}
              showPoints
            />
          ) : (
            <EmptyNotice>ยังไม่มีตารางเหรียญสำหรับรายการที่เลือก</EmptyNotice>
          )}
          <div className="flex flex-wrap gap-2">
            {team && (
              <ShadcnButton
                asChild
                variant="outline"
                className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
              >
                <Link href={eventPath(event.slug, '/medals')}>ดูทุกทีม</Link>
              </ShadcnButton>
            )}
            {data.divisions.length > 0 && (
              <ShadcnButton
                asChild
                variant="outline"
                className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
              >
                <Link href={eventPath(event.slug, '/bracket')}>ดูอันดับแยกตามรุ่น</Link>
              </ShadcnButton>
            )}
            <ShadcnButton
              asChild
              variant="outline"
              className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
            >
              <Link href={eventPath(event.slug, '/results')}>กลับผลการแข่งขัน</Link>
            </ShadcnButton>
          </div>
        </Refresh>
      )}
    </ContentResult>
  );
}

export function PublishedCompetition({
  event,
  route,
}: {
  event: PublishedEvent;
  route: ScreenRoute;
}) {
  const query = useDirectory(event);
  return (
    <ContentResult query={query} missing={<StatusNotice>ไม่พบข้อมูลการแข่งขันสาธารณะ</StatusNotice>}>
      {(data) => {
        if (route.section === 'bracket')
          return <BracketViews event={event} route={route} data={data} />;
        if (route.section === 'medals')
          return <PublishedMedals event={event} route={route} data={data} />;
        if (route.section === 'matches' && !uuidSchema.safeParse(route.resourceId).success)
          return <MatchDetail route={route} data={data} />;
        return <MatchViews event={event} route={route} data={data} />;
      }}
    </ContentResult>
  );
}

export type MatchPreviewScope = readonly ['sportId' | 'teamId' | 'venueId', string];

export function PublishedMatchPreview({
  event,
  filter,
}: {
  event: PublishedEvent;
  filter?: MatchPreviewScope;
}) {
  const directory = useDirectory(event);
  const query = useCompetitionContent(
    [event.slug, event.id, 'competition-matches', ...(filter ?? [])],
    (signal) => readMatches(event, signal, filter ? { [filter[0]]: filter[1] } : {}),
  );
  return (
    <section className="grid min-w-0 content-start gap-4">
      <h2 className="text-base font-bold text-foreground">
        {filter ? 'รายการแข่งขัน' : 'กำลังแข่งขันและรายการถัดไป'}
      </h2>
      <ContentResult query={directory}>
        {(data) => (
          <ContentResult query={query}>
            {(rows) => {
              const matches = checkedMatches(rows, data)
                .filter(
                  (row) => filter || row.matchStatus === 'live' || row.matchStatus === 'scheduled',
                )
                .sort((a, b) => Number(b.matchStatus === 'live') - Number(a.matchStatus === 'live'))
                .slice(0, 3);
              return matches.length ? (
                <div className="grid min-w-0 grid-cols-1 gap-3">
                  {matches.map((match) => (
                    <PublicMatchCard
                      key={match.id}
                      match={match}
                      data={data}
                      href={eventPath(event.slug, `/matches/${match.id}`)}
                    />
                  ))}
                </div>
              ) : (
                <EmptyNotice>
                  {filter ? 'ยังไม่มีรายการแข่งขัน' : 'ยังไม่มีรายการแข่งขันถัดไป'}
                </EmptyNotice>
              );
            }}
          </ContentResult>
        )}
      </ContentResult>
    </section>
  );
}
