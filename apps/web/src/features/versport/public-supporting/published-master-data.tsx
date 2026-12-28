'use client';

import Link from 'next/link';
import { MapPin, Trophy, Users } from 'lucide-react';
import { useId, useState } from 'react';
import dynamic from 'next/dynamic';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { MatchPreviewScope } from '../public-competition/published-views';
import type { PublishedEvent } from '../public-event-profile';
import { Heading, PublicShareButton } from '../public-competition/controls';
import { eventPath, type ScreenRoute } from '../routes';
import {
  MissingDetail,
  PublicImage,
  publishedAsset,
  publicHttpsUrl,
  SupportingRecord,
} from './components';
import {
  readEntries,
  readSport,
  readSports,
  readTeams,
  readVenues,
  type PublicTeam,
} from './content-api';
import { ContentResult, usePublicContent } from './content-query';
import { PublishedRichText } from './published-rich-text';

const MatchPreview = dynamic(() =>
  import('../public-competition/published-views').then((module) => module.PublishedMatchPreview),
);

function EmptyPanel({ children }: { children: string }) {
  return (
    <Card
      role="status"
      className="border-dashed border-border bg-muted/35 px-4 py-8 text-center text-sm text-muted-foreground shadow-none"
    >
      {children}
    </Card>
  );
}

function RelatedMatches({ event, filter }: { event: PublishedEvent; filter: MatchPreviewScope }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <div className="grid gap-3">
      <ShadcnButton
        type="button"
        variant="outline"
        className="justify-self-start rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        {open ? 'ซ่อนรายการแข่งขัน' : 'ดูรายการแข่งขัน'}
      </ShadcnButton>
      <div id={id}>{open && <MatchPreview event={event} filter={filter} />}</div>
    </div>
  );
}

const formats = {
  knockout: 'แพ้คัดออก',
  round_robin: 'พบกันหมด',
  group_knockout: 'แบ่งกลุ่มแล้วแพ้คัดออก',
  ranking: 'จัดอันดับ',
  esports: 'อีสปอร์ต',
};

const itemPath = (base: string, id: string) => `${base}/${encodeURIComponent(id)}`;

