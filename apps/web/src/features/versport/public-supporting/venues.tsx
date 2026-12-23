'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CalendarDays, ExternalLink, MapPin, Navigation, Search, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShadcnInput } from '@/components/ui/input';
import type { EventData } from '../contracts';
import { Heading, PublicMatchCard, PublicShareButton } from '../public-competition/controls';
import { eventPath } from '../routes';
import { MissingDetail, PublicImage, publicHttpsUrl, publicImageSource, SupportingRecord } from './components';

export function Venues({ data, resourceId }: { data: EventData; resourceId?: string }) {
  const { slug, institution } = data.event;
  const [search, setSearch] = useState('');
  const base = eventPath(slug, '/venues');

  const sportNames = (id: string) =>
    data.sports.filter((sport) => sport.venueId === id).map((sport) => sport.name);

  if (!resourceId) {
    const query = search.trim().toLowerCase();
    const filtered = data.venues.filter((venue) =>
      [venue.name, venue.notes, ...sportNames(venue.id)]
        .join(' ')
        .toLowerCase()
        .includes(query),
    );

    return (
      <div className="space-y-5">
        <Heading
          title="สนามแข่งขัน"
          badge={
            <Badge className="rounded-full bg-accent px-3 py-0.5 text-xs font-semibold text-accent-foreground">
              {filtered.length} สนาม
            </Badge>
          }
        >
          ค้นหาสถานที่จัดการแข่งขันและดูแผนที่นำทาง
        </Heading>

        {data.venues.length > 0 && (
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <ShadcnInput
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="ค้นหาชื่อสนาม จุดสังเกต หรือชนิดกีฬา"
              aria-label="ค้นหาสนามแข่งขัน"
              className="h-12 rounded-2xl border-border bg-card pl-11 pr-11 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-accent-foreground focus-visible:ring-primary/40"
            />
            {search.length > 0 && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="ล้างคำค้นหา"
                className="absolute right-1.5 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-muted-foreground hover:bg-accent"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {filtered.map((venue) => {
              const subtitle = [...sportNames(venue.id), venue.notes].filter(Boolean).join(' · ');
              return (
                <SupportingRecord
                  key={venue.id}
                  href={`${base}/${encodeURIComponent(venue.id)}`}
                  title={venue.name}
                  icon={<MapPin className="h-5 w-5" strokeWidth={1.8} />}
                >
                  <span>{subtitle || institution}</span>
                </SupportingRecord>
              );
            })}
          </div>
        ) : (
          <Card className="flex flex-col items-center gap-3 border-dashed border-border bg-card/80 px-6 py-12 text-center shadow-none">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <MapPin className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="text-base font-bold text-foreground">
              {search ? 'ไม่พบสนามตามคำค้นหา' : 'ยังไม่มีข้อมูลสนามที่เผยแพร่'}
            </p>
            {search && (
              <ShadcnButton
                type="button"
                variant="outline"
                onClick={() => setSearch('')}
                className="rounded-full border-border bg-popover px-5 text-sm font-semibold text-foreground"
              >
                ล้างคำค้นหา
              </ShadcnButton>
            )}
          </Card>
        )}
      </div>
    );
  }

  const venue = data.venues.find((item) => item.id === resourceId);
  if (!venue) {
    return (
      <div className="space-y-5">
        <Heading title="สนามแข่งขัน" backHref={base} backLabel="กลับรายการสนาม" />
        <MissingDetail message="ไม่พบสนามแข่งขัน" back={base} label="กลับรายการสนาม" />
      </div>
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
  const externalMapUrl =
    publicHttpsUrl(venue.googleMapsUrl ?? undefined) ??
    (hasCoordinates
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${latitude},${longitude}`)}`
      : undefined);

  const href = `${base}/${encodeURIComponent(venue.id)}`;
  const map = publicImageSource(venue.mapUrl);
  const venueMatches = data.matches
    .filter((m) => m.venueId === venue.id)
    .sort(
      (a, b) =>
        Number(b.matchStatus === 'live') - Number(a.matchStatus === 'live') ||
        (a.startsAt ?? '\uffff').localeCompare(b.startsAt ?? '\uffff'),
    )
    .slice(0, 4);

  return (
    <div className="space-y-5">
      <Heading title={venue.name} backHref={base} backLabel="กลับรายการสนาม">
        {[...sportNames(venue.id), venue.notes].filter(Boolean).join(' · ') || institution}
      </Heading>

      {/* Map & Location Card */}
      <Card className="space-y-4 border-border bg-card p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-foreground">แผนที่และตำแหน่งสนาม</h2>
          {externalMapUrl && (
            <ShadcnButton
              asChild
              variant="outline"
              size="sm"
              className="rounded-xl border-border bg-popover text-xs font-semibold text-foreground shadow-none hover:bg-accent"
            >
              <a href={externalMapUrl} target="_blank" rel="noopener noreferrer">
                <Navigation className="h-3.5 w-3.5 text-accent-foreground" aria-hidden="true" />
                <span>เปิดใน Google Maps</span>
                <ExternalLink className="h-3 w-3 text-muted-foreground" aria-hidden="true" />
              </a>
            </ShadcnButton>
          )}
        </div>

        {map && (
          <PublicImage
            key={map}
            src={map}
            alt={`แผนที่ ${venue.name}`}
            className="max-h-80 w-full rounded-xl object-cover"
          />
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-background/70 p-3.5">
            <p className="text-xs font-medium text-muted-foreground">สถานที่ / สถาบัน</p>
            <p className="mt-0.5 text-sm font-bold text-foreground">{institution}</p>
            {venue.notes && <p className="mt-1 text-xs text-muted-foreground">{venue.notes}</p>}
          </div>

          <div className="rounded-xl bg-background/70 p-3.5">
            <p className="text-xs font-medium text-muted-foreground">พิกัดแผนที่</p>
            {hasCoordinates ? (
              <p className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                {latitude}, {longitude}
              </p>
            ) : (
              <p className="mt-0.5 text-sm text-muted-foreground">ยังไม่มีแผนที่สำหรับสนามนี้</p>
            )}
          </div>
        </div>
      </Card>

      {/* Matches at this Venue */}
      {venueMatches.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span aria-hidden="true" className="h-5 w-[4px] rounded-full bg-primary" />
            <h2 className="text-base font-extrabold text-foreground">การแข่งขันที่สนามนี้</h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {venueMatches.map((match) => (
              <PublicMatchCard
                key={match.id}
                match={match}
                data={data}
                href={eventPath(slug, `/matches/${match.id}?venue=${encodeURIComponent(venue.id)}`)}
                showDate
              />
            ))}
          </div>
        </section>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3">
        <ShadcnButton
          asChild
          variant="default"
          className="rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:brightness-95"
        >
          <Link href={eventPath(slug, `/schedule?${new URLSearchParams({ venue: venue.id })}`)}>
            <CalendarDays className="h-4 w-4" aria-hidden="true" />
            <span>เปิดตารางการแข่งขันของสนามนี้</span>
          </Link>
        </ShadcnButton>
        <PublicShareButton
          path={href}
          label="แชร์ลิงก์ / QR สนาม"
          title={`แชร์ข้อมูลสนาม ${venue.name}`}
        />
      </div>
    </div>
  );
}
