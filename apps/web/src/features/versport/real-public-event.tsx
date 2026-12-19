'use client';

import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
<<<<<<< HEAD
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { ApiError } from '../../lib/api-client';
import { PublicLayout } from './layouts';
import { Button } from './primitives';
import { getPublicEventProfile } from './public-event-api';
import { mapPublicEvent, type PublishedEvent } from './public-event-profile';
import { PublicAbout } from './public-supporting/about';
import { PublishedMasterData } from './public-supporting/published-master-data';
import { HomepageAnnouncements, PublishedNews } from './public-supporting/published-news';
import './public-supporting/screens.css';
import { eventPath, publicMore, type ScreenRoute } from './routes';
import { Action, Brand, Hero, Notice, Share } from './ui';

const PublishedCompetition = dynamic(() => import('./public-competition/published-views').then(
  (module) => module.PublishedCompetition,
));
const PublishedMatchPreview = dynamic(() => import('./public-competition/published-views').then(
  (module) => module.PublishedMatchPreview,
));

const calendarDate = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

function EventDetails({ event }: { event: PublishedEvent }) {
  const registrationDate = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: event.timezone,
  });
  const dates = [
    ['วันเริ่มงาน', event.startsAt, calendarDate],
    ['วันสิ้นสุดงาน', event.endsAt, calendarDate],
    ['เปิดรับสมัคร', event.registrationOpenAt, registrationDate],
    ['ปิดรับสมัคร', event.registrationCloseAt, registrationDate],
  ] as const;

  return (
    <section className="vs-card vs-supporting-panel vs-stack">
      <h2>ข้อมูลงานกีฬา</h2>
      {event.description && <p>{event.description}</p>}
      <dl className="vs-profile-values">
        <div>
          <dt>สถาบัน</dt>
          <dd>{event.institution}</dd>
        </div>
        <div>
          <dt>สถานะงาน</dt>
          <dd>{event.status === 'archived' ? 'เก็บถาวร' : 'เปิดเผยสาธารณะ'}</dd>
        </div>
        <div>
          <dt>ชื่อเรียกทีม</dt>
          <dd>{event.teamLabel}</dd>
        </div>
        <div>
          <dt>เขตเวลา</dt>
          <dd>{event.timezone}</dd>
        </div>
        {dates.map(
          ([label, value, formatter]) =>
            value && (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <time dateTime={value}>{formatter.format(new Date(value))}</time>
                </dd>
              </div>
            ),
        )}
      </dl>
    </section>
  );
}

function PublishedHome({ event }: { event: PublishedEvent }) {
  return (
    <div className="vs-home-content">
      <h1 className="sr-only">{event.title}</h1>
      <Hero event={event} published>
        <Action href={eventPath(event.slug, '/schedule')} primary>
          ดูตารางการแข่งขัน
        </Action>
      </Hero>
      <div className="vs-home-actions">
        <Action href={eventPath(event.slug, '/schedule')}>ตาราง</Action>
        <Action href={eventPath(event.slug, '/results')}>ผลการแข่งขัน</Action>
      </div>
      <EventDetails event={event} />
      <HomepageAnnouncements event={event} />
      <PublishedMatchPreview event={event} />
      <Share path={eventPath(event.slug)} label="แชร์งานกีฬา / QR" />
    </div>
  );
}

type EventRoute = ScreenRoute & { slug: string };

function PublishedContent({ route, event }: { route: EventRoute; event: PublishedEvent }) {
  if (route.section === 'home') return <PublishedHome event={event} />;
  if (['schedule', 'matches', 'results', 'bracket', 'medals'].includes(route.section)) {
    return <PublishedCompetition event={event} route={route} />;
  }
  if (route.section === 'news') {
    return (
      <div className="vs-supporting">
        <PublishedNews event={event} resourceId={route.resourceId} />
      </div>
    );
  }
  if (['sports', 'teams', 'venues'].includes(route.section)) {
    return (
      <div className="vs-supporting">
        <PublishedMasterData event={event} route={route} />
      </div>
    );
  }
  return (
    <div className="vs-supporting">
      {route.section === 'about' ? (
        <PublicAbout slug={event.slug}>
          <EventDetails event={event} />
        </PublicAbout>
      ) : (
        <>
          <h1>{route.title}</h1>
          {route.section === 'more' ? (
            publicMore.map(([key, label]) => (
                <Action key={key} href={eventPath(event.slug, `/${key}`)}>
                  {label}
                </Action>
              ))
          ) : (
            <Notice>ส่วนนี้ยังไม่เปิดให้บริการในโหมดข้อมูลจริง</Notice>
          )}
        </>
      )}
    </div>
  );
}

