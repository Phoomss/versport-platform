'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Archive,
  Award,
  CalendarDays,
  ChevronRight,
  Landmark,
  Medal,
  RefreshCw,
  Search,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShadcnInput } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { ShadcnSkeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { SportEvent } from '../contracts';
import { eventPath } from '../routes';

export type PublicDirectoryFilter = 'all' | 'active' | 'archived';

export interface PublicDirectoryCounts {
  all: number;
  active: number;
  archived: number;
}

const thaiDayFormatter = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
  day: 'numeric',
  timeZone: 'Asia/Bangkok',
});

const thaiMonthYearFormatter = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Bangkok',
});

const thaiFullDateFormatter = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Bangkok',
});

const thaiDayMonthFormatter = new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
  day: 'numeric',
  month: 'long',
  timeZone: 'Asia/Bangkok',
});

function parseDateValue(value?: string): Date | null {
  if (!value) return null;
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00+07:00` : value;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatThaiEventDateRange(startsAt?: string, endsAt?: string): string | null {
  const start = parseDateValue(startsAt);
  const end = parseDateValue(endsAt);
  if (!start && !end) return null;
  if (start && !end) return thaiFullDateFormatter.format(start);
  if (!start && end) return thaiFullDateFormatter.format(end);

  const startMonthYear = thaiMonthYearFormatter.format(start!);
  const endMonthYear = thaiMonthYearFormatter.format(end!);
  const startDay = thaiDayFormatter.format(start!);
  const endDay = thaiDayFormatter.format(end!);

  if (startMonthYear === endMonthYear) {
    if (startDay === endDay) {
      return `${startDay} ${startMonthYear}`;
    }
    return `${startDay}-${endDay} ${startMonthYear}`;
  }

  const startYear = start!.getUTCFullYear();
  const endYear = end!.getUTCFullYear();
  if (startYear === endYear) {
    return `${thaiDayMonthFormatter.format(start!)} - ${thaiFullDateFormatter.format(end!)}`;
  }

  return `${thaiFullDateFormatter.format(start!)} - ${thaiFullDateFormatter.format(end!)}`;
}

function VersportWordmark() {
  return (
    <Link
      href="/"
      className="inline-flex min-h-[44px] items-center gap-2 text-[1.45rem] font-extrabold italic leading-none tracking-tight text-[#111710] transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#44634f] focus-visible:ring-offset-2 rounded-lg px-1 -ml-1"
    >
      <svg
        width="26"
        height="24"
        viewBox="0 0 30 27"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M0 2.7H7.05882L15 18.9L22.9412 2.7H30L17.6471 27H11.4706L0 2.7Z" fill="#99D61F" />
      </svg>
      <span>versport</span>
    </Link>
  );
}

const ACTIVE_CARD_ICONS = [Trophy, Medal, Award] as const;

function EventCardArtwork({
  event,
  index,
  featured = false,
}: {
  event: SportEvent;
  index: number;
  featured?: boolean;
}) {
  const [imageError, setImageError] = useState(false);
  const logoSrc = event.theme.assets?.logo?.src;
  const isArchived = event.status === 'archived';
  const FallbackIcon = isArchived ? Archive : ACTIVE_CARD_ICONS[index % ACTIVE_CARD_ICONS.length]!;

  return (
    <div
      className={cn(
        'flex h-[84px] w-[84px] shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#eaf1e8] text-[#2c5238] sm:h-[96px] sm:w-[96px]',
        featured && 'sm:h-32 sm:w-32',
      )}
      aria-hidden="true"
    >
      {logoSrc && !imageError ? (
        <img
          src={logoSrc}
          alt=""
          onError={() => setImageError(true)}
          className="h-full w-full object-contain p-2.5"
        />
      ) : (
        <FallbackIcon className="h-10 w-10 sm:h-11 sm:w-11" strokeWidth={1.7} />
      )}
    </div>
  );
}

function EventDirectoryCard({
  event,
  index,
  featured = false,
}: {
  event: SportEvent;
  index: number;
  featured?: boolean;
}) {
  const isArchived = event.status === 'archived';
  const dateRange = formatThaiEventDateRange(event.startsAt, event.endsAt);

  return (
    <Card
      asChild
      className="group border-[#e2e7e0] bg-white shadow-[0_1px_3px_rgba(17,23,16,0.03)] transition-all duration-150 hover:border-[#b7cab2] hover:shadow-[0_8px_24px_rgba(17,23,16,0.06)]"
    >
      <article className="overflow-hidden rounded-2xl">
        <Link
          href={eventPath(event.slug)}
          className={cn(
            'flex min-h-[124px] items-center gap-4 rounded-2xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:p-5',
            featured && 'sm:gap-6 sm:p-7',
          )}
        >
          <EventCardArtwork event={event} index={index} featured={featured} />
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <Badge
              className={cn(
                'rounded-full px-2.5 py-0.5 text-[0.72rem] font-semibold leading-4',
                isArchived ? 'bg-[#eaedeb] text-[#3e4742]' : 'bg-[#e0f0da] text-[#1f4f2d]',
              )}
            >
              {isArchived ? 'งานย้อนหลัง' : 'งานปัจจุบัน'}
            </Badge>

            <h3
              className={cn(
                'mt-0.5 line-clamp-2 text-base font-bold leading-snug text-[#111710] sm:text-[1.125rem]',
                featured && 'sm:text-2xl',
              )}
            >
              {event.title}
            </h3>

            <p className="flex max-w-full items-center gap-1.5 text-xs text-[#4b564d] sm:text-sm">
              <Landmark className="h-3.5 w-3.5 shrink-0 text-[#4b564d]" aria-hidden="true" />
              <span className="truncate">{event.institution}</span>
            </p>

            {dateRange && (
              <p className="flex max-w-full items-center gap-1.5 text-xs text-[#4b564d] sm:text-sm">
                <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#4b564d]" aria-hidden="true" />
                <span className="truncate">{dateRange}</span>
              </p>
            )}

            {featured && event.description && (
              <p className="mt-1 hidden text-sm text-muted-foreground sm:line-clamp-2">
                {event.description}
              </p>
            )}
            <span className="mt-1.5 inline-flex min-h-11 items-center gap-1 text-sm font-bold text-accent-foreground">
              {isArchived ? 'เข้าชมงานย้อนหลัง' : 'เข้าชมงานกีฬา'}
              <ChevronRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </div>
        </Link>
        <nav
          aria-label={`ทางลัด ${event.title}`}
          className="flex flex-wrap gap-2 border-t border-border px-4 py-3 sm:px-5"
        >
          <ShadcnButton asChild size="sm">
            <Link href={eventPath(event.slug, '/schedule')}>
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              ตารางแข่ง
            </Link>
          </ShadcnButton>
          <ShadcnButton asChild size="sm">
            <Link href={eventPath(event.slug, '/results')}>
              <Medal className="h-4 w-4" aria-hidden="true" />
              ผลการแข่งขัน
            </Link>
          </ShadcnButton>
        </nav>
      </article>
    </Card>
  );
}

function DirectorySkeletonGrid() {
  return (
    <div
      className="grid grid-cols-1 gap-4 md:grid-cols-2"
      role="status"
      aria-label="กำลังโหลดรายการงานกีฬา"
    >
      <span className="sr-only">กำลังโหลดรายการงานกีฬา</span>
      {Array.from({ length: 4 }).map((_, idx) => (
        <Card
          key={idx}
          className="flex min-h-[124px] items-center gap-4 border-[#e2e7e0] bg-white p-4 sm:p-5"
        >
          <ShadcnSkeleton className="h-[84px] w-[84px] shrink-0 rounded-2xl bg-[#eaf1e8]/80 sm:h-[96px] sm:w-[96px]" />
          <div className="flex flex-1 flex-col gap-2">
            <ShadcnSkeleton className="h-5 w-24 rounded-full bg-[#e8ede6]" />
            <ShadcnSkeleton className="h-5 w-3/4 rounded-md bg-[#e8ede6]" />
            <ShadcnSkeleton className="h-4 w-2/3 rounded-md bg-[#eff3ee]" />
            <ShadcnSkeleton className="mt-1 h-4 w-40 rounded-md bg-[#eff3ee]" />
          </div>
        </Card>
      ))}
    </div>
  );
}

export interface PublicDirectoryViewProps {
  events: SportEvent[];
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  statusFilter: PublicDirectoryFilter;
  onStatusFilterChange: (value: PublicDirectoryFilter) => void;
  totalCount?: number;
  counts?: PublicDirectoryCounts;
  onResetFilters?: () => void;
  loading?: boolean;
  fetching?: boolean;
  error?: string | null;
  onRetry?: () => void;
  staffHref?: string;
  staffLabel?: string;
  pagination?: {
    page: number;
    totalPages: number;
    disabled: boolean;
    onPageChange: (page: number) => void;
  };
}

const FILTER_OPTIONS: readonly { value: PublicDirectoryFilter; label: string }[] = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'active', label: 'งานปัจจุบัน' },
  { value: 'archived', label: 'ดูย้อนหลัง' },
];

export function PublicDirectoryView({
  events,
  searchQuery,
  onSearchQueryChange,
  statusFilter,
  onStatusFilterChange,
  totalCount,
  counts,
  onResetFilters,
  loading = false,
  fetching = false,
  error = null,
  onRetry,
  staffHref = '/login',
  staffLabel = 'เข้าสู่ระบบเจ้าหน้าที่',
  pagination,
}: PublicDirectoryViewProps) {
  const displayCount = totalCount ?? events.length;
  const hasFilters = statusFilter !== 'all' || searchQuery.trim().length > 0;

  const sectionLabel =
    statusFilter === 'active'
      ? 'งานปัจจุบัน'
      : statusFilter === 'archived'
        ? 'งานกีฬาย้อนหลัง'
        : 'งานกีฬาทั้งหมด';

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[#f8faf7] text-[#111710]">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#e5eae3] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <VersportWordmark />

          <div className="flex items-center gap-5">
            {/* Desktop active nav item */}
            <nav aria-label="เมนูหลัก" className="hidden items-center sm:flex">
              <Link
                href="/"
                aria-current="page"
                className="relative inline-flex min-h-[44px] items-center px-1 text-sm font-bold text-[#111710]"
              >
                <span>งานกีฬา</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[3px] rounded-full bg-[#99d61f]"
                />
              </Link>
            </nav>

            {/* Desktop Staff Login / Workspace Button */}
            <ShadcnButton
              asChild
              variant="outline"
              className="hidden rounded-xl border-[#cdd5cb] bg-white px-4 text-sm font-semibold text-[#111710] shadow-none hover:border-[#adb9aa] hover:bg-[#f4f7f2] sm:inline-flex"
            >
              <Link href={staffHref}>
                <User className="h-4 w-4 text-[#232d25]" aria-hidden="true" />
                <span>{staffLabel}</span>
              </Link>
            </ShadcnButton>

            {/* Mobile Staff Login Icon Button */}
            <ShadcnButton
              asChild
              variant="outline"
              size="sm"
              className="gap-1.5 rounded-xl border-[#cdd5cb] bg-white text-[#111710] shadow-none hover:bg-[#f4f7f2] sm:hidden"
            >
              <Link href={staffHref}>
                <User className="h-5 w-5" aria-hidden="true" />
                <span>{staffLabel === 'เข้าสู่ระบบเจ้าหน้าที่' ? 'เจ้าหน้าที่' : 'จัดการงาน'}</span>
              </Link>
            </ShadcnButton>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        id="main-content"
        className="mx-auto w-full max-w-5xl flex-1 px-4 pb-16 pt-7 sm:px-6 sm:pt-10 lg:px-8"
      >
        {/* Hero Heading */}
        <section aria-labelledby="directory-heading">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-1 inline-block h-7 w-[5px] shrink-0 -skew-x-[18deg] rounded-full bg-[#99d61f] sm:mt-1.5 sm:h-9 sm:w-[6px]"
            />
            <div className="min-w-0">
              <h1
                id="directory-heading"
                className="text-[1.75rem] font-extrabold leading-tight tracking-tight text-[#111710] sm:text-[2.25rem]"
              >
                ค้นหางานกีฬา
              </h1>
              <p className="mt-1 text-sm font-medium text-[#4a564d] sm:text-base">
                เลือกงานกีฬา แล้วดูตารางแข่ง ผลการแข่งขัน และข่าวสารได้ทันที
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative mt-5 sm:mt-6">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#4a564d]"
              aria-hidden="true"
            />
            <ShadcnInput
              type="search"
              maxLength={100}
              value={searchQuery}
              onChange={(event) => onSearchQueryChange(event.target.value)}
              placeholder="ค้นหาชื่องาน หรือมหาวิทยาลัย"
              aria-label="ค้นหาชื่องาน หรือมหาวิทยาลัย"
              className="h-12 rounded-2xl border-[#d4dbd2] bg-white pl-12 pr-12 text-sm text-[#111710] shadow-[0_1px_2px_rgba(17,23,16,0.03)] placeholder:text-[#667168] hover:border-[#b5c2b2] focus-visible:border-[#44634f] focus-visible:ring-2 focus-visible:ring-[#99d61f]/40 sm:h-[52px] sm:text-base"
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                onClick={() => onSearchQueryChange('')}
                aria-label="ล้างคำค้นหา"
                className="absolute right-1.5 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-[#525e55] transition-colors hover:bg-[#f0f4ee] hover:text-[#111710] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#44634f]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Status Filter Pills */}
          <div
            className="mt-4 flex flex-wrap items-center gap-2.5"
            role="group"
            aria-label="ตัวกรองสถานะงานกีฬา"
          >
            {FILTER_OPTIONS.map((option) => {
              const active = statusFilter === option.value;
              return (
                <ShadcnButton
                  key={option.value}
                  type="button"
                  variant="outline"
                  aria-pressed={active}
                  onClick={() => onStatusFilterChange(option.value)}
                  className={cn(
                    'min-h-[44px] rounded-full px-5 text-sm font-semibold shadow-none transition-all',
                    active
                      ? 'border-[#44634f] bg-[#44634f] text-white hover:border-[#395543] hover:bg-[#395543] hover:text-white'
                      : 'border-[#d6ddd4] bg-white text-[#232d25] hover:border-[#b6c4b3] hover:bg-[#f2f6f0]',
                  )}
                >
                  {option.label}
                  {counts && <span className="ml-1 tabular-nums">({counts[option.value]})</span>}
                </ShadcnButton>
              );
            })}
          </div>
        </section>

        {/* Events Section Header & List */}
        <section className="mt-7 sm:mt-8" aria-label={sectionLabel} aria-busy={fetching || loading}>
          <div className="mb-4 flex items-center gap-3">
            <h2 className="text-lg font-extrabold tracking-tight text-[#111710] sm:text-[1.3rem]">
              {sectionLabel}
            </h2>
            <span aria-hidden="true" className="h-5 w-[3px] rounded-full bg-[#99d61f]" />
            <span
              className="text-sm font-medium text-[#525e55] sm:text-base"
              role="status"
              aria-atomic="true"
            >
              {error
                ? 'ยังไม่สามารถแสดงจำนวนงานได้'
                : loading || fetching
                  ? 'กำลังโหลด…'
                  : `${displayCount} งาน`}
            </span>
            {fetching && !loading && (
              <span className="ml-auto text-xs font-medium text-[#525e55]" role="status">
                กำลังอัปเดต…
              </span>
            )}
          </div>

          {error ? (
            <Card
              role="alert"
              className="flex flex-col items-center gap-3 border-[#e2e7e0] bg-white px-6 py-10 text-center"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fee2e2] text-[#991b1b]">
                <AlertCircle className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-base font-bold text-[#111710]">ไม่สามารถโหลดรายการงานกีฬาได้</p>
                <p className="text-sm text-[#525e55]">{error}</p>
              </div>
              {onRetry && (
                <ShadcnButton
                  type="button"
                  variant="outline"
                  onClick={onRetry}
                  disabled={fetching}
                  className="mt-1 rounded-xl border-[#cdd5cb] bg-white text-sm font-semibold text-[#111710] hover:bg-[#f4f7f2]"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>ลองอีกครั้ง</span>
                </ShadcnButton>
              )}
            </Card>
          ) : loading ? (
            <DirectorySkeletonGrid />
          ) : events.length > 0 ? (
            <div className={cn('grid grid-cols-1 gap-4', events.length > 1 && 'md:grid-cols-2')}>
              {events.map((event, index) => (
                <EventDirectoryCard
                  key={event.slug}
                  event={event}
                  index={index}
                  featured={events.length === 1}
                />
              ))}
            </div>
          ) : (
            <Card className="flex flex-col items-center gap-3 border-dashed border-[#cfd7cd] bg-white/80 px-6 py-12 text-center shadow-none">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf1e8] text-[#2c5238]">
                <Search className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-base font-bold text-[#111710]">
                  {searchQuery.trim()
                    ? 'ไม่พบงานกีฬาที่ตรงกับคำค้นหา'
                    : statusFilter === 'archived'
                      ? 'ยังไม่มีงานกีฬาย้อนหลัง'
                      : statusFilter === 'active'
                        ? 'ยังไม่มีงานกีฬาปัจจุบัน'
                        : 'ยังไม่มีงานกีฬาที่เผยแพร่'}
                </p>
                <p className="text-sm text-[#525e55]">
                  {hasFilters
                    ? 'ลองเปลี่ยนคำค้นหาหรือเลือกดูงานกีฬาทั้งหมด'
                    : 'เมื่อมีงานกีฬาเปิดให้เข้าชม รายการจะปรากฏที่หน้านี้'}
                </p>
              </div>
              {hasFilters && (
                <ShadcnButton
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (onResetFilters) {
                      onResetFilters();
                      return;
                    }
                    onSearchQueryChange('');
                    onStatusFilterChange('all');
                  }}
                  className="mt-1 rounded-full border-[#cdd5cb] bg-white px-5 text-sm font-semibold text-[#111710] hover:bg-[#f4f7f2]"
                >
                  ดูงานกีฬาทั้งหมด
                </ShadcnButton>
              )}
            </Card>
          )}
          {pagination && pagination.totalPages > 1 && !loading && !error && (
            <nav
              aria-label="หน้ารายการงานกีฬา"
              className="mt-6 flex flex-wrap items-center justify-center gap-3"
            >
              <ShadcnButton
                type="button"
                variant="outline"
                disabled={pagination.disabled || pagination.page <= 1}
                onClick={() => pagination.onPageChange(pagination.page - 1)}
              >
                ก่อนหน้า
              </ShadcnButton>
              <span role="status" className="text-sm text-muted-foreground">
                หน้า {pagination.page} จาก {pagination.totalPages}
              </span>
              <ShadcnButton
                type="button"
                variant="outline"
                disabled={pagination.disabled || pagination.page >= pagination.totalPages}
                onClick={() => pagination.onPageChange(pagination.page + 1)}
              >
                ถัดไป
              </ShadcnButton>
            </nav>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#e5eae3] bg-white">
        <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <VersportWordmark />
              <p className="text-xs text-[#525e55] sm:text-sm">
                ระบบบริหารจัดการและติดตามผลการแข่งขันกีฬาส่วนกลาง
              </p>
            </div>

            <nav aria-label="ลิงก์ท้ายหน้า" className="flex flex-wrap items-center gap-2 sm:gap-3">
              <ShadcnButton
                asChild
                variant="ghost"
                size="sm"
                className="rounded-xl text-sm font-semibold text-[#232d25] hover:bg-[#f2f6f0] hover:text-[#111710]"
              >
                <Link href="/">งานกีฬา</Link>
              </ShadcnButton>
              <ShadcnButton
                asChild
                variant="outline"
                size="sm"
                className="rounded-xl border-[#cdd5cb] bg-white text-sm font-semibold text-[#111710] shadow-none hover:border-[#adb9aa] hover:bg-[#f4f7f2]"
              >
                <Link href={staffHref}>
                  <User className="h-4 w-4 text-[#232d25]" aria-hidden="true" />
                  <span>{staffLabel}</span>
                </Link>
              </ShadcnButton>
            </nav>
          </div>

          <Separator className="my-5 bg-[#e5eae3]" />

          <div className="flex flex-col gap-1.5 text-xs text-[#525e55] sm:flex-row sm:items-center sm:justify-between">
            <p>© VERSPORT Platform · ระบบบริหารจัดการแข่งขันกีฬาส่วนกลาง</p>
            <p className="inline-flex items-center gap-1.5 font-medium text-[#4a564d]" lang="en">
              <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-[#99d61f]" />
              Every Sport. Every Scale.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

/**
 * Client-filtered Directory wrapper used by Demo/Mock mode (`demo-app.tsx`).
 */
export function Directory({ events }: { events: SportEvent[] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<PublicDirectoryFilter>('all');

  const publicEvents = useMemo(
    () =>
      events.filter(
        (event) =>
          event.visibility === 'public' &&
          (event.status === 'active' || event.status === 'archived'),
      ),
    [events],
  );

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return publicEvents
      .filter((event) => (statusFilter === 'all' ? true : event.status === statusFilter))
      .filter(
        (event) =>
          !q ||
          event.title.toLowerCase().includes(q) ||
          event.institution.toLowerCase().includes(q) ||
          event.slug.toLowerCase().includes(q),
      )
      .sort((a, b) => {
        if (a.status === b.status) return 0;
        return a.status === 'active' ? -1 : 1;
      });
  }, [publicEvents, searchQuery, statusFilter]);

  const counts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matched = publicEvents.filter(
      (event) =>
        !q ||
        [event.title, event.institution, event.slug].some((value) =>
          value.toLowerCase().includes(q),
        ),
    );
    return {
      all: matched.length,
      active: matched.filter((event) => event.status === 'active').length,
      archived: matched.filter((event) => event.status === 'archived').length,
    };
  }, [publicEvents, searchQuery]);

  return (
    <PublicDirectoryView
      events={filteredEvents}
      counts={counts}
      totalCount={filteredEvents.length}
      searchQuery={searchQuery}
      onSearchQueryChange={setSearchQuery}
      statusFilter={statusFilter}
      onStatusFilterChange={setStatusFilter}
    />
  );
}
