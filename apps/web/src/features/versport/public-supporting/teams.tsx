import type { EventData, SetupRecords } from '../contracts';
import { Heading } from '../public-competition/controls';
import { eventPath } from '../routes';
import { Action, Empty, MatchCard } from '../ui';
import { MissingDetail, PublicImage, publicImageSource, SupportingRecord } from './components';

export function TeamLogo({ team, detail }: { team: SetupRecords['teams']; detail?: boolean }) {
  return (
    <PublicImage
      key={team.logoUrl}
      src={publicImageSource(team.logoUrl)}
      className="vs-supporting-logo"
      fallback={
        <span
          className={`vs-supporting-icon ${detail ? 'vs-team-detail-icon' : 'vs-team-icon'}`}
          aria-hidden="true"
        />
      }
    />
  );
}

export function Teams({ data, resourceId }: { data: EventData; resourceId?: string }) {
  const { slug, teamLabel } = data.event;
  const base = eventPath(slug, '/teams');
  const title = teamLabel === 'ทีม' ? 'ทีม' : `ทีม / ${teamLabel}`;
  const teamMatches = (id: string) =>
    data.matches.filter((match) => match.homeId === id || match.awayId === id);
  function sportsFor(id: string) {
    const divisions = new Set([
      ...data.entries.filter((entry) => entry.teamId === id).map((entry) => entry.divisionId),
      ...teamMatches(id).map((match) => match.divisionId),
    ]);
    const sports = new Set(
      data.divisions
        .filter((division) => divisions.has(division.id))
        .map((division) => division.sportId),
    );
    return data.sports.filter((sport) => sports.has(sport.id));
  }
  if (!resourceId) {
    return (
      <>
        <Heading title={title}>ทีมที่เข้าร่วมงานกีฬา</Heading>
        {data.teams.length ? (
          data.teams.map((team) => (
            <SupportingRecord
              key={team.id}
              href={`${base}/${encodeURIComponent(team.id)}`}
              title={team.name}
              icon={<TeamLogo team={team} />}
            >
              <p>
                {team.abbreviation} · {sportsFor(team.id).length} ชนิดกีฬา
              </p>
            </SupportingRecord>
          ))
        ) : (
          <Empty>ยังไม่มีข้อมูลทีมที่เผยแพร่</Empty>
        )}
      </>
    );
  }
  const team = data.teams.find((item) => item.id === resourceId);
  if (!team) {
    return (
      <>
        <Heading title={title} />
        <MissingDetail message="ไม่พบทีม" back={base} label="กลับรายการทีม" />
      </>
    );
  }
  const matches = teamMatches(team.id);
  const scheduled = matches
    .filter((match) => match.matchStatus === 'scheduled' && match.startsAt)
    .sort((a, b) => (a.startsAt ?? '').localeCompare(b.startsAt ?? ''));
  const next = matches.find((match) => match.matchStatus === 'live') ?? scheduled[0] ?? matches[0];
  const sports = sportsFor(team.id);
  const query = new URLSearchParams({ team: team.id });
  return (
    <>
      <Heading title={team.name}>
        {team.abbreviation} · ข้อมูล{teamLabel}สาธารณะ
      </Heading>
      <section className="vs-card vs-supporting-panel">
        <h2 className="vs-supporting-identity vs-team-title">
          <TeamLogo team={team} detail /> {team.abbreviation || team.name}
        </h2>
        {/^#[\da-f]{6}$/i.test(team.color) && (
          <p className="vs-team-color">
            <span style={{ backgroundColor: team.color }} aria-hidden="true" /> สีประจำ{teamLabel}{' '}
            {team.color}
          </p>
        )}
        <p>
          {sports.length ? sports.map((sport) => sport.name).join(' · ') : 'ยังไม่มีรายการกีฬาที่เข้าร่วม'}
        </p>
        {team.description && <p className="vs-muted">{team.description}</p>}
      </section>
      {next ? (
        <section className="vs-supporting">
          <h2>
            {next.matchStatus === 'live'
              ? 'กำลังแข่งขัน'
              : next.matchStatus === 'scheduled'
                ? 'การแข่งขันถัดไป'
                : 'การแข่งขันของทีม'}
          </h2>
          <MatchCard
            featured
            match={next}
            data={data}
            href={eventPath(slug, `/matches/${encodeURIComponent(next.id)}?${query}`)}
          />
        </section>
      ) : (
        <Empty>ยังไม่มีการแข่งขันของทีม</Empty>
      )}
      <Action href={eventPath(slug, `/schedule?${query}`)}>เปิดตารางการแข่งขัน</Action>
      <Action href={eventPath(slug, `/medals?${query}`)}>ดูตารางเหรียญรางวัล</Action>
      <Action href={base}>กลับรายการทีม</Action>
    </>
  );
}
