'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { presets, type EventData } from './contracts';
import { PublicLayout } from './layouts';
import { isCompetitionScreen, PublicCompetition } from './public-competition';
import './public-competition.css';
import { PublicSupporting } from './public-supporting';
import './public-supporting/screens.css';
import { eventPath, type ScreenRoute } from './routes';
import { Action, dateLabel, Empty, Hero, MatchCard, Share } from './ui';

export function PublicHome({ data }: { data: EventData }) {
  const { event } = data;
  const featured =
    data.matches.find((match) => match.matchStatus === 'live') ??
    data.matches.find((match) => match.matchStatus === 'scheduled');
  const pinned = data.news.find((news) => news.pinned);
  const division = data.divisions.find((item) =>
    data.bracket.some((slot) =>
      data.matches.some((match) => match.id === slot.matchId && match.divisionId === item.id),
    ),
  );
  return (
    <div className="vs-home-content">
      <h1 className="sr-only">{event.title}</h1>
      <Hero event={event}>
        <Action href={eventPath(event.slug, '/schedule')} primary>
          ดูตารางการแข่งขัน
        </Action>
      </Hero>
      <div className="vs-home-actions">
        <Action href={eventPath(event.slug, '/schedule')}>ตาราง</Action>
        <Action href={eventPath(event.slug, '/results')}>ผลการแข่งขัน</Action>
      </div>
      {featured && (
        <MatchCard
          match={featured}
          data={data}
          href={eventPath(event.slug, `/matches/${featured.id}`)}
          featured
        />
      )}
      <div className="vs-home-actions">
        {division && (
          <Action href={eventPath(event.slug, `/bracket/${division.id}`)}>สายแข่งขัน</Action>
        )}
        <Action href={eventPath(event.slug, '/medals')}>ตารางเหรียญ</Action>
      </div>
      {pinned && (
        <Link className="vs-card vs-home-news" href={eventPath(event.slug, `/news/${pinned.slug}`)}>
          <span>{pinned.category} · ปักหมุด</span>
          <strong>{pinned.name}</strong>
          <time dateTime={pinned.publishedAt}>{dateLabel(pinned.publishedAt, 'long')}</time>
        </Link>
      )}
      {!featured && !pinned && <Empty>ยังไม่มีการแข่งขันหรือข่าวปักหมุด</Empty>}
      <Share path={eventPath(event.slug)} label="แชร์งานกีฬา / QR" />
    </div>
  );
}

export function PublicEvent({ route, data }: { route: ScreenRoute; data: EventData }) {
  const params = useSearchParams();
  const { event } = data;
  const home = route.section === 'home';
  const previewMode = params.get('mode');
  const previewPreset = presets.find((preset) => preset === params.get('preset'));
  const theme =
    process.env.NODE_ENV !== 'production' && home
      ? {
          ...event.theme,
          preset: previewPreset ?? event.theme.preset,
          mode: previewMode === 'light' || previewMode === 'dark' ? previewMode : event.theme.mode,
        }
      : event.theme;
  const competition = isCompetitionScreen(route.section);
  const selected =
    route.section === 'matches'
      ? params.get('from') === 'results'
        ? 'results'
        : 'schedule'
      : ['bracket', 'medals'].includes(route.section)
        ? 'results'
        : ['home', 'schedule', 'results'].includes(route.section)
          ? route.section
          : 'more';
  return (
    <PublicLayout event={event} theme={theme} selected={selected}>
      {home ? (
        <PublicHome data={data} />
      ) : competition ? (
        <PublicCompetition route={route} data={data} />
      ) : (
        <PublicSupporting route={route} data={data} />
      )}
    </PublicLayout>
  );
}
