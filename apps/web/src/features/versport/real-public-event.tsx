'use client';

import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { PublicLayout } from './layouts';
import { Button, Skeleton } from './primitives';
import { getPublicEventProfile } from './public-event-api';
import { eventFromThemeDto } from './theme';
import { eventPath } from './routes';
import { Action, dateLabel, Hero, Notice, Share } from './ui';

export default function RealPublicEvent({ slug }: { slug: string }) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <PublicEventProfile slug={slug} />
    </QueryClientProvider>
  );
}

function PublicEventProfile({ slug }: { slug: string }) {
  const result = useQuery({
    queryKey: ['versport', 'public', 'event-profile', slug],
    queryFn: ({ signal }) => getPublicEventProfile(slug, signal),
    select: eventFromThemeDto,
    refetchOnWindowFocus: false,
    retry: false,
  });
  const event = result.data;
  const status = result.error && 'status' in result.error ? result.error.status : undefined;
  const missing = status === 404 || status === 403;

  const dates = [event?.startsAt, event?.endsAt].flatMap((date) => (date ? [dateLabel(date)] : []));
  if (event)
    return (
      <PublicLayout event={event} selected="home" navigation={false}>
        <div className="vs-home-content">
          <Hero event={event} profile="public" />
          {(event.description || dates.length > 0) && (
            <section className="vs-card vs-stack">
              <h2>รายละเอียดงาน</h2>
              {event.description && <p className="whitespace-pre-wrap">{event.description}</p>}
              {dates.length > 0 && <p>{dates.join(' – ')}</p>}
            </section>
          )}
          <Share path={eventPath(slug)} label="แชร์งานกีฬา / QR" />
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
    </main>
  );
}
