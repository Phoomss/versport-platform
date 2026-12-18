'use client';

import { useState } from 'react';
import type { EventData } from '../contracts';
import { SearchField } from '../control-ui';
import { Button } from '../primitives';
import { Heading } from '../public-competition/controls';
import { eventPath } from '../routes';
import { Action, Empty, Share } from '../ui';
import { MissingDetail, PublicImage, publicImageSource, SupportingRecord } from './components';

export function Venues({ data, resourceId }: { data: EventData; resourceId?: string }) {
  const { slug, institution } = data.event;
  const [search, setSearch] = useState('');
  const base = eventPath(slug, '/venues');
  const sportNames = (id: string) =>
    data.sports.filter((sport) => sport.venueId === id).map((sport) => sport.name);
  if (!resourceId) {
    return (
      <>
        <Heading title="สนามแข่งขัน">สถานที่จัดการแข่งขัน</Heading>
        {data.venues.length ? (
          <>
            <SearchField
              label="ค้นหาสนามแข่งขัน"
              placeholder="ชื่อสนาม จุดสังเกต หรือชนิดกีฬา"
              value={search}
              onChange={setSearch}
            />
            {data.venues
              .filter((venue) =>
                [venue.name, venue.notes, ...sportNames(venue.id)]
                  .join(' ')
                  .toLowerCase()
                  .includes(search.trim().toLowerCase()),
              )
              .map((venue) => (
                <SupportingRecord
                  key={venue.id}
                  href={`${base}/${encodeURIComponent(venue.id)}`}
                  title={venue.name}
                >
                  <p>{[...sportNames(venue.id), venue.notes].filter(Boolean).join(' · ')}</p>
                </SupportingRecord>
              ))}
            {search &&
              !data.venues.some((venue) =>
                [venue.name, venue.notes, ...sportNames(venue.id)]
                  .join(' ')
                  .toLowerCase()
                  .includes(search.trim().toLowerCase()),
              ) && <Empty>ไม่พบสนามตามคำค้นหา</Empty>}
            {search && <Button onClick={() => setSearch('')}>ล้างคำค้นหา</Button>}
          </>
        ) : (
          <Empty>ยังไม่มีข้อมูลสนามที่เผยแพร่</Empty>
        )}
      </>
    );
  }
  const venue = data.venues.find((item) => item.id === resourceId);
  if (!venue) {
    return (
      <>
        <Heading title="สนามแข่งขัน" />
        <MissingDetail message="ไม่พบสนามแข่งขัน" back={base} label="กลับรายการสนาม" />
      </>
    );
  }
  const { latitude, longitude } = venue;
  const hasCoordinates =
    latitude != null &&
    longitude != null &&
    Number.isFinite(latitude) &&
    Math.abs(latitude) <= 90 &&
    Number.isFinite(longitude) &&
    Math.abs(longitude) <= 180;
  const href = `${base}/${encodeURIComponent(venue.id)}`;
  const map = publicImageSource(venue.mapUrl);
  const unavailable = <p className="vs-muted">ยังไม่มีแผนที่สำหรับสนามนี้</p>;
  return (
    <>
      <Heading title={venue.name}>
        {[...sportNames(venue.id), venue.notes].filter(Boolean).join(' · ')}
      </Heading>
      <section className="vs-card vs-supporting-panel vs-venue-map">
        <h2>แผนที่สนาม</h2>
        {map && (
          <PublicImage
            key={map}
            src={map}
            alt={`แผนที่ ${venue.name}`}
            className="vs-cover"
            fallback={hasCoordinates ? undefined : unavailable}
          />
        )}
        {hasCoordinates && (
          <>
            <p className="vs-muted">
              พิกัด {latitude}, {longitude}
            </p>
            <Action
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${latitude},${longitude}`)}`}
            >
              เปิดแผนที่
            </Action>
          </>
        )}
        {!map && !hasCoordinates && unavailable}
      </section>
      <section className="vs-card vs-supporting-panel">
        <h2>ข้อมูลสนาม</h2>
        <p>{institution}</p>
        {venue.notes && <p>{venue.notes}</p>}
      </section>
      <Action href={eventPath(slug, `/schedule?${new URLSearchParams({ venue: venue.id })}`)}>
        เปิดตารางการแข่งขัน
      </Action>
      <Share path={href} label="แชร์ลิงก์ / QR สนาม" />
      <Action href={base}>กลับรายการสนาม</Action>
    </>
  );
}
