import {
  ArrowUpRight,
  CalendarDays,
  Grid2X2,
  List,
  School,
  Trophy,
  Users,
  Activity,
} from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { formatThaiEventDateRange } from '../public-supporting/date-range';
import { eventPath } from '../routes';
import {
  eventFallback,
  eventStatuses,
  type EventStatus,
  type HomeDetails,
  type HomeEvent,
} from './model';
import { button, HomePhoto, HomeSearch, panel, primary } from './ui';

export type CatalogEntry = { event: HomeEvent; status: EventStatus; details?: HomeDetails };
export const explorerPageSize = 8;
export type ExplorerFilters = {
  search: string;
  sport: string;
  institution: string;
  year: string;
  status: EventStatus | 'all';
  view: 'list' | 'grid';
  sort: 'newest' | 'earliest' | 'name';
  page: number;
};

function Status({ status }: { status: EventStatus }) {
  return (
    <span
      className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold
      ${
        status === 'active'
          ? 'border-transparent bg-[var(--home-lime)] text-[var(--home-ink)]'
          : 'border-current/20 bg-black/5 text-current dark:bg-white/10'
      }`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {eventStatuses[status]}
    </span>
  );
}

function DateRange({ event }: { event: HomeEvent }) {
  const dates = formatThaiEventDateRange(event.startsAt, event.endsAt);
  return (
    dates && (
      <span className="inline-flex items-center gap-2">
        <CalendarDays className="size-4 shrink-0" aria-hidden="true" />
        {dates}
      </span>
    )
  );
}

function EventMeta({ event }: { event: HomeEvent }) {
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
      <span className="inline-flex min-w-0 items-center gap-2 [overflow-wrap:anywhere]">
        <School className="size-4 shrink-0" aria-hidden="true" />
        {event.institution}
      </span>
      <DateRange event={event} />
    </div>
  );
}

function QuickLinks({ event, onPhoto = false }: { event: HomeEvent; onPhoto?: boolean }) {
  const link = onPhoto
    ? `${button} border-white/35 !bg-black/65 text-white hover:border-white`
    : button;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {onPhoto && (
        <Link className={primary} href={eventPath(event.slug)}>
          เข้าชมงาน <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      )}
      <Link className={link} href={eventPath(event.slug, '/schedule')}>
        <CalendarDays className="size-4" aria-hidden="true" /> ตารางแข่ง
      </Link>
      <Link className={link} href={eventPath(event.slug, '/results')}>
        <Trophy className="size-4" aria-hidden="true" /> ผลการแข่งขัน
      </Link>
    </div>
  );
}

function EventCover({ event }: { event: HomeEvent }) {
  return (
    <>
      <HomePhoto src={event.theme.assets?.banner?.src} fallback={eventFallback(event.slug)} />
      {event.theme.assets?.logo && (
        <div className="absolute bottom-3 left-3 size-12 overflow-hidden rounded-xl border border-white/50 bg-white shadow">
          <HomePhoto src={event.theme.assets.logo.src} contained />
        </div>
      )}
    </>
  );
}

export function FeaturedEvent({ entry: { event, status } }: { entry: CatalogEntry }) {
  return (
    <article className="group relative isolate flex min-h-[22rem] min-w-0 flex-col justify-between overflow-hidden rounded-[1.65rem] border border-white/20 bg-[#151e10] p-5 text-white shadow-xl motion-safe:transition motion-safe:duration-500 motion-safe:hover:[transform:perspective(1200px)_rotateX(2deg)_translateY(-5px)] sm:p-6">
      <div className="absolute inset-0 -z-10 grid place-items-center">
        <HomePhoto src={event.theme.assets?.banner?.src} fallback={eventFallback(event.slug)} />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/70 via-black/20 to-black/95" />
      <Status status={status} />
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          {event.theme.assets?.logo && (
            <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-white">
              <HomePhoto src={event.theme.assets.logo.src} contained />
            </div>
          )}
          <h3 className="text-2xl font-extrabold leading-tight [overflow-wrap:anywhere]">
            {event.title}
          </h3>
        </div>
        <EventMeta event={event} />
        <QuickLinks event={event} onPhoto />
      </div>
    </article>
  );
}

function ExplorerEvent({
  entry: { event, status, details },
  grid,
}: {
  entry: CatalogEntry;
  grid: boolean;
}) {
  return (
    <article
      className={`${panel} group grid gap-4 p-3 motion-safe:transition-all motion-safe:hover:-translate-y-1 sm:p-4
    ${grid ? 'grid-cols-1' : 'sm:grid-cols-[minmax(10rem,29%)_1fr]'}`}
    >
      <div
        className={`relative grid min-h-40 place-items-center overflow-hidden rounded-[1rem] bg-gradient-to-br from-[#11170b] to-[#354d0a] ${grid ? 'aspect-[2/1]' : ''}`}
      >
        <EventCover event={event} />
      </div>
      <div className="flex min-w-0 flex-col justify-between gap-3 px-1 py-1">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <Status status={status} />
            <h3 className="text-xl font-extrabold [overflow-wrap:anywhere] sm:text-2xl">
              <Link
                className="inline-flex min-h-11 items-center hover:underline"
                href={eventPath(event.slug)}
              >
                {event.title}
              </Link>
            </h3>
            <div className="text-[var(--home-muted)]">
              <EventMeta event={event} />
            </div>
          </div>
          <Link
            aria-label={`เข้าชม ${event.title}`}
            className={`${primary} size-11 shrink-0 !p-0`}
            href={eventPath(event.slug)}
          >
            <ArrowUpRight aria-hidden="true" className="size-5" />
          </Link>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--home-line)] pt-2">
          <div className="flex flex-wrap gap-3 text-sm text-[var(--home-muted)]">
            {details?.sports && (
              <span className="inline-flex items-center gap-1">
                <Trophy className="size-4" aria-hidden="true" />
                {details.sports.length} กีฬา
              </span>
            )}
            {details?.teamCount !== undefined && (
              <span className="inline-flex items-center gap-1">
                <Users className="size-4" aria-hidden="true" />
                {details.teamCount} ทีม
              </span>
            )}
            {details?.matches && (
              <span className="inline-flex items-center gap-1">
                <Activity className="size-4" aria-hidden="true" />
                {details.matches.length} แมตช์
              </span>
            )}
          </div>
          <QuickLinks event={event} />
        </div>
      </div>
    </article>
  );
}

