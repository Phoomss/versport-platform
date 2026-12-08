'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { presets, type EventData, type SportEvent } from './contracts';
import { PublicLayout } from './layouts';
import { Input, Select } from './primitives';
import { eventPath, publicMore, type ScreenRoute } from './routes';
import {
  Action,
  Brand,
  dateLabel,
  Empty,
  Field,
  Hero,
  MatchCard,
  matchStatusLabels,
  Notice,
  RecordLink,
  resultStatusLabels,
  Share,
  timeLabel,
} from './ui';

export function Directory({ events }: { events: SportEvent[] }) {
  return (
    <main id="main-content" className="vs-public vs-directory">
      <header className="vs-public-header">
        <Brand />
        <Action href="/login">เข้าสู่ระบบ</Action>
      </header>
      <h1>งานกีฬาสาธารณะ</h1>
      {events.length ? (
        <div className="vs-stack">
          {events.map((event) => (
            <RecordLink
              key={event.slug}
              href={eventPath(event.slug)}
              title={event.title}
              description={event.institution}
            />
          ))}
        </div>
      ) : (
        <Empty>ยังไม่มีงานกีฬาที่เผยแพร่</Empty>
      )}
    </main>
  );
}

const dayFormat = new Intl.DateTimeFormat('sv-SE', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Asia/Bangkok',
});