function DivisionEntries({ event, id }: { event: PublishedEvent; id: string }) {
  const query = usePublicContent([event.slug, 'entries', id], (signal) =>
    readEntries(event, id, signal),
  );
  return (
    <ContentResult query={query}>
      {(entries) => {
        const teams = new Map(entries.map((team) => [team.id, team.name]));
        return teams.size ? (
          <ul className="flex flex-wrap gap-2 pt-2" aria-label="ทีมที่ลงทะเบียน">
            {[...teams].map(([teamId, name]) => (
              <li key={teamId}>
                <ShadcnButton
                  asChild
                  variant="outline"
                  size="sm"
                  className="rounded-xl border-border bg-card text-xs font-semibold text-foreground shadow-none hover:bg-accent"
                >
                  <Link href={eventPath(event.slug, `/teams/${teamId}`)}>{name}</Link>
                </ShadcnButton>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyPanel>ยังไม่มีรายการทีมที่ลงทะเบียนในรุ่นนี้</EmptyPanel>
        );
      }}
    </ContentResult>
  );
}

function Division({
  event,
  id,
  name,
  format,
}: {
  event: PublishedEvent;
  id: string;
  name: string;
  format: keyof typeof formats;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <li className="grid gap-2.5 rounded-xl border border-border bg-background/70 p-4">
      <p className="m-0 text-sm font-bold text-foreground">
        {name} · <span className="font-medium text-muted-foreground">{formats[format]}</span>
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <ShadcnButton
          asChild
          variant="outline"
          size="sm"
          className="rounded-xl border-border bg-card text-xs font-semibold text-foreground shadow-none hover:bg-accent"
        >
          <Link href={eventPath(event.slug, `/schedule?division=${id}`)}>
            ตารางการแข่งขัน {name}
          </Link>
        </ShadcnButton>
        <ShadcnButton
          asChild
          variant="outline"
          size="sm"
          className="rounded-xl border-border bg-card text-xs font-semibold text-foreground shadow-none hover:bg-accent"
        >
          <Link href={eventPath(event.slug, `/bracket/${id}`)}>สายแข่งขันและอันดับ {name}</Link>
        </ShadcnButton>
        <ShadcnButton
          type="button"
          variant="outline"
          size="sm"
          className="rounded-xl border-border bg-card text-xs font-semibold text-foreground shadow-none hover:bg-accent"
          aria-expanded={expanded}
          aria-controls={id}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? 'ซ่อน' : 'ดู'}ทีมที่ลงทะเบียน {name}
        </ShadcnButton>
      </div>
      <div id={id}>{expanded && <DivisionEntries event={event} id={id} />}</div>
    </li>
  );
}

function SportList({ event }: { event: PublishedEvent }) {
  const base = eventPath(event.slug, '/sports');
  const query = usePublicContent([event.slug, 'sports'], (signal) => readSports(event, signal));
  return (
    <div className="grid min-w-0 content-start gap-4 [overflow-wrap:anywhere]">
      <Heading title="กีฬา">ชนิดกีฬาที่เปิดแสดงผล</Heading>
      <ContentResult query={query}>
        {(sports) =>
          sports.length ? (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {sports.map((sport) => (
                <SupportingRecord
                  key={sport.id}
                  href={itemPath(base, sport.slug)}
                  title={sport.name}
                  icon={<Trophy className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />}
                >
                  <p className="m-0">
                    {sport.sportCategory === 'team' ? 'ประเภททีม' : 'ประเภทบุคคล'} ·{' '}
                    {sport.divisions.length} รุ่นการแข่งขัน
                  </p>
                </SupportingRecord>
              ))}
            </div>
          ) : (
            <EmptyPanel>ยังไม่มีชนิดกีฬาที่เผยแพร่</EmptyPanel>
          )
        }
      </ContentResult>
    </div>
  );
}

function SportDetail({ event, slug }: { event: PublishedEvent; slug: string }) {
  const base = eventPath(event.slug, '/sports');
  const query = usePublicContent([event.slug, 'sport', slug], (signal) =>
    readSport(event, slug, signal),
  );
  return (
    <ContentResult
      query={query}
      missing={
        <div className="grid min-w-0 content-start gap-4 [overflow-wrap:anywhere]">
          <Heading title="กีฬา" />
          <MissingDetail message="ไม่พบชนิดกีฬา" back={base} label="กลับรายการกีฬา" />
        </div>
      }
    >
      {(sport) => {
        const rulebook = publishedAsset(sport.rulebookUrl, event.id, 'rulebooks');
        return (
          <div className="grid min-w-0 content-start gap-4 [overflow-wrap:anywhere]">
            <Heading title={sport.name}>รุ่นและระเบียบการแข่งขัน</Heading>
            <Card
              asChild
              className="grid min-w-0 content-start gap-3 border-border bg-card p-5 [overflow-wrap:anywhere]"
            >
              <section>
                <h2 className="text-base font-extrabold text-foreground">ข้อมูลกีฬา</h2>
                <PublicImage
                  key={sport.coverImage}
                  src={publishedAsset(sport.coverImage, event.id, 'sports/covers')}
                  className="max-h-80 w-full rounded-xl object-cover"
                />
                <p className="m-0 text-sm text-muted-foreground">
                  {sport.sportCategory === 'team' ? 'ประเภททีม' : 'ประเภทบุคคล'}
                </p>
                {sport.description && (
                  <p className="m-0 text-sm leading-relaxed text-muted-foreground">
                    {sport.description}
                  </p>
                )}
                {sport.defaultVenueId && (
                  <ShadcnButton
                    asChild
                    variant="outline"
                    className="justify-self-start rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
                  >
                    <Link href={eventPath(event.slug, `/venues/${sport.defaultVenueId}`)}>
                      สนามหลัก
                    </Link>
                  </ShadcnButton>
                )}
                {sport.divisions.length ? (
                  <ul className="grid gap-3" aria-label="รุ่นการแข่งขัน">
                    {sport.divisions.map((division) => (
                      <Division key={division.id} event={event} {...division} />
                    ))}
                  </ul>
                ) : (
                  <EmptyPanel>ยังไม่มีข้อมูลรุ่นการแข่งขัน</EmptyPanel>
                )}
              </section>
            </Card>
            <Card
              asChild
              className="grid min-w-0 content-start gap-3 border-border bg-card p-5 [overflow-wrap:anywhere]"
            >
              <section>
                <h2 className="text-base font-extrabold text-foreground">ระเบียบการแข่งขัน</h2>
                {sport.rulesContent && <PublishedRichText body={sport.rulesContent} />}
                {rulebook ? (
                  <a
                    className="inline-flex min-h-[44px] items-center justify-self-start px-2 text-sm font-semibold text-accent-foreground underline underline-offset-4 hover:opacity-80"
                    href={rulebook}
                    referrerPolicy="no-referrer"
                  >
                    {sport.name} · PDF
                  </a>
                ) : (
                  <p className="m-0 text-sm text-muted-foreground">
                    {sport.rulebookUrl
                      ? 'ไม่สามารถเปิดลิงก์ระเบียบการแข่งขัน'
                      : 'ยังไม่มีไฟล์ระเบียบการแข่งขัน PDF'}
                  </p>
                )}
              </section>
            </Card>
            <RelatedMatches key={sport.id} event={event} filter={['sportId', sport.id]} />
            <ShadcnButton
              asChild
              variant="outline"
              className="justify-self-start rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
            >
              <Link href={base}>กลับรายการกีฬา</Link>
            </ShadcnButton>
          </div>
        );
      }}
    </ContentResult>
  );
}

function TeamIcon({
  team,
  event,
  detail,
}: {
  team: PublicTeam;
  event: PublishedEvent;
  detail?: boolean;
}) {
  return (
    <PublicImage
      key={team.logoUrl}
      src={publishedAsset(team.logoUrl, event.id, 'teams/logos')}
      className="h-6 w-6 shrink-0 object-contain"
      fallback={
        <Users
          className={
            detail ? 'h-6 w-6 shrink-0 text-accent-foreground' : 'h-5 w-5 shrink-0'
          }
          strokeWidth={1.8}
          aria-hidden="true"
        />
      }
    />
  );
}

function PublishedTeams({ event, resourceId }: { event: PublishedEvent; resourceId?: string }) {
  const base = eventPath(event.slug, '/teams');
  const title = event.teamLabel === 'ทีม' ? 'ทีม' : `ทีม / ${event.teamLabel}`;
  const query = usePublicContent([event.slug, 'teams'], (signal) => readTeams(event, signal));
  return (
    <ContentResult query={query}>
      {(teams) => {
        if (!resourceId)
          return (
            <div className="grid min-w-0 content-start gap-4 [overflow-wrap:anywhere]">
              <Heading title={title}>ทีมที่เข้าร่วมงานกีฬา</Heading>
              {teams.length ? (
                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {teams.map((team) => (
                    <SupportingRecord
                      key={team.id}
                      href={itemPath(base, team.id)}
                      title={team.name}
                      icon={<TeamIcon event={event} team={team} />}
                    >
                      {team.shortName && <p className="m-0">{team.shortName}</p>}
                    </SupportingRecord>
                  ))}
                </div>
              ) : (
                <EmptyPanel>ยังไม่มีข้อมูลทีมที่เผยแพร่</EmptyPanel>
              )}
            </div>
          );
        const team = teams.find(({ id }) => id === resourceId);
        if (!team)
          return (
            <div className="grid min-w-0 content-start gap-4 [overflow-wrap:anywhere]">
              <Heading title={title} />
              <MissingDetail message="ไม่พบทีม" back={base} label="กลับรายการทีม" />
            </div>
          );
        return (
          <div className="grid min-w-0 content-start gap-4 [overflow-wrap:anywhere]">
            <Heading title={team.name}>ข้อมูล{event.teamLabel}สาธารณะ</Heading>
            <Card
              asChild
              className="grid min-w-0 content-start gap-3 border-border bg-card p-5 [overflow-wrap:anywhere]"
            >
              <section>
                <h2 className="flex items-center gap-3 text-[1.75rem] font-bold leading-[2.375rem] text-foreground">
                  <TeamIcon team={team} event={event} detail /> {team.shortName || team.name}
                </h2>
                {team.colorHex && (
                  <p className="m-0 flex items-center gap-2 text-sm text-muted-foreground">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-input"
                      style={{ backgroundColor: team.colorHex }}
                      aria-hidden="true"
                    />{' '}
                    สีประจำ{event.teamLabel} {team.colorHex}
                  </p>
                )}
              </section>
            </Card>
            <div className="flex flex-wrap items-center gap-2.5">
              <ShadcnButton
                asChild
                variant="outline"
                className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
              >
                <Link href={eventPath(event.slug, `/schedule?team=${team.id}`)}>
                  ตารางการแข่งขันของทีม
                </Link>
              </ShadcnButton>
              <ShadcnButton
                asChild
                variant="outline"
                className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
              >
                <Link href={eventPath(event.slug, `/results?team=${team.id}`)}>
                  ผลการแข่งขันของทีม
                </Link>
              </ShadcnButton>
              <ShadcnButton
                asChild
                variant="outline"
                className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
              >
                <Link href={eventPath(event.slug, `/medals?team=${team.id}`)}>เหรียญของทีม</Link>
              </ShadcnButton>
            </div>
            <RelatedMatches key={team.id} event={event} filter={['teamId', team.id]} />
            <ShadcnButton
              asChild
              variant="outline"
              className="justify-self-start rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
            >
              <Link href={base}>กลับรายการทีม</Link>
            </ShadcnButton>
          </div>
        );
      }}
    </ContentResult>
  );
}

function PublishedVenues({ event, resourceId }: { event: PublishedEvent; resourceId?: string }) {
  const base = eventPath(event.slug, '/venues');
  const query = usePublicContent([event.slug, 'venues'], (signal) => readVenues(event, signal));
  return (
    <ContentResult query={query}>
      {(venues) => {
        if (!resourceId)
          return (
            <div className="grid min-w-0 content-start gap-4 [overflow-wrap:anywhere]">
              <Heading title="สนามแข่งขัน">สถานที่จัดการแข่งขัน</Heading>
              {venues.length ? (
                <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                  {venues.map((venue) => (
                    <SupportingRecord
                      key={venue.id}
                      href={itemPath(base, venue.id)}
                      title={venue.name}
                      icon={<MapPin className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />}
                    >
                      {venue.locationNote && <p className="m-0">{venue.locationNote}</p>}
                    </SupportingRecord>
                  ))}
                </div>
              ) : (
                <EmptyPanel>ยังไม่มีข้อมูลสนามที่เผยแพร่</EmptyPanel>
              )}
            </div>
          );
        const venue = venues.find(({ id }) => id === resourceId);
        if (!venue)
          return (
            <div className="grid min-w-0 content-start gap-4 [overflow-wrap:anywhere]">
              <Heading title="สนามแข่งขัน" />
              <MissingDetail message="ไม่พบสนามแข่งขัน" back={base} label="กลับรายการสนาม" />
            </div>
          );
        const coordinates =
          venue.mapLat !== null && venue.mapLng !== null
            ? `${venue.mapLat}, ${venue.mapLng}`
            : undefined;
        const mapLink =
          publicHttpsUrl(venue.googleMapsUrl ?? undefined) ??
          (coordinates
            ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coordinates)}`
            : undefined);
        const mapImage = publishedAsset(venue.mapImageUrl, event.id, 'venues/maps');
        const unavailable = (
          <p className="m-0 text-sm text-muted-foreground">ยังไม่มีแผนที่สำหรับสนามนี้</p>
        );
        return (
          <div className="grid min-w-0 content-start gap-4 [overflow-wrap:anywhere]">
            <Heading title={venue.name}>{venue.locationNote}</Heading>
            <Card
              asChild
              className="grid min-h-[164px] min-w-0 content-center gap-3 border-border bg-card p-5 [overflow-wrap:anywhere]"
            >
              <section>
                <h2 className="text-base font-extrabold text-foreground">แผนที่สนาม</h2>
                <PublicImage
                  key={mapImage}
                  src={mapImage}
                  className="max-h-80 w-full rounded-xl object-cover"
                  alt={`แผนที่ ${venue.name}`}
                  fallback={mapLink ? undefined : unavailable}
                />
                {coordinates && (
                  <p className="m-0 text-sm text-muted-foreground">พิกัด {coordinates}</p>
                )}
                {mapLink && (
                  <ShadcnButton
                    asChild
                    variant="outline"
                    className="justify-self-start rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
                  >
                    <a href={mapLink} target="_blank" rel="noopener noreferrer">
                      เปิดแผนที่
                    </a>
                  </ShadcnButton>
                )}
              </section>
            </Card>
            <Card
              asChild
              className="grid min-w-0 content-start gap-3 border-border bg-card p-5 [overflow-wrap:anywhere]"
            >
              <section>
                <h2 className="text-base font-extrabold text-foreground">ข้อมูลสนาม</h2>
                <p className="m-0 text-sm text-foreground">{event.institution}</p>
                {venue.locationNote && (
                  <p className="m-0 text-sm text-muted-foreground">{venue.locationNote}</p>
                )}
              </section>
            </Card>
            <div className="flex flex-wrap items-center gap-2.5">
              <PublicShareButton
                path={itemPath(base, venue.id)}
                label="แชร์ลิงก์ / QR สนาม"
                title={`แชร์ข้อมูลสนาม ${venue.name}`}
              />
              <ShadcnButton
                asChild
                variant="outline"
                className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
              >
                <Link href={eventPath(event.slug, `/schedule?venue=${venue.id}`)}>
                  ตารางการแข่งขันที่สนามนี้
                </Link>
              </ShadcnButton>
            </div>
            <RelatedMatches key={venue.id} event={event} filter={['venueId', venue.id]} />
            <ShadcnButton
              asChild
              variant="outline"
              className="justify-self-start rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
            >
              <Link href={base}>กลับรายการสนาม</Link>
            </ShadcnButton>
          </div>
        );
      }}
    </ContentResult>
  );
}

export function PublishedMasterData({
  event,
  route,
}: {
  event: PublishedEvent;
  route: ScreenRoute;
}) {
  if (route.section === 'sports')
    return route.resourceId ? (
      <SportDetail event={event} slug={route.resourceId} />
    ) : (
      <SportList event={event} />
    );
  if (route.section === 'teams')
    return <PublishedTeams event={event} resourceId={route.resourceId} />;
  return <PublishedVenues event={event} resourceId={route.resourceId} />;
}