function EventProfile({ route }: { route: EventRoute }) {
  const query = useQuery({
    queryKey: ['versport', 'public', 'event-profile', route.slug],
    queryFn: async ({ signal }) => mapPublicEvent(await getPublicEventProfile(route.slug, signal)),
    networkMode: 'always',
    retry: false,
  });

  if (query.data && !query.isFetching && !query.isError) {
    const selected = ['home', 'schedule', 'results'].includes(route.section)
      ? route.section
      : 'more';
    return (
      <PublicLayout event={query.data} selected={selected} published>
        <PublishedContent route={route} event={query.data} />
      </PublicLayout>
    );
  }

  const unavailable =
    query.error instanceof ApiError && [403, 404].includes(query.error.status ?? 0);
  return (
    <main id="main-content" className="vs-public vs-stack">
      <header className="vs-public-header">
        <Brand />
      </header>
      <h1>งานกีฬา</h1>
      {query.isFetching || query.isPending ? (
        <Notice>กำลังโหลดข้อมูลงานกีฬา</Notice>
      ) : unavailable ? (
        <Notice>ไม่พบงานกีฬาที่เปิดเผยสาธารณะ</Notice>
      ) : (
        <>
          <Notice kind="error">โหลดข้อมูลงานกีฬาไม่สำเร็จ</Notice>
          <Button onClick={() => void query.refetch()}>ลองอีกครั้ง</Button>
        </>
      )}
      <Action href="/">กลับหน้าแรก</Action>
=======
import { Suspense, useState } from 'react';
import { PublicLayout } from './layouts';
import { Button, Skeleton } from './primitives';
import {
  getPublicEventProfile,
  getPublicNews,
  getPublicTickers,
  getPublicSports,
} from './public-event-api';
import { News } from './public-supporting/news';
import { divisionFormats, divisionScores } from './division-config';
import { publicHttpsUrl, publicImageSource, PublicImage } from './public-supporting/components';
import './public-supporting/screens.css';
import { eventFromThemeDto } from './theme';
import { eventPath, type ScreenRoute } from './routes';
import { Action, dateLabel, Hero, Notice, Share } from './ui';

export default function RealPublicEvent({ slug, route }: { slug: string; route: ScreenRoute }) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <PublicEventProfile slug={slug} route={route} />
    </QueryClientProvider>
  );
}

function PublicEventProfile({ slug, route }: { slug: string; route: ScreenRoute }) {
  const result = useQuery({
    queryKey: ['versport', 'public', 'event-profile', slug],
    queryFn: ({ signal }) => getPublicEventProfile(slug, signal),
    refetchOnWindowFocus: false,
    retry: false,
  });
  const event = result.data && eventFromThemeDto(result.data);
  if (event && result.data && route.section === 'sports') {
    return (
      <PublicLayout event={event} selected="more" navigation={false}>
        <PublicSportsSection slug={slug} eventId={result.data.id} sportSlug={route.resourceId} />
      </PublicLayout>
    );
  }
  if (event && result.data && route.section === 'news') {
    return (
      <PublicLayout event={event} selected="more" navigation={false}>
        <Suspense fallback={<Skeleton />}>
          <PublicNewsSection event={event} eventId={result.data.id} article={route.resourceId} />
        </Suspense>
      </PublicLayout>
    );
  }
  const status = result.error && 'status' in result.error ? result.error.status : undefined;
  const missing = status === 404 || status === 403;

  const dates = [event?.startsAt, event?.endsAt].flatMap((date) => (date ? [dateLabel(date)] : []));
  if (event)
    return (
      <PublicLayout event={event} selected="home" navigation={false}>
        <div className="vs-home-content">
          {result.data && <PublicNewsTicker slug={slug} eventId={result.data.id} />}
          <Hero event={event} profile="public" />
          {(event.description || dates.length > 0) && (
            <section className="vs-card vs-stack">
              <h2>รายละเอียดงาน</h2>
              {event.description && <p className="whitespace-pre-wrap">{event.description}</p>}
              {dates.length > 0 && <p>{dates.join(' – ')}</p>}
            </section>
          )}
          <Action href={eventPath(slug, '/sports')}>ชนิดกีฬาและรุ่นการแข่งขัน</Action>
          <Share path={eventPath(slug)} label="แชร์งานกีฬา / QR" />
          <Action href={eventPath(slug, '/news')}>ข่าวสารของงาน</Action>
        </div>
      </PublicLayout>
    );

  return (
    <main id="main-content" className="vs-public vs-stack">
      {result.isError && !result.isFetching ? (
        <>
          <h1>{missing ? 'ไม่พบหน้าเว็บงานกีฬา' : 'โหลดข้อมูลไม่ได้'}</h1>
          {!missing && (
            <>
              <Notice kind="warning">บริการอาจขัดข้องชั่วคราว</Notice>
              <Button onClick={() => void result.refetch()}>ลองอีกครั้ง</Button>
            </>
          )}
          <Action href="/">กลับหน้าแรก</Action>
        </>
      ) : (
        <Skeleton />
      )}
>>>>>>> origin/develop
    </main>
  );
}

<<<<<<< HEAD
export function RealPublicEvent({ route }: { route: EventRoute }) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <EventProfile route={route} />
    </QueryClientProvider>