export function Schedule({ data, results = false }: { data: EventData; results?: boolean }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [day, sport, team, venue, status] = ['date', 'sport', 'team', 'venue', 'status'].map(
    (key) => params.get(key) ?? '',
  );
  function filter(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }
  const baseline = results
    ? data.matches.filter(
        (match) => match.scoreDisplay !== null || match.matchStatus === 'finished',
      )
    : data.matches;
  const matches = baseline.filter(
    (match) =>
      (!day || (match.startsAt && dayFormat.format(new Date(match.startsAt)) === day)) &&
      (!sport ||
        data.divisions.some(
          (division) => division.id === match.divisionId && division.sportId === sport,
        )) &&
      (!team || [match.homeId, match.awayId].includes(team)) &&
      (!venue || match.venueId === venue) &&
      (!status || (results ? match.resultStatus : match.matchStatus) === status),
  );
  const statuses = results ? resultStatusLabels : matchStatusLabels;
  return (
    <div className="vs-stack">
      <div className="vs-card vs-filters">
        <Field label="วันที่">
          <Input type="date" value={day} onChange={(e) => filter('date', e.target.value)} />
        </Field>
        <Field label="กีฬา">
          <Select value={sport} onChange={(e) => filter('sport', e.target.value)}>
            <option value="">ทุกกีฬา</option>
            {data.sports.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={data.event.teamLabel}>
          <Select value={team} onChange={(e) => filter('team', e.target.value)}>
            <option value="">ทุก{data.event.teamLabel}</option>
            {data.teams.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="สนาม">
          <Select value={venue} onChange={(e) => filter('venue', e.target.value)}>
            <option value="">ทุกสนาม</option>
            {data.venues.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="สถานะ">
          <Select value={status} onChange={(e) => filter('status', e.target.value)}>
            <option value="">ทุกสถานะ</option>
            {Object.entries(statuses).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        {(day || sport || team || venue || status) && (
          <button className="vs-button" onClick={() => router.replace(pathname, { scroll: false })}>
            ล้างตัวกรอง
          </button>
        )}
      </div>
      {matches.length ? (
        matches.map((match) => (
          <MatchCard
            key={match.id}
            match={match}
            data={data}
            href={eventPath(data.event.slug, `/matches/${match.id}`)}
          />
        ))
      ) : (
        <Empty>{baseline.length ? 'ไม่พบการแข่งขันที่ตรงกับตัวกรอง' : 'ยังไม่มีรายการแข่งขัน'}</Empty>
      )}
    </div>
  );
}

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

function PublicContent({ route, data }: { route: ScreenRoute; data: EventData }) {
  const { section, resourceId } = route;
  const { slug } = data.event;
  const params = useSearchParams();
  const category = params.get('category') ?? '';
  const router = useRouter();
  const path = (tail: string) => eventPath(slug, tail);
  if (section === 'schedule' || section === 'results')
    return <Schedule data={data} results={section === 'results'} />;
  if (section === 'matches') {
    const match = data.matches.find((item) => item.id === resourceId);
    if (!match) return <Notice kind="error">ไม่พบการแข่งขัน</Notice>;
    return (
      <div className="vs-stack">
        <MatchCard match={match} data={data} />
        <div className="vs-card">
          <p>
            {dateLabel(match.startsAt)} · {timeLabel(match.startsAt)}
          </p>
          <p>
            แมตช์ {match.id} · {resultStatusLabels[match.resultStatus]}
          </p>
        </div>
        <div className="vs-actions">
          {match.venueId && <Action href={path(`/venues/${match.venueId}`)}>ข้อมูลสนาม</Action>}
          <Action href={path(`/bracket/${match.divisionId}`)}>ดูสายแข่งขัน</Action>
        </div>
        <Share path={path(`/matches/${match.id}`)} />
      </div>
    );
  }
  if (section === 'news') {
    const record = data.news.find((item) => item.slug === resourceId);
    if (resourceId)
      return record ? (
        <article className="vs-card vs-stack">
          <p>
            {record.category} · {dateLabel(record.publishedAt)}
          </p>
          <h2>{record.name}</h2>
          {record.coverUrl && <img className="vs-cover" src={record.coverUrl} alt="" />}
          <p className="vs-preserve">{record.body}</p>
          <Share path={path(`/news/${record.slug}`)} />
        </article>
      ) : (
        <Notice kind="error">ไม่พบข่าวที่เผยแพร่</Notice>
      );
    const items = data.news.filter((item) => !category || item.category === category);
    return (
      <div className="vs-stack">
        <Field label="หมวดหมู่">
          <Select
            value={category}
            onChange={(e) =>
              router.replace(
                path('/news') +
                  (e.target.value ? `?category=${encodeURIComponent(e.target.value)}` : ''),
              )
            }
          >
            <option value="">ทุกหมวดหมู่</option>
            {[...new Set(data.news.map((item) => item.category))].map((value) => (
              <option key={value}>{value}</option>
            ))}
          </Select>
        </Field>
        {items.length ? (
          items.map((item) => (
            <RecordLink
              key={item.id}
              href={path(`/news/${item.slug}`)}
              title={item.name}
              description={`${item.category}${item.pinned ? ' · ปักหมุด' : ''} · ${dateLabel(item.publishedAt)}`}
            />
          ))
        ) : (
          <Empty>{category ? 'ไม่พบข่าวในหมวดหมู่นี้' : 'ยังไม่มีข่าวเผยแพร่'}</Empty>
        )}
      </div>
    );
  }
  if (section === 'sports') {
    if (!resourceId)
      return data.sports.length ? (
        <div className="vs-stack">
          {data.sports.map((item) => (
            <RecordLink
              key={item.id}
              href={path(`/sports/${item.slug}`)}
              title={item.name}
              description={item.description}
            />
          ))}
        </div>
      ) : (
        <Empty />
      );
    const sport = data.sports.find((item) => item.slug === resourceId);
    return sport ? (
      <article className="vs-card vs-stack">
        <h2>{sport.name}</h2>
        {sport.imageUrl && <img className="vs-cover" src={sport.imageUrl} alt="" />}
        <p>{sport.description}</p>
        <p>
          {data.divisions
            .filter((item) => item.sportId === sport.id)
            .map((item) => item.name)
            .join(' · ')}
        </p>
        {/^(data:application\/pdf;base64,|https:\/\/)/.test(sport.ruleUrl) && (
          <a className="vs-button" href={sport.ruleUrl} download="competition-rules.pdf">
            ดาวน์โหลดระเบียบการแข่งขัน PDF
          </a>
        )}
        <Action href={path(`/schedule?sport=${sport.id}`)}>ดูตารางการแข่งขัน</Action>
      </article>
    ) : (
      <Notice kind="error">ไม่พบชนิดกีฬา</Notice>
    );
  }
  if (section === 'teams') {
    if (!resourceId)
      return data.teams.length ? (
        <div className="vs-stack">
          {data.teams.map((item) => (
            <RecordLink
              key={item.id}
              href={path(`/teams/${item.id}`)}
              title={item.name}
              description={item.abbreviation}
            />
          ))}
        </div>
      ) : (
        <Empty />
      );
    const team = data.teams.find((item) => item.id === resourceId);
    return team ? (
      <article className="vs-card vs-stack">
        <h2>{team.name}</h2>
        {team.logoUrl && <img className="vs-team-logo" src={team.logoUrl} alt="" />}
        <p>{team.description}</p>
        <p>
          {data.entries
            .filter((item) => item.teamId === team.id)
            .map(
              (entry) => data.divisions.find((division) => division.id === entry.divisionId)?.name,
            )
            .filter(Boolean)
            .join(' · ')}
        </p>
        <Action href={path(`/schedule?team=${team.id}`)}>ดูตารางของ{data.event.teamLabel}</Action>
      </article>
    ) : (
      <Notice kind="error">ไม่พบทีม</Notice>
    );
  }
  if (section === 'venues') {
    if (!resourceId)
      return data.venues.length ? (
        <div className="vs-stack">
          {data.venues.map((item) => (
            <RecordLink
              key={item.id}
              href={path(`/venues/${item.id}`)}
              title={item.name}
              description={item.notes}
            />
          ))}
        </div>
      ) : (
        <Empty />
      );
    const venue = data.venues.find((item) => item.id === resourceId);
    if (!venue) return <Notice kind="error">ไม่พบสนามแข่งขัน</Notice>;
    const hasCoordinates = venue.latitude !== undefined && venue.longitude !== undefined;
    return (
      <article className="vs-card vs-stack">
        <h2>{venue.name}</h2>
        <p>{venue.notes}</p>
        {hasCoordinates && (
          <a
            className="vs-button"
            href={`https://maps.google.com/?q=${venue.latitude},${venue.longitude}`}
          >
            เปิดแผนที่
          </a>
        )}
        {!hasCoordinates && /^https:\/\//.test(venue.mapUrl) && (
          <a className="vs-button" href={venue.mapUrl}>
            เปิดภาพแผนที่
          </a>
        )}
        {!hasCoordinates && !venue.mapUrl && <Empty>ยังไม่มีแผนที่สำหรับสนามนี้</Empty>}
        <Share path={path(`/venues/${venue.id}`)} />
      </article>
    );
  }
  if (section === 'bracket') {
    const division = data.divisions.find((row) => row.id === resourceId);
    if (!division) return <Notice kind="error">ไม่พบรุ่นการแข่งขัน</Notice>;
    const slots = data.bracket.filter((slot) =>
      data.matches.some((match) => match.id === slot.matchId && match.divisionId === division.id),
    );
    return (
      <div className="vs-stack">
        <Field label="รุ่นการแข่งขัน">
          <Select
            value={division.id}
            onChange={(e) => router.push(path(`/bracket/${e.target.value}`))}
          >
            {data.divisions.map((item) => (
              <option key={item.id} value={item.id}>
                {data.sports.find((sport) => sport.id === item.sportId)?.name} · {item.name}
              </option>
            ))}
          </Select>
        </Field>
        {slots.length ? (
          <ol className="vs-stack">
            {slots.map((slot) => (
              <li key={slot.matchId}>
                <RecordLink
                  href={path(`/matches/${slot.matchId}`)}
                  title={`${slot.home} — ${slot.bye ? 'บาย' : slot.away}`}
                  description={`${slot.label}${slot.nextMatchId ? ` · ไปยัง ${slot.nextMatchId}` : ''}`}
                />
              </li>
            ))}
          </ol>
        ) : (
          <Empty>ยังไม่มีสายแข่งขันของรุ่นนี้</Empty>
        )}
      </div>
    );
  }
  if (section === 'medals')
    return (
      <div className="vs-stack">
        {data.medals.length ? (
          <div className="vs-card vs-table-wrap">
            <table className="vs-table">
              <thead>
                <tr>
                  {['อันดับ', data.event.teamLabel, 'ทอง', 'เงิน', 'ทองแดง'].map((label) => (
                    <th key={label} scope="col">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.medals.map((row) => (
                  <tr key={row.team}>
                    <td>{row.rank}</td>
                    <th scope="row">{row.team}</th>
                    <td>{row.gold}</td>
                    <td>{row.silver}</td>
                    <td>{row.bronze}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>ยังไม่มีตารางเหรียญที่เผยแพร่</Empty>
        )}
        <Share path={path('/medals')} />
      </div>
    );
  if (section === 'about') return <AboutDevelopers />;
  const firstDivision = data.divisions[0]?.id;
  return (
    <div className="vs-stack">
      {publicMore.map(([key, [, label]]) =>
        key === 'bracket' && !firstDivision ? null : (
          <RecordLink
            href={path(key === 'bracket' ? `/bracket/${firstDivision}` : `/${key}`)}
            key={key}
            title={label}
          />
        ),
      )}
      <Action href="/login">เข้าสู่ระบบ</Action>
      <Action href="/">ดูงานทั้งหมด</Action>
    </div>
  );
}

export function AboutDevelopers() {
  return (
    <section className="vs-card vs-stack">
      <h2>ทีมพัฒนา Versport</h2>
      <p>รายละเอียดชื่อและบทบาทของผู้พัฒนารอข้อมูลที่ทีมงานยืนยัน</p>
    </section>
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
  const selected = ['home', 'schedule', 'results'].includes(route.section) ? route.section : 'more';
  return (
    <PublicLayout event={event} theme={theme} selected={selected} home={home}>
      {home ? (
        <PublicHome data={data} />
      ) : (
        <>
          <h1>{route.title}</h1>
          <PublicContent route={route} data={data} />
        </>
      )}
    </PublicLayout>
  );
}