function SelectFilter({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <label className="grid min-w-0 gap-1.5 text-xs font-semibold text-[var(--home-muted)]">
      {label}
      <select
        className="min-h-11 w-full rounded-xl border border-[var(--home-line)] bg-[var(--home-panel)] px-2.5 text-sm text-[var(--home-text)]"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {children}
      </select>
    </label>
  );
}

export function Explorer({
  entries,
  filters,
  counts,
  sports,
  institutions,
  years,
  change,
  reset,
  total,
}: {
  entries: CatalogEntry[];
  filters: ExplorerFilters;
  counts: Record<string, number>;
  sports: { slug: string; name: string }[];
  institutions: string[];
  years: string[];
  change: (changes: Partial<ExplorerFilters>, replace?: boolean) => void;
  reset: () => void;
  total: number;
}) {
  const grid = filters.view === 'grid';
  const pages = Math.ceil(entries.length / explorerPageSize);
  const page = Math.min(filters.page, Math.max(1, pages));
  return (
    <>
      <div className={`${panel} space-y-3 bg-[var(--home-glass)] p-3 backdrop-blur-xl sm:p-5`}>
        <HomeSearch
          label="ค้นหาในรายการงานกีฬา"
          value={filters.search}
          onChange={(search) => change({ search, page: 1 }, true)}
          onSearch={() => change({ page: 1 })}
        />
        <div className="grid grid-cols-2 gap-3 border-t border-[var(--home-line)] pt-3 md:grid-cols-4">
          <SelectFilter
            label="ประเภทกีฬา"
            value={filters.sport}
            onChange={(sport) => change({ sport })}
          >
            <option value="">ทุกประเภทกีฬา</option>
            {sports.map((sport) => (
              <option key={sport.slug} value={sport.slug}>
                {sport.name}
              </option>
            ))}
          </SelectFilter>
          <SelectFilter
            label="สถาบัน"
            value={filters.institution}
            onChange={(institution) => change({ institution })}
          >
            <option value="">ทุกสถาบัน</option>
            {institutions.map((institution) => (
              <option key={institution}>{institution}</option>
            ))}
          </SelectFilter>
          <SelectFilter
            label="ปีการแข่งขัน"
            value={filters.year}
            onChange={(year) => change({ year })}
          >
            <option value="">ทุกปี</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {Number(year) + 543}
              </option>
            ))}
          </SelectFilter>
          <SelectFilter
            label="จัดเรียง"
            value={filters.sort}
            onChange={(sort) => change({ sort: sort as ExplorerFilters['sort'] })}
          >
            <option value="newest">งานล่าสุด</option>
            <option value="earliest">วันเริ่มก่อน</option>
            <option value="name">ชื่องาน</option>
          </SelectFilter>
        </div>
      </div>
      <div className="flex flex-wrap justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="สถานะงานกีฬา">
          {(['all', 'active', 'upcoming', 'archived'] as const).map((status) => (
            <button
              key={status}
              type="button"
              aria-pressed={filters.status === status}
              onClick={() => change({ status })}
              className={filters.status === status ? primary : button}
            >
              {status === 'all' ? 'ทั้งหมด' : eventStatuses[status]} ({counts[status] ?? 0})
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="รูปแบบการแสดง">
          <button type="button" className={button} onClick={reset}>
            ล้างตัวกรอง
          </button>
          <button
            type="button"
            aria-label="มุมมองรายการ"
            aria-pressed={!grid}
            className={!grid ? primary : button}
            onClick={() => change({ view: 'list', page })}
          >
            <List aria-hidden="true" className="size-4" />
          </button>
          <button
            type="button"
            aria-label="มุมมองตาราง"
            aria-pressed={grid}
            className={grid ? primary : button}
            onClick={() => change({ view: 'grid', page })}
          >
            <Grid2X2 aria-hidden="true" className="size-4" />
          </button>
        </div>
      </div>
      <p className="text-sm text-[var(--home-muted)]" role="status">
        พบ {entries.length} จาก {total} งานกีฬา
      </p>
      {entries.length ? (
        <div className={`grid gap-4 ${grid ? 'sm:grid-cols-2' : ''}`}>
          {entries.slice((page - 1) * explorerPageSize, page * explorerPageSize).map((entry) => (
            <ExplorerEvent key={entry.event.slug} entry={entry} grid={grid} />
          ))}
        </div>
      ) : (
        <div className={`${panel} p-6 text-center text-[var(--home-muted)]`}>
          {filters.status === 'archived' &&
          !filters.search &&
          !filters.sport &&
          !filters.institution &&
          !filters.year
            ? 'ยังไม่มีงานกีฬาย้อนหลัง'
            : 'ไม่พบงานกีฬาที่ตรงกับตัวกรอง'}
        </div>
      )}
      {pages > 1 && (
        <nav aria-label="หน้ารายการงานกีฬา" className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            className={button}
            disabled={page === 1}
            onClick={() => change({ page: page - 1 })}
          >
            ก่อนหน้า
          </button>
          <span>
            หน้า {page} / {pages}
          </span>
          <button
            type="button"
            className={button}
            disabled={page === pages}
            onClick={() => change({ page: page + 1 })}
          >
            ถัดไป
          </button>
        </nav>
      )}
    </>
  );
}