=======
function PublicNewsTicker({ slug, eventId }: { slug: string; eventId: string }) {
  const result = useQuery({
    queryKey: ['versport', 'public', 'tickers', slug],
    queryFn: ({ signal }) => getPublicTickers(slug, eventId, signal),
    retry: false,
    refetchInterval: 60_000,
  });
  const items = result.data?.filter(
    (item) => !item.tickerExpiresAt || Date.parse(item.tickerExpiresAt) > Date.now(),
  );
  if (!items?.length) return null;
  return (
    <section className="vs-card vs-stack" aria-label="ประกาศสำคัญ">
      <h2>ประกาศสำคัญ</h2>
      <div className="vs-actions">
        {items.map((item) => (
          <Action key={item.id} href={eventPath(slug, `/news/${item.slug}`)}>
            {item.title}
          </Action>
        ))}
      </div>
    </section>
  );
}

function PublicNewsSection({
  event,
  eventId,
  article,
}: {
  event: ReturnType<typeof eventFromThemeDto>;
  eventId: string;
  article?: string;
}) {
  const result = useQuery({
    queryKey: ['versport', 'public', 'news', event.slug, article],
    queryFn: ({ signal }) => getPublicNews(event.slug, eventId, article, signal),
    retry: false,
  });
  if (result.isPending) return <Skeleton />;
  if (result.isError) {
    const missing = 'status' in result.error && result.error.status === 404;
    return missing ? (
      <News data={{ event, news: [] }} resourceId={article} real />
    ) : (
      <div className="vs-stack">
        <Notice kind="error">โหลดข่าวสารไม่ได้ กรุณาลองอีกครั้ง</Notice>
        <Button onClick={() => void result.refetch()}>ลองอีกครั้ง</Button>
      </div>
    );
  }
  return <News data={{ event, news: result.data }} resourceId={article} real />;
}

function PublicSportsSection({
  slug,
  eventId,
  sportSlug,
}: {
  slug: string;
  eventId: string;
  sportSlug?: string;
}) {
  const result = useQuery({
    queryKey: ['versport', 'public', 'sports', slug, sportSlug],
    queryFn: ({ signal }) => getPublicSports(slug, eventId, sportSlug, signal),
    retry: false,
  });
  if (result.isPending) return <Skeleton />;
  if (result.isError)
    return (
      <div className="vs-stack">
        <Notice kind="error">
          {'status' in result.error && result.error.status === 404
            ? 'ไม่พบกีฬาที่เปิดแสดงผล'
            : 'โหลดข้อมูลกีฬาไม่ได้'}
        </Notice>
        <Button onClick={() => void result.refetch()}>ลองอีกครั้ง</Button>
        <Action href={eventPath(slug, '/sports')}>กลับรายการกีฬา</Action>
      </div>
    );
  return (
    <div className="vs-stack">
      <h1>{sportSlug ? result.data[0]?.name : 'ชนิดกีฬา'}</h1>
      {!result.data.length && <p>ยังไม่มีชนิดกีฬาที่เปิดแสดงผล</p>}
      {result.data.map((sport) => (
        <article key={sport.id} className="vs-card vs-stack">
          {!sportSlug ? (
            <Action href={eventPath(slug, `/sports/${sport.slug}`)}>
              {sport.name} · {sport.divisions?.length ?? 0} รุ่น
            </Action>
          ) : (
            <>
              <PublicImage
                key={sport.coverImage}
                className="vs-cover"
                src={publicImageSource(sport.coverImage ?? undefined)}
              />
              {sport.description && <p className="whitespace-pre-wrap">{sport.description}</p>}
              <h2>รุ่นการแข่งขัน</h2>
              {sport.divisions?.length ? (
                <ul>
                  {sport.divisions.map((division) => (
                    <li
                      key={division.id}
                      className="vs-public-division grid gap-[0.3rem] border-b border-border py-3"
                    >
                      <strong>{division.name}</strong>
                      <span>
                        {divisionFormats[division.format]} · {divisionScores[division.scoreType]} ·{' '}
                        {division.thirdPlaceRule === 'shared' ? 'อันดับสามร่วม' : 'ชิงอันดับสาม'}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>ยังไม่มีรุ่นการแข่งขัน</p>
              )}
              {sport.rulebookUrl &&
                (publicHttpsUrl(sport.rulebookUrl) ||
                  /^http:\/\/(localhost|127\.0\.0\.1):9000\/versport-public\//i.test(
                    sport.rulebookUrl,
                  )) && (
                  <a
                    className="vs-button"
                    href={sport.rulebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    เปิดระเบียบการแข่งขัน PDF
                  </a>
                )}
            </>
          )}
        </article>
      ))}
      <Action href={eventPath(slug, sportSlug ? '/sports' : '')}>
        {sportSlug ? 'กลับรายการกีฬา' : 'กลับหน้างาน'}
      </Action>
    </div>
>>>>>>> origin/develop
  );
}
