'use client';

import { uuidSchema } from '@versport/shared';
import { useSearchParams } from 'next/navigation';
import type { ReactNode } from 'react';
import type { BracketSlot } from '../contracts';
import { Button } from '../primitives';
import type { PublishedEvent } from '../public-event-profile';
import { readSports, readTeams, readVenues } from '../public-supporting/content-api';
import { ContentResult, usePublicContent } from '../public-supporting/content-query';
import { eventPath, type ScreenRoute } from '../routes';
import { Action, dateLabel, Empty, MatchCard, Notice, timeLabel } from '../ui';
import { Bracket } from './bracket';
import { Heading } from './controls';
import { MatchDetail } from './match-detail';
import { CompetitionList } from './match-list';
import { MedalTable } from './medals';
import {
  readBracket,
  readMatches,
  readMedals,
  readPlacements,
  readStandings,
  type PublishedMatch,
} from './published-api';
import type { CompetitionData, CompetitionMatch } from './view-data';
import '../public-competition.css';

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
    <ContentResult query={query} missing={<Notice>ไม่พบข้อมูลการแข่งขันสาธารณะ</Notice>}>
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
    <p className="vs-muted">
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
    <section className="vs-competition">
      {children}
      <Button onClick={refresh}>โหลดข้อมูลล่าสุด</Button>
    </section>
  );
}

function Standings({ event, divisionId }: { event: PublishedEvent; divisionId: string }) {
  const query = useCompetitionContent([event.slug, event.id, 'standings', divisionId], (signal) =>
    readStandings(event, divisionId, signal),
  );
  return (
    <ContentResult query={query} missing={<Notice>ไม่พบตารางคะแนนของรุ่นนี้</Notice>}>
      {(table) => (
        <Refresh refresh={() => void query.refetch()}>
          <h2>ตารางคะแนน</h2>
          <Freshness {...table} />
          {!table.groups.some((group) => group.rows.length) && <Empty>ยังไม่มีข้อมูลตารางคะแนน</Empty>}
          {table.groups
            .filter((group) => group.rows.length)
            .map((group) => (
              <div key={group.groupName ?? ''} className="vs-card vs-competition-table">
                <table className="vs-medal-table">
                  <caption>{group.groupName ?? 'ทุกทีม'}</caption>
                  <thead>
                    <tr>
                      {['อันดับ', event.teamLabel, 'แข่ง', 'ชนะ', 'เสมอ', 'แพ้', 'คะแนน'].map(
                        (field) => (
                          <th key={field} scope="col">
                            {field}
                          </th>
                        ),
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {group.rows.map((row, index) => (
                      <tr key={index}>
                        <td>{row.rank}</td>
                        <th scope="row">
                          {row.teamName}
                          {row.needsManualTieBreak && ' · รอตัดสินอันดับ'}
                        </th>
                        <td>{row.played}</td>
                        <td>{row.won}</td>
                        <td>{row.drawn}</td>
                        <td>{row.lost}</td>
                        <td>{row.points}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
    <section className="vs-competition">
      <h2>อันดับของรุ่นการแข่งขัน</h2>
      <ContentResult query={query} missing={<Notice>ไม่พบรุ่นการแข่งขัน</Notice>}>
        {(rows) =>
          rows.length ? (
            <div className="vs-card vs-competition-table">
              <table className="vs-medal-table">
                <caption>อันดับที่เผยแพร่</caption>
                <thead>
                  <tr>
                    {['อันดับ', event.teamLabel, 'เหรียญ', 'คะแนน'].map((field) => (
                      <th scope="col" key={field}>
                        {field}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td>{row.rank}</td>
                      <th scope="row">{row.teamName ?? 'ไม่ระบุทีม'}</th>
                      <td>{medalLabel[row.medalType]}</td>
                      <td>{row.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty>ยังไม่มีอันดับที่เผยแพร่</Empty>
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
    <ContentResult query={query} missing={<Notice>ไม่พบสายแข่งขันของรุ่นนี้</Notice>}>
      {(rows) => {
        const matches = checkedMatches(rows, data);
        const byId = new Map(rows.map((row) => [row.id, row]));
        const available = new Set(matches.map((row) => row.id));
        const team = (id: string) => data.teams.find((item) => item.id === id)?.name ?? 'รอคู่แข่งขัน';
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
          <>
            <Bracket route={route} data={{ ...data, matches, bracket }} />
            <Button onClick={() => void query.refetch()}>โหลดสายแข่งขันล่าสุด</Button>
          </>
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
      <section className="vs-competition">
        <Heading title={route.title} />
        {data.divisions.length ? (
          data.divisions.map((item) => (
            <Action key={item.id} href={eventPath(event.slug, `/bracket/${item.id}`)}>
              {item.name}
            </Action>
          ))
        ) : (
          <Empty>ยังไม่มีรุ่นการแข่งขัน</Empty>
        )}
      </section>
    );
  if (!division) return <Notice>ไม่พบรุ่นการแข่งขัน</Notice>;
  return (
    <>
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
      {['ranking', 'esports'].includes(division.format) && <Notice>ยังไม่รองรับผังสายของรูปแบบนี้</Notice>}
      <Placements event={event} divisionId={division.id} />
      <Action href={eventPath(event.slug, '/bracket')}>เลือกรุ่นการแข่งขัน</Action>
    </>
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
    <ContentResult query={query} missing={<Notice>ไม่พบตารางเหรียญสาธารณะ</Notice>}>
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
            <Empty>ยังไม่มีตารางเหรียญสำหรับรายการที่เลือก</Empty>
          )}
          {team && <Action href={eventPath(event.slug, '/medals')}>ดูทุกทีม</Action>}
          {data.divisions.length > 0 && (
            <Action href={eventPath(event.slug, '/bracket')}>ดูอันดับแยกตามรุ่น</Action>
          )}
          <Action href={eventPath(event.slug, '/results')}>กลับผลการแข่งขัน</Action>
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
    <ContentResult query={query} missing={<Notice>ไม่พบข้อมูลการแข่งขันสาธารณะ</Notice>}>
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

export function PublishedMatchPreview({ event, filter }: { event: PublishedEvent; filter?: MatchPreviewScope }) {
  const directory = useDirectory(event);
  const query = useCompetitionContent([event.slug, event.id, 'competition-matches', ...(filter ?? [])], (signal) =>
    readMatches(event, signal, filter ? { [filter[0]]: filter[1] } : {}),
  );
  return (
    <section className="vs-competition">
      <h2>{filter ? 'รายการแข่งขัน' : 'กำลังแข่งขันและรายการถัดไป'}</h2>
      <ContentResult query={directory}>
        {(data) => (
          <ContentResult query={query}>
            {(rows) => {
              const matches = checkedMatches(rows, data)
                .filter((row) => filter || row.matchStatus === 'live' || row.matchStatus === 'scheduled')
                .sort((a, b) => Number(b.matchStatus === 'live') - Number(a.matchStatus === 'live'))
                .slice(0, 3);
              return matches.length ? (
                matches.map((match) => (
                  <MatchCard
                    key={match.id}
                    match={match}
                    data={data}
                    published
                    href={eventPath(event.slug, `/matches/${match.id}`)}
                  />
                ))
              ) : (
                <Empty>{filter ? 'ยังไม่มีรายการแข่งขัน' : 'ยังไม่มีรายการแข่งขันถัดไป'}</Empty>
              );
            }}
          </ContentResult>
        )}
      </ContentResult>
    </section>
  );
}
