'use client';

import { useId, useState } from 'react';
import dynamic from 'next/dynamic';
import type { MatchPreviewScope } from '../public-competition/published-views';
import type { PublishedEvent } from '../public-event-profile';
import { Heading } from '../public-competition/controls';
import { Button } from '../primitives';
import { eventPath, type ScreenRoute } from '../routes';
import { Action, Empty, Share } from '../ui';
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

const MatchPreview = dynamic(() => import('../public-competition/published-views').then(
  (module) => module.PublishedMatchPreview,
));

function RelatedMatches({ event, filter }: { event: PublishedEvent; filter: MatchPreviewScope }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return <div>
    <Button aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
      {open ? 'ซ่อนรายการแข่งขัน' : 'ดูรายการแข่งขัน'}
    </Button>
    <div id={id}>{open && <MatchPreview event={event} filter={filter} />}</div>
  </div>;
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
          <ul aria-label="ทีมที่ลงทะเบียน">
            {[...teams].map(([id, name]) => (
              <li key={id}>
                <Action href={eventPath(event.slug, `/teams/${id}`)}>{name}</Action>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>ยังไม่มีรายการทีมที่ลงทะเบียนในรุ่นนี้</Empty>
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
    <li>
      <p>
        {name} · {formats[format]}
      </p>
      <Action href={eventPath(event.slug, `/schedule?division=${id}`)}>ตารางการแข่งขัน {name}</Action>
      <Action href={eventPath(event.slug, `/bracket/${id}`)}>สายแข่งขันและอันดับ {name}</Action>
      <Button aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
        {expanded ? 'ซ่อน' : 'ดู'}ทีมที่ลงทะเบียน {name}
      </Button>
      <div id={id}>{expanded && <DivisionEntries event={event} id={id} />}</div>
    </li>
  );
}

function SportList({ event }: { event: PublishedEvent }) {
  const base = eventPath(event.slug, '/sports');
  const query = usePublicContent([event.slug, 'sports'], (signal) => readSports(event, signal));
  return (
    <>
      <Heading title="กีฬา">ชนิดกีฬาที่เปิดแสดงผล</Heading>
      <ContentResult query={query}>
        {(sports) =>
          sports.length ? (
            sports.map((sport) => (
              <SupportingRecord
                key={sport.id}
                href={itemPath(base, sport.slug)}
                title={sport.name}
                icon={<span className="vs-supporting-icon vs-sport-icon" aria-hidden="true" />}
              >
                <p>
                  {sport.sportCategory === 'team' ? 'ประเภททีม' : 'ประเภทบุคคล'} ·{' '}
                  {sport.divisions.length} รุ่นการแข่งขัน
                </p>
              </SupportingRecord>
            ))
          ) : (
            <Empty>ยังไม่มีชนิดกีฬาที่เผยแพร่</Empty>
          )
        }
      </ContentResult>
    </>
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
        <>
          <Heading title="กีฬา" />
          <MissingDetail message="ไม่พบชนิดกีฬา" back={base} label="กลับรายการกีฬา" />
        </>
      }
    >
      {(sport) => {
        const rulebook = publishedAsset(sport.rulebookUrl, event.id, 'rulebooks');
        return (
          <>
            <Heading title={sport.name}>รุ่นและระเบียบการแข่งขัน</Heading>
            <section className="vs-card vs-supporting-panel">
              <h2>ข้อมูลกีฬา</h2>
              <PublicImage
                key={sport.coverImage}
                src={publishedAsset(sport.coverImage, event.id, 'sports/covers')}
                className="vs-cover"
              />
              <p>{sport.sportCategory === 'team' ? 'ประเภททีม' : 'ประเภทบุคคล'}</p>
              {sport.description && <p>{sport.description}</p>}
              {sport.defaultVenueId && (
                <Action href={eventPath(event.slug, `/venues/${sport.defaultVenueId}`)}>
                  สนามหลัก
                </Action>
              )}
              {sport.divisions.length ? (
                <ul className="vs-stack" aria-label="รุ่นการแข่งขัน">
                  {sport.divisions.map((division) => (
                    <Division key={division.id} event={event} {...division} />
                  ))}
                </ul>
              ) : (
                <Empty>ยังไม่มีข้อมูลรุ่นการแข่งขัน</Empty>
              )}
            </section>
            <section className="vs-card vs-supporting-panel">
              <h2>ระเบียบการแข่งขัน</h2>
              {sport.rulesContent && <PublishedRichText body={sport.rulesContent} />}
              {rulebook ? (
                <a className="vs-supporting-inline" href={rulebook} referrerPolicy="no-referrer">
                  {sport.name} · PDF
                </a>
              ) : (
                <p className="vs-muted">
                  {sport.rulebookUrl
                    ? 'ไม่สามารถเปิดลิงก์ระเบียบการแข่งขัน'
                    : 'ยังไม่มีไฟล์ระเบียบการแข่งขัน PDF'}
                </p>
              )}
            </section>
            <RelatedMatches key={sport.id} event={event} filter={['sportId', sport.id]} />
            <Action href={base}>กลับรายการกีฬา</Action>
          </>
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

function PublishedTeams({ event, resourceId }: { event: PublishedEvent; resourceId?: string }) {
  const base = eventPath(event.slug, '/teams');
  const title = event.teamLabel === 'ทีม' ? 'ทีม' : `ทีม / ${event.teamLabel}`;
  const query = usePublicContent([event.slug, 'teams'], (signal) => readTeams(event, signal));
  return (
    <ContentResult query={query}>
      {(teams) => {
        if (!resourceId)
          return (
            <>
              <Heading title={title}>ทีมที่เข้าร่วมงานกีฬา</Heading>
              {teams.length ? (
                teams.map((team) => (
                  <SupportingRecord
                    key={team.id}
                    href={itemPath(base, team.id)}
                    title={team.name}
                    icon={<TeamIcon event={event} team={team} />}
                  >
                    {team.shortName && <p>{team.shortName}</p>}
                  </SupportingRecord>
                ))
              ) : (
                <Empty>ยังไม่มีข้อมูลทีมที่เผยแพร่</Empty>
              )}
            </>
          );
        const team = teams.find(({ id }) => id === resourceId);
        if (!team)
          return (
            <>
              <Heading title={title} />
              <MissingDetail message="ไม่พบทีม" back={base} label="กลับรายการทีม" />
            </>
          );
        return (
          <>
            <Heading title={team.name}>ข้อมูล{event.teamLabel}สาธารณะ</Heading>
            <section className="vs-card vs-supporting-panel">
              <h2 className="vs-supporting-identity vs-team-title">
                <TeamIcon team={team} event={event} detail /> {team.shortName || team.name}
              </h2>
              {team.colorHex && (
                <p className="vs-team-color">
                  <span style={{ backgroundColor: team.colorHex }} aria-hidden="true" /> สีประจำ
                  {event.teamLabel} {team.colorHex}
                </p>
              )}
            </section>
            <div className="vs-actions">
              <Action href={eventPath(event.slug, `/schedule?team=${team.id}`)}>ตารางการแข่งขันของทีม</Action>
              <Action href={eventPath(event.slug, `/results?team=${team.id}`)}>ผลการแข่งขันของทีม</Action>
              <Action href={eventPath(event.slug, `/medals?team=${team.id}`)}>เหรียญของทีม</Action>
            </div>
            <RelatedMatches key={team.id} event={event} filter={['teamId', team.id]} />
            <Action href={base}>กลับรายการทีม</Action>
          </>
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
            <>
              <Heading title="สนามแข่งขัน">สถานที่จัดการแข่งขัน</Heading>
              {venues.length ? (
                venues.map((venue) => (
                  <SupportingRecord
                    key={venue.id}
                    href={itemPath(base, venue.id)}
                    title={venue.name}
                  >
                    {venue.locationNote && <p>{venue.locationNote}</p>}
                  </SupportingRecord>
                ))
              ) : (
                <Empty>ยังไม่มีข้อมูลสนามที่เผยแพร่</Empty>
              )}
            </>
          );
        const venue = venues.find(({ id }) => id === resourceId);
        if (!venue)
          return (
            <>
              <Heading title="สนามแข่งขัน" />
              <MissingDetail message="ไม่พบสนามแข่งขัน" back={base} label="กลับรายการสนาม" />
            </>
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
        const unavailable = <p className="vs-muted">ยังไม่มีแผนที่สำหรับสนามนี้</p>;
        return (
          <>
            <Heading title={venue.name}>{venue.locationNote}</Heading>
            <section className="vs-card vs-supporting-panel vs-venue-map">
              <h2>แผนที่สนาม</h2>
              <PublicImage
                key={mapImage}
                src={mapImage}
                className="vs-cover"
                alt={`แผนที่ ${venue.name}`}
                fallback={mapLink ? undefined : unavailable}
              />
              {coordinates && <p>พิกัด {coordinates}</p>}
              {mapLink && <Action href={mapLink}>เปิดแผนที่</Action>}
            </section>
            <section className="vs-card vs-supporting-panel">
              <h2>ข้อมูลสนาม</h2>
              <p>{event.institution}</p>
              {venue.locationNote && <p>{venue.locationNote}</p>}
            </section>
            <Share path={itemPath(base, venue.id)} label="แชร์ลิงก์ / QR สนาม" />
            <Action href={eventPath(event.slug, `/schedule?venue=${venue.id}`)}>ตารางการแข่งขันที่สนามนี้</Action>
            <RelatedMatches key={venue.id} event={event} filter={['venueId', venue.id]} />
            <Action href={base}>กลับรายการสนาม</Action>
          </>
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
