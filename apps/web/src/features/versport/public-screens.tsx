'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  BarChart3,
  CalendarDays,
  ChevronRight,
  Medal,
  Megaphone,
  Network,
  Pin,
  Shield,
  Trophy,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { presets, type EventData, type Match } from './contracts';
import { PublicLayout } from './layouts';
import { isCompetitionScreen, PublicCompetition } from './public-competition';
import './public-competition.css';
import { PublicSupporting } from './public-supporting';
import './public-supporting/screens.css';
import { eventPath, type ScreenRoute } from './routes';
import { dateLabel, matchStatusLabels, timeLabel } from './ui';

function SpeedStripes({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 92 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn('shrink-0 select-none', className)}
    >
      <path d="M2 0H18L38 64H22L2 0Z" fill="#D4E1D1" />
      <path d="M28 0H44L64 64H48L28 0Z" fill="#D4E1D1" />
      <path d="M54 0H70L90 64H74L54 0Z" fill="#D4E1D1" />
    </svg>
  );
}

function SectionAccentHeading({
  title,
  action,
}: {
  title: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-3.5 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="h-5 w-[4px] shrink-0 rounded-full bg-[#99d61f]"
        />
        <h2 className="text-base font-extrabold tracking-tight text-[#111710] sm:text-lg">
          {title}
        </h2>
      </div>
      {action && (
        <Link
          href={action.href}
          className="inline-flex min-h-[44px] items-center gap-0.5 rounded-lg px-2 text-xs font-semibold text-[#3f5e4a] transition-colors hover:bg-[#eff4ee] hover:text-[#111710] sm:text-sm"
        >
          <span>{action.label}</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

function TeamCrest({
  name,
  logoUrl,
}: {
  name: string;
  logoUrl?: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      {logoUrl ? (
        <img
          src={logoUrl}
          alt=""
          className="h-9 w-9 rounded-lg object-contain sm:h-10 sm:w-10"
        />
      ) : (
        <Shield
          className="h-9 w-9 text-[#111710] sm:h-10 sm:w-10"
          strokeWidth={1.7}
          aria-hidden="true"
        />
      )}
      <span className="line-clamp-2 text-xs font-bold leading-snug text-[#111710] sm:text-sm">
        {name}
      </span>
    </div>
  );
}

function FeaturedMatchCard({
  match,
  data,
}: {
  match: Match;
  data: EventData;
}) {
  const division = data.divisions.find((row) => row.id === match.divisionId);
  const sport = data.sports.find((row) => row.id === division?.sportId);
  const homeTeam = data.teams.find((row) => row.id === match.homeId);
  const awayTeam = data.teams.find((row) => row.id === match.awayId);
  const homeName = homeTeam?.name ?? data.opponentNames?.[match.homeId] ?? 'รอคู่แข่งขัน';
  const awayName = awayTeam?.name ?? data.opponentNames?.[match.awayId] ?? 'รอคู่แข่งขัน';
  const venueName = data.venues.find((row) => row.id === match.venueId)?.name ?? 'รอยืนยันสนาม';

  const isLive = match.matchStatus === 'live';
  const isFinished = match.matchStatus === 'finished';
  const isOfficial = match.resultStatus === 'official';
  const showResultBadge =
    match.scoreDisplay !== null ||
    match.matchStatus === 'finished' ||
    match.resultStatus !== 'pending';

  const scoreValue =
    match.scoreDisplay ??
    (match.matchStatus === 'scheduled' ? timeLabel(match.startsAt) : '–');

  return (
    <Card
      asChild
      className="group border-[#e3e8e1] bg-white shadow-[0_1px_3px_rgba(17,23,16,0.03)] transition-all duration-150 hover:border-[#b7cab2] hover:shadow-[0_8px_24px_rgba(17,23,16,0.06)] lg:bg-[#fcfdfb] lg:shadow-none"
    >
      <Link
        href={eventPath(data.event.slug, `/matches/${match.id}`)}
        aria-label={`ดูรายละเอียดการแข่งขัน ${homeName} พบ ${awayName}`}
        className="flex flex-col gap-4 rounded-2xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#44634f] focus-visible:ring-offset-2 sm:p-5"
      >
        {/* Match Meta Header */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#3b463e] sm:text-sm">
            {[sport?.name, match.round].filter(Boolean).join(' · ') || 'การแข่งขัน'}
          </span>

          <Badge
            className={cn(
              'rounded-full px-3 py-1 text-xs font-semibold leading-none',
              isLive
                ? 'bg-[#e6f4de] text-[#225431]'
                : isFinished
                  ? 'bg-[#e5effb] text-[#1d4ed8]'
                  : 'bg-[#eef1ee] text-[#465249]',
            )}
          >
            {isLive && (
              <span
                aria-hidden="true"
                className="mr-1 inline-block h-2 w-2 animate-pulse rounded-full bg-[#4ca626]"
              />
            )}
            {matchStatusLabels[match.matchStatus]}
          </Badge>
        </div>

        {/* Center Scoreboard */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 py-2 text-center sm:gap-5 sm:py-3">
          <TeamCrest name={homeName} logoUrl={homeTeam?.logoUrl} />

          <div className="flex flex-col items-center gap-1 px-1">
            <strong className="font-sans text-[1.95rem] font-extrabold leading-none tracking-tight tabular-nums text-[#111710] sm:text-[2.35rem]">
              {scoreValue}
            </strong>
            <span className="text-xs font-medium text-[#525e55] sm:text-sm">
              {venueName}
            </span>
          </div>

          <TeamCrest name={awayName} logoUrl={awayTeam?.logoUrl} />
        </div>

        {/* Result Verification Pill */}
        {showResultBadge && (
          <div className="flex justify-center">
            <span
              className={cn(
                'inline-flex items-center rounded-full px-4 py-1 text-xs font-semibold',
                isOfficial
                  ? 'bg-[#e0f0da] text-[#1f4f2d]'
                  : 'bg-[#fcefb8] text-[#734f00]',
              )}
            >
              {isOfficial ? 'ผลทางการ' : 'ผลไม่เป็นทางการ'}
            </span>
          </div>
        )}
      </Link>
    </Card>
  );
}

export function PublicHome({ data }: { data: EventData }) {
  const { event } = data;
  const liveMatches = data.matches.filter((match) => match.matchStatus === 'live');
  const featured =
    liveMatches[0] ??
    data.matches.find((match) => match.matchStatus === 'scheduled') ??
    data.matches.find((match) => match.matchStatus === 'finished');

  const sortedNews = [...data.news].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
  });
  const announcements = sortedNews.slice(0, 3);

  const bracketDivision =
    data.divisions.find((item) =>
      data.bracket.some((slot) =>
        data.matches.some((match) => match.id === slot.matchId && match.divisionId === item.id),
      ),
    ) ?? data.divisions[0];

  const bracketHref = bracketDivision
    ? eventPath(event.slug, `/bracket/${bracketDivision.id}`)
    : eventPath(event.slug, '/sports');

  const matchSectionTitle =
    featured?.matchStatus === 'live'
      ? 'กำลังแข่งขัน'
      : featured?.matchStatus === 'scheduled'
        ? 'การแข่งขันถัดไป'
        : featured?.matchStatus === 'finished'
          ? 'ผลการแข่งขันล่าสุด'
          : 'กำลังแข่งขัน';

  const quickLinks = [
    {
      key: 'schedule',
      label: 'ตารางแข่งขัน',
      href: eventPath(event.slug, '/schedule'),
      Icon: CalendarDays,
    },
    {
      key: 'results',
      label: 'ผลการแข่งขัน',
      href: eventPath(event.slug, '/results'),
      Icon: BarChart3,
    },
    {
      key: 'bracket',
      label: 'สายแข่งขัน',
      href: bracketHref,
      Icon: Network,
    },
    {
      key: 'medals',
      label: 'ตารางเหรียญ',
      href: eventPath(event.slug, '/medals'),
      Icon: Medal,
    },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Event Intro Band */}
      <section className="flex items-center justify-between gap-4 pb-1 pt-0.5 md:pb-2 md:pt-2">
        <div className="min-w-0">
          <h1 className="sr-only md:not-sr-only md:text-[2rem] md:font-extrabold md:leading-tight md:tracking-tight md:text-[#111710]">
            {event.title}
          </h1>
          <p className="text-sm font-medium text-[#3b463e] md:mt-1 md:text-base md:text-[#4a564d]">
            ทุกการแข่งขัน อยู่ใกล้กว่าที่เคย
          </p>
        </div>
        <SpeedStripes className="h-7 w-11 md:h-14 md:w-20" />
      </section>

      {/* Responsive Main Grid:
          Mobile order:  1) กำลังแข่งขัน  2) ติดตามการแข่งขัน (2x2)  3) ประกาศ
          Desktop order: Top row (กำลังแข่งขัน 7 cols + ประกาศ 5 cols), Bottom row (ติดตามการแข่งขัน 12 cols / 4 across)
      */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-5">
        {/* 1. Live / Featured Match */}
        <section
          aria-label={matchSectionTitle}
          className="order-1 lg:col-span-7 lg:rounded-2xl lg:border lg:border-[#e3e8e1] lg:bg-white lg:p-5 lg:shadow-[0_1px_3px_rgba(17,23,16,0.03)]"
        >
          <SectionAccentHeading
            title={matchSectionTitle}
            action={
              liveMatches.length > 1
                ? {
                    href: eventPath(event.slug, '/schedule?status=live'),
                    label: `ดูทั้งหมด (${liveMatches.length})`,
                  }
                : undefined
            }
          />

          {featured ? (
            <FeaturedMatchCard match={featured} data={data} />
          ) : (
            <Card className="flex flex-col items-center gap-2.5 border-dashed border-[#cfd7cd] bg-white/80 px-5 py-10 text-center shadow-none">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#eaf1e8] text-[#2c5238]">
                <Trophy className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-bold text-[#111710]">ยังไม่มีรายการแข่งขันในขณะนี้</p>
              <p className="text-xs text-[#525e55]">
                ติดตามตารางแข่งขันและผลการแข่งขันได้ทันทีเมื่อเริ่มการแข่งขัน
              </p>
            </Card>
          )}
        </section>

        {/* 2. Quick Access Grid (ติดตามการแข่งขัน) */}
        <section
          aria-label="ติดตามการแข่งขัน"
          className="order-2 lg:order-3 lg:col-span-12 lg:rounded-2xl lg:border lg:border-[#e3e8e1] lg:bg-white lg:p-5 lg:shadow-[0_1px_3px_rgba(17,23,16,0.03)]"
        >
          <SectionAccentHeading title="ติดตามการแข่งขัน" />

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            {quickLinks.map(({ key, label, href, Icon }) => (
              <Card
                key={key}
                asChild
                className="group border-[#e3e8e1] bg-white shadow-[0_1px_3px_rgba(17,23,16,0.03)] transition-all duration-150 hover:border-[#b7cab2] hover:bg-[#fafcf9] hover:shadow-[0_6px_18px_rgba(17,23,16,0.05)] lg:shadow-none"
              >
                <Link
                  href={href}
                  className="flex min-h-[88px] items-center justify-between gap-2 rounded-2xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#44634f] focus-visible:ring-offset-2 sm:min-h-[92px] sm:px-5"
                >
                  <div className="flex min-w-0 flex-col gap-2">
                    <Icon
                      className="h-6 w-6 text-[#111710] transition-colors group-hover:text-[#2c5238]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span className="truncate text-sm font-bold text-[#111710] sm:text-[0.95rem]">
                      {label}
                    </span>
                  </div>
                  <ChevronRight
                    className="h-4 w-4 shrink-0 text-[#4a564d] transition-transform group-hover:translate-x-0.5 group-hover:text-[#111710]"
                    aria-hidden="true"
                  />
                </Link>
              </Card>
            ))}
          </div>
        </section>

        {/* 3. Announcements (ประกาศ) */}
        <section
          aria-label="ประกาศ"
          className="order-3 lg:order-2 lg:col-span-5 lg:h-full lg:rounded-2xl lg:border lg:border-[#e3e8e1] lg:bg-white lg:p-5 lg:shadow-[0_1px_3px_rgba(17,23,16,0.03)]"
        >
          <SectionAccentHeading
            title="ประกาศ"
            action={
              data.news.length > 1
                ? { href: eventPath(event.slug, '/news'), label: 'ดูทั้งหมด' }
                : undefined
            }
          />

          {announcements.length > 0 ? (
            <div className="flex flex-col gap-3">
              {announcements.map((item) => (
                <Card
                  key={item.id}
                  asChild
                  className="group border-[#e3e8e1] bg-white shadow-[0_1px_3px_rgba(17,23,16,0.03)] transition-all duration-150 hover:border-[#b7cab2] hover:bg-[#fafcf9] hover:shadow-[0_6px_18px_rgba(17,23,16,0.05)] lg:shadow-none"
                >
                  <Link
                    href={eventPath(event.slug, `/news/${item.slug}`)}
                    className="flex min-h-[76px] items-center gap-3.5 rounded-2xl p-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#44634f] focus-visible:ring-offset-2 sm:p-4"
                  >
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf1e8] text-[#2c5238]"
                      aria-hidden="true"
                    >
                      {item.pinned ? (
                        <Pin className="h-5 w-5" strokeWidth={1.85} />
                      ) : (
                        <Megaphone className="h-5 w-5" strokeWidth={1.85} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-bold leading-snug text-[#111710] sm:text-[0.95rem]">
                        {item.name}
                      </p>
                      <time
                        dateTime={item.publishedAt}
                        className="mt-0.5 block text-xs text-[#525e55]"
                      >
                        {dateLabel(item.publishedAt, 'long')}
                      </time>
                    </div>
                    <ChevronRight
                      className="h-4 w-4 shrink-0 text-[#4a564d] transition-transform group-hover:translate-x-0.5 group-hover:text-[#111710]"
                      aria-hidden="true"
                    />
                  </Link>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="flex flex-col items-center gap-2 border-dashed border-[#cfd7cd] bg-white/80 px-5 py-8 text-center shadow-none">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eaf1e8] text-[#2c5238]">
                <Megaphone className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-[#111710]">ยังไม่มีประกาศข่าวสาร</p>
            </Card>
          )}
        </section>
      </div>
    </div>
  );
}

export function PublicEvent({
  route,
  data,
  real = false,
}: {
  route: ScreenRoute;
  data: EventData;
  real?: boolean;
}) {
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
  const competition = isCompetitionScreen(route.section);
  const selected =
    route.section === 'matches'
      ? params.get('from') === 'results'
        ? 'results'
        : 'schedule'
      : ['bracket', 'medals'].includes(route.section)
        ? 'results'
        : ['home', 'schedule', 'results'].includes(route.section)
          ? route.section
          : 'more';
  return (
    <PublicLayout event={event} theme={theme} selected={selected}>
      {home ? (
        <PublicHome data={data} />
      ) : competition ? (
        <PublicCompetition route={route} data={data} real={real} />
      ) : (
        <PublicSupporting route={route} data={data} real={real} />
      )}
    </PublicLayout>
  );
}
