'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { CompetitionData } from './view-data';
import { eventPath, type ScreenRoute } from '../routes';
import { Action, dateLabel, MatchCard, Notice, resultStatusLabels, Share, timeLabel } from '../ui';
import { Heading, withFilters } from './controls';

export function MatchDetail({ route, data }: { route: ScreenRoute; data: CompetitionData }) {
  const params = useSearchParams();
  const match = data.matches.find((item) => item.id === route.resourceId);
  const path = (tail: string) => eventPath(data.event.slug, tail);
  const backToResults = params.get('from') === 'results';
  const back = withFilters(path(backToResults ? '/results' : '/schedule'), params);
  if (!match)
    return (
      <section className="vs-competition">
        <Heading title={route.title} />
        <Notice kind="error">ไม่พบการแข่งขัน</Notice>
        <Action href={back}>กลับรายการการแข่งขัน</Action>
      </section>
    );
  const division = data.divisions.find((item) => item.id === match.divisionId);
  const sport = data.sports.find((item) => item.id === division?.sportId);
  const venue = data.venues.find((item) => item.id === match.venueId);
  const bracket = data.bracket.some((row) => row.matchId === match.id) ||
    (data.published && division && ['knockout', 'round_robin', 'group_knockout'].includes(division.format));
  return (
    <section className="vs-competition">
      <Heading title={route.title}>
        {[sport?.name, match.round, match.id].filter(Boolean).join(' · ')}
      </Heading>
      <MatchCard match={match} data={data} featured scoreOnly published={data.published} />
      {match.unsupportedParticipants && <Notice>ยังไม่รองรับการแสดงผู้เข้าร่วมในรูปแบบนี้</Notice>}
      <section className="vs-card vs-match-information">
        <h2>ข้อมูลการแข่งขัน</h2>
        <p>
          {match.startsAt
            ? `วันที่ ${dateLabel(match.startsAt, 'long')} · ${timeLabel(match.startsAt)} น.`
            : 'ยังไม่ยืนยันวันและเวลาแข่งขัน'}
        </p>
        {venue ? (
          <Link className="vs-venue-link" href={path(`/venues/${venue.id}`)}>
            <span className="sr-only">ข้อมูลสนาม · </span>
            {venue.name}
            {division && ` · ${division.name}`} · {match.round}
          </Link>
        ) : (
          <p>{[division?.name, match.round].filter(Boolean).join(' · ')}</p>
        )}
        <p className="vs-result-status">สถานะผล: {resultStatusLabels[match.resultStatus]}</p>
        {match.updatedAt && (
          <p className="vs-muted">อัปเดตล่าสุด {timeLabel(match.updatedAt)} น. · ข้อมูล ณ เวลาที่ดึง</p>
        )}
      </section>
      <Share path={path(`/matches/${match.id}`)} label="แชร์การแข่งขัน / QR" primary />
      <Action href={back}>{backToResults ? 'กลับผลการแข่งขัน' : 'กลับตารางการแข่งขัน'}</Action>
      {bracket && <Action href={path(`/bracket/${match.divisionId}`)}>ดูสายการแข่งขัน</Action>}
    </section>
  );
}
