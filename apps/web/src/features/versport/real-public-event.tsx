'use client';

import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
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
    </main>
  );
}

export function RealPublicEvent({ route }: { route: EventRoute }) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <EventProfile route={route} />
    </QueryClientProvider>
  );
}
