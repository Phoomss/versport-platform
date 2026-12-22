'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  ChevronRight,
  Images,
  Landmark,
  MapPin,
  Medal,
  Megaphone,
  Network,
  Newspaper,
  Pin,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  ShadcnDialog,
  ShadcnDialogContent,
  ShadcnDialogDescription,
  ShadcnDialogHeader,
  ShadcnDialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { presets, type EventData, type PublicMediaItem } from './contracts';
import { PublicLayout } from './layouts';
import { isCompetitionScreen, PublicCompetition } from './public-competition';
import { PublicMatchCard } from './public-competition/controls';
import './public-competition.css';
import { PublicSupporting } from './public-supporting';
import { PublicImage, publicImageSource } from './public-supporting/components';
import { formatThaiEventDateRange } from './public-supporting/directory';
import './public-supporting/screens.css';
import { eventPath, type ScreenRoute } from './routes';
import { dateLabel } from './ui';

function stripHtmlText(input: string): string {
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function SectionAccentHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
      <div className="space-y-0.5">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-5 w-[4px] shrink-0 rounded-full bg-primary"
          />
          <h2 className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
            {title}
          </h2>
        </div>
        {subtitle && (
          <p className="pl-[14px] text-xs text-muted-foreground sm:text-sm">{subtitle}</p>
        )}
      </div>
      {action && (
        <Link
          href={action.href}
          className="inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2.5 text-xs font-bold text-accent-foreground transition-colors hover:bg-accent sm:text-sm"
        >
          <span>{action.label}</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

export function PublicHome({ data }: { data: EventData }) {
  const { event } = data;
  const [lightboxMedia, setLightboxMedia] = useState<PublicMediaItem | null>(null);

  const liveMatches = data.matches.filter((match) => match.matchStatus === 'live');
  const upcomingMatches = data.matches
    .filter((match) => match.matchStatus === 'scheduled')
    .sort((a, b) => (a.startsAt ?? '\uffff').localeCompare(b.startsAt ?? '\uffff'));
  const finishedMatches = data.matches
    .filter((match) => match.matchStatus === 'finished')
    .sort((a, b) => (b.startsAt ?? '').localeCompare(a.startsAt ?? ''));

  const featuredMatches =
    liveMatches.length > 0
      ? liveMatches.slice(0, 2)
      : upcomingMatches.length > 0
        ? upcomingMatches.slice(0, 2)
        : finishedMatches.slice(0, 2);

  const matchSectionTitle =
    liveMatches.length > 0
      ? 'กำลังแข่งขันสด'
      : upcomingMatches.length > 0
        ? 'โปรแกรมการแข่งขันถัดไป'
        : finishedMatches.length > 0
          ? 'ผลการแข่งขันล่าสุด'
          : 'อัปเดตการแข่งขัน';

  const sortedNews = [...data.news].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
  });
  const leadStory = sortedNews[0];
  const secondaryStories = sortedNews.slice(1, 5);
  const tickerItems = (data.tickers ?? []).length > 0 ? data.tickers! : [];
  const galleryItems = (data.media ?? []).filter((item) => Boolean(publicImageSource(item.url)));

  const bracketDivision =
    data.divisions.find((item) =>
      data.bracket.some((slot) =>
        data.matches.some((match) => match.id === slot.matchId && match.divisionId === item.id),
      ),
    ) ?? data.divisions[0];

  const bracketHref = bracketDivision
    ? eventPath(event.slug, `/bracket/${bracketDivision.id}`)
    : eventPath(event.slug, '/sports');

  const dateRange = formatThaiEventDateRange(event.startsAt, event.endsAt);
  const bannerSrc = publicImageSource(event.theme.assets?.banner?.src);
  const logoSrc = publicImageSource(event.theme.assets?.logo?.src);
  const isArchived = event.status === 'archived';

  const quickLinks = [
    {
      key: 'schedule',
      label: 'ตารางแข่งขัน',
      desc: `${data.matches.length} แมตช์`,
      href: eventPath(event.slug, '/schedule'),
      Icon: CalendarDays,
    },
    {
      key: 'results',
      label: 'ผลการแข่งขัน',
      desc: 'ผลสดและผลทางการ',
      href: eventPath(event.slug, '/results'),
      Icon: BarChart3,
    },
    {
      key: 'bracket',
      label: 'สายแข่งขัน',
      desc: `${data.divisions.length} รุ่นการแข่งขัน`,
      href: bracketHref,
      Icon: Network,
    },
    {
      key: 'medals',
      label: 'ตารางเหรียญ',
      desc: 'สรุปอันดับรวม',
      href: eventPath(event.slug, '/medals'),
      Icon: Medal,
    },
  ] as const;

  const leadStoryCover = leadStory ? publicImageSource(leadStory.coverUrl) : undefined;
  const leadStoryExcerpt = leadStory
    ? leadStory.summary || stripHtmlText(leadStory.body)
    : '';

  return (
    <div className="space-y-7">
      {/* 1. Breaking News / Live Ticker Bar */}
      {tickerItems.length > 0 && (
        <section
          aria-label="ประกาศด่วน"
          className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-[var(--versport-hero)] px-4 py-3 text-white shadow-sm sm:flex-row sm:items-center sm:gap-3"
        >
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-extrabold text-primary-foreground">
            <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
            ประกาศด่วน
          </span>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-1">
            {tickerItems.slice(0, 3).map((ticker) => (
              <Link
                key={ticker.id}
                href={eventPath(event.slug, `/news/${encodeURIComponent(ticker.slug)}`)}
                className="inline-flex min-h-[36px] items-center gap-1 text-sm font-semibold text-white/95 transition-colors hover:text-[var(--versport-hero-accent)]"
              >
                <span className="line-clamp-1">{ticker.name}</span>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-[var(--versport-hero-accent)]"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 2. Editorial Event Promotion Hero Banner (Dynamic Event Theme!) */}
      <section
        aria-labelledby="event-hero-title"
        className="relative overflow-hidden rounded-3xl border border-white/10 bg-[var(--versport-hero)] text-white shadow-lg"
      >
        {bannerSrc ? (
          <>
            <img
              src={bannerSrc}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 86% 18%, color-mix(in srgb, var(--primary) 30%, transparent), transparent 48%), linear-gradient(95deg, color-mix(in srgb, var(--versport-hero) 92%, black) 0%, color-mix(in srgb, var(--versport-hero) 74%, transparent) 58%, color-mix(in srgb, var(--versport-hero) 40%, transparent) 100%)',
              }}
            />
          </>
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 86% 18%, color-mix(in srgb, var(--primary) 32%, transparent), transparent 48%), radial-gradient(circle at 12% 92%, color-mix(in srgb, var(--primary) 22%, transparent), transparent 50%), linear-gradient(135deg, var(--versport-hero) 0%, color-mix(in srgb, var(--versport-hero) 85%, var(--primary)) 100%)',
            }}
          />
        )}

        {/* Decorative Slanted Speed Stripes in Event's Hero Accent */}
        <svg
          viewBox="0 0 120 84"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="pointer-events-none absolute right-5 top-5 h-16 w-24 text-[var(--versport-hero-accent)] opacity-25 sm:h-24 sm:w-36"
        >
          <path d="M4 0H24L50 84H30L4 0Z" fill="currentColor" />
          <path d="M36 0H56L82 84H62L36 0Z" fill="currentColor" />
          <path d="M68 0H88L114 84H94L68 0Z" fill="currentColor" />
        </svg>

        <div className="relative z-10 flex flex-col gap-5 p-6 sm:p-8 lg:p-10">
          {/* Status & Event Meta Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              className={cn(
                'rounded-full px-3 py-1 text-xs font-bold',
                isArchived
                  ? 'bg-white/15 text-white/90'
                  : 'bg-primary text-primary-foreground',
              )}
            >
              {isArchived ? 'เก็บถาวร · ดูย้อนหลัง' : 'เปิดให้เข้าชม'}
            </Badge>

            {dateRange && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-3 py-1 text-xs font-semibold text-white/95 backdrop-blur-sm">
                <CalendarDays
                  className="h-3.5 w-3.5 text-[var(--versport-hero-accent)]"
                  aria-hidden="true"
                />
                {dateRange}
              </span>
            )}

            {event.institution && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-3 py-1 text-xs font-semibold text-white/95 backdrop-blur-sm">
                <Landmark
                  className="h-3.5 w-3.5 text-[var(--versport-hero-accent)]"
                  aria-hidden="true"
                />
                {event.institution}
              </span>
            )}
          </div>

          {/* Title & PR Description */}
          <div className="flex items-start gap-4">
            {logoSrc && (
              <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/95 p-2 shadow-md sm:flex">
                <img src={logoSrc} alt="" className="h-full w-full object-contain" />
              </div>
            )}
            <div className="max-w-2xl space-y-2">
              <h1
                id="event-hero-title"
                className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl"
              >
                {event.title}
              </h1>
              <p className="text-sm leading-relaxed text-white/85 sm:text-base">
                {event.description ||
                  'ศูนย์รวมข่าวสารประชาสัมพันธ์ ตารางแข่งขัน ผลการแข่งขันสด สายการแข่งขัน และสรุปตารางเหรียญรางวัลอย่างเป็นทางการ'}
              </p>
            </div>
          </div>

          {/* Event Summary Counters + Hero CTAs */}
          <div className="flex flex-col gap-4 pt-1 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              {isArchived ? (
                <>
                  <ShadcnButton
                    asChild
                    variant="default"
                    className="rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground hover:brightness-95"
                  >
                    <Link href={eventPath(event.slug, '/results')}>
                      <BarChart3 className="h-4 w-4" aria-hidden="true" />
                      <span>ดูผลการแข่งขันย้อนหลัง</span>
                    </Link>
                  </ShadcnButton>
                  <ShadcnButton
                    asChild
                    variant="outline"
                    className="rounded-xl border-white/25 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-sm hover:border-white/40 hover:bg-white/20 hover:text-white"
                  >
                    <Link href={eventPath(event.slug, '/medals')}>
                      <Medal
                        className="h-4 w-4 text-[var(--versport-hero-accent)]"
                        aria-hidden="true"
                      />
                      <span>สรุปตารางเหรียญ</span>
                    </Link>
                  </ShadcnButton>
                </>
              ) : (
                <>
                  <ShadcnButton
                    asChild
                    variant="default"
                    className="rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground hover:brightness-95"
                  >
                    <Link href={eventPath(event.slug, '/schedule')}>
                      <CalendarDays className="h-4 w-4" aria-hidden="true" />
                      <span>ดูตารางแข่งขัน</span>
                    </Link>
                  </ShadcnButton>
                  <ShadcnButton
                    asChild
                    variant="outline"
                    className="rounded-xl border-white/25 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-sm hover:border-white/40 hover:bg-white/20 hover:text-white"
                  >
                    <Link href={eventPath(event.slug, '/news')}>
                      <Newspaper
                        className="h-4 w-4 text-[var(--versport-hero-accent)]"
                        aria-hidden="true"
                      />
                      <span>ข่าวประชาสัมพันธ์</span>
                    </Link>
                  </ShadcnButton>
                </>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap sm:items-center sm:gap-2.5">
              <Link
                href={eventPath(event.slug, '/sports')}
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-black/30 px-3 py-2 backdrop-blur-sm transition-colors hover:bg-white/15"
              >
                <Trophy
                  className="h-4 w-4 shrink-0 text-[var(--versport-hero-accent)]"
                  aria-hidden="true"
                />
                <div className="leading-tight">
                  <span className="block text-sm font-extrabold tabular-nums text-white">
                    {data.sports.length}
                  </span>
                  <span className="text-[0.7rem] text-white/80">ชนิดกีฬา</span>
                </div>
              </Link>
              <Link
                href={eventPath(event.slug, '/teams')}
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-black/30 px-3 py-2 backdrop-blur-sm transition-colors hover:bg-white/15"
              >
                <Users
                  className="h-4 w-4 shrink-0 text-[var(--versport-hero-accent)]"
                  aria-hidden="true"
                />
                <div className="leading-tight">
                  <span className="block text-sm font-extrabold tabular-nums text-white">
                    {data.teams.length}
                  </span>
                  <span className="text-[0.7rem] text-white/80">{event.teamLabel}</span>
                </div>
              </Link>
              <Link
                href={eventPath(event.slug, '/venues')}
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-black/30 px-3 py-2 backdrop-blur-sm transition-colors hover:bg-white/15"
              >
                <MapPin
                  className="h-4 w-4 shrink-0 text-[var(--versport-hero-accent)]"
                  aria-hidden="true"
                />
                <div className="leading-tight">
                  <span className="block text-sm font-extrabold tabular-nums text-white">
                    {data.venues.length}
                  </span>
                  <span className="text-[0.7rem] text-white/80">สนามแข่ง</span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Editorial News & PR Section */}
      <section aria-label="ข่าวเด่นและประชาสัมพันธ์">
        <SectionAccentHeading
          title="ข่าวเด่นและประชาสัมพันธ์"
          subtitle="อัปเดตข่าวสาร ประกาศสำคัญ และกิจกรรมจากผู้จัดการแข่งขัน"
          action={{ href: eventPath(event.slug, '/news'), label: 'ดูข่าวทั้งหมด' }}
        />

        {leadStory ? (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Lead Magazine Story */}
            <Card
              asChild
              className="group overflow-hidden border-border bg-card transition-all duration-150 hover:border-accent-foreground/40 hover:shadow-md lg:col-span-7"
            >
              <Link
                href={eventPath(event.slug, `/news/${encodeURIComponent(leadStory.slug)}`)}
                className="flex h-full flex-col rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {leadStoryCover ? (
                  <div className="relative h-52 w-full overflow-hidden bg-accent sm:h-64">
                    <PublicImage
                      src={leadStoryCover}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
                      <Badge className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                        {leadStory.pinned ? 'ข่าวเด่น · ปักหมุด' : 'ข่าวล่าสุด'}
                      </Badge>
                      {leadStory.category && (
                        <Badge className="rounded-full bg-popover/95 px-3 py-1 text-xs font-semibold text-foreground">
                          {leadStory.category}
                        </Badge>
                      )}
                    </div>
                  </div>
                ) : (
                  <div
                    className="relative flex h-44 w-full flex-col justify-between overflow-hidden bg-accent p-5 sm:h-52"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at 88% 20%, color-mix(in srgb, var(--primary) 26%, transparent), transparent 48%)',
                    }}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                        {leadStory.pinned ? (
                          <>
                            <Pin className="mr-1 h-3 w-3" aria-hidden="true" />
                            ข่าวเด่น · ปักหมุด
                          </>
                        ) : (
                          'ข่าวล่าสุด'
                        )}
                      </Badge>
                      {leadStory.category && (
                        <Badge className="rounded-full bg-popover/90 px-3 py-1 text-xs font-semibold text-foreground">
                          {leadStory.category}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-end justify-between gap-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-accent-foreground">
                        {event.title} · PR NEWS
                      </p>
                      <Newspaper
                        className="h-12 w-12 text-accent-foreground/25"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between gap-3 p-5 sm:p-6">
                  <div className="space-y-2">
                    <h3 className="line-clamp-2 text-lg font-extrabold leading-snug text-foreground transition-colors group-hover:text-accent-foreground sm:text-xl">
                      {leadStory.name}
                    </h3>
                    {leadStoryExcerpt && (
                      <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                        {leadStoryExcerpt}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                    {leadStory.publishedAt && (
                      <time
                        dateTime={leadStory.publishedAt}
                        className="text-xs font-medium text-muted-foreground"
                      >
                        {dateLabel(leadStory.publishedAt, 'long')}
                      </time>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-accent-foreground sm:text-sm">
                      อ่านรายละเอียด
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </Link>
            </Card>

            {/* Right Column: Secondary News List OR Event PR Highlights */}
            <div className="flex flex-col gap-3 lg:col-span-5">
              {secondaryStories.length > 0 ? (
                secondaryStories.map((story) => {
                  const thumb = publicImageSource(story.coverUrl);
                  return (
                    <Card
                      key={story.id}
                      asChild
                      className="group border-border bg-card transition-all duration-150 hover:border-accent-foreground/40 hover:bg-accent/40"
                    >
                      <Link
                        href={eventPath(event.slug, `/news/${encodeURIComponent(story.slug)}`)}
                        className="flex min-h-[86px] items-center gap-3.5 rounded-2xl p-3.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {thumb ? (
                          <div className="h-16 w-20 shrink-0 overflow-hidden rounded-xl bg-accent">
                            <PublicImage src={thumb} className="h-full w-full object-cover" />
                          </div>
                        ) : (
                          <div
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground"
                            aria-hidden="true"
                          >
                            {story.pinned ? (
                              <Pin className="h-5 w-5" />
                            ) : (
                              <Megaphone className="h-5 w-5" />
                            )}
                          </div>
                        )}
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[0.7rem] font-bold text-accent-foreground">
                              {story.category || 'ประชาสัมพันธ์'}
                            </span>
                            {story.pinned && (
                              <span className="rounded-full bg-[var(--color-status-provisional-bg)] px-2 py-0.5 text-[0.65rem] font-bold text-[var(--color-status-provisional-fg)]">
                                ปักหมุด
                              </span>
                            )}
                          </div>
                          <h3 className="line-clamp-2 text-sm font-bold leading-snug text-foreground group-hover:text-accent-foreground">
                            {story.name}
                          </h3>
                          {story.publishedAt && (
                            <time
                              dateTime={story.publishedAt}
                              className="block text-[0.72rem] text-muted-foreground"
                            >
                              {dateLabel(story.publishedAt, 'long')}
                            </time>
                          )}
                        </div>
                        <ChevronRight
                          className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </Card>
                  );
                })
              ) : (
                <Card className="flex h-full flex-col justify-between gap-4 border-border bg-card p-5">
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h3 className="text-base font-extrabold text-foreground">
                        ข้อมูลประชาสัมพันธ์งาน
                      </h3>
                    </div>
                    <div className="space-y-2.5 text-sm">
                      {event.institution && (
                        <div className="flex items-start gap-2.5 rounded-xl bg-background/70 p-3">
                          <Landmark
                            className="mt-0.5 h-4 w-4 shrink-0 text-accent-foreground"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-xs text-muted-foreground">หน่วยงาน / สถาบันเจ้าภาพ</p>
                            <p className="font-bold text-foreground">{event.institution}</p>
                          </div>
                        </div>
                      )}
                      {dateRange && (
                        <div className="flex items-start gap-2.5 rounded-xl bg-background/70 p-3">
                          <CalendarDays
                            className="mt-0.5 h-4 w-4 shrink-0 text-accent-foreground"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-xs text-muted-foreground">กำหนดการจัดการแข่งขัน</p>
                            <p className="font-bold text-foreground">{dateRange}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <ShadcnButton
                      asChild
                      variant="outline"
                      size="sm"
                      className="rounded-xl border-border bg-popover text-xs font-semibold text-foreground shadow-none hover:bg-accent"
                    >
                      <Link href={eventPath(event.slug, '/sports')}>ดูชนิดกีฬา</Link>
                    </ShadcnButton>
                    <ShadcnButton
                      asChild
                      variant="outline"
                      size="sm"
                      className="rounded-xl border-border bg-popover text-xs font-semibold text-foreground shadow-none hover:bg-accent"
                    >
                      <Link href={eventPath(event.slug, '/venues')}>แผนที่สนาม</Link>
                    </ShadcnButton>
                  </div>
                </Card>
              )}
            </div>
          </div>
        ) : (
          <Card className="flex flex-col items-center gap-3 border-dashed border-border bg-card/80 px-6 py-10 text-center shadow-none">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Newspaper className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-base font-bold text-foreground">ยังไม่มีข่าวประชาสัมพันธ์ในขณะนี้</p>
              <p className="text-sm text-muted-foreground">
                เมื่อผู้จัดงานเผยแพร่ข่าวสารหรือประกาศสำคัญ ข่าวจะแสดงที่หน้านี้ทันที
              </p>
            </div>
          </Card>
        )}
      </section>

      {/* 4. Live / Featured Match Highlights */}
      <section aria-label={matchSectionTitle}>
        <SectionAccentHeading
          title={matchSectionTitle}
          subtitle={
            liveMatches.length > 0
              ? `มี ${liveMatches.length} คู่ที่กำลังแข่งขัน · อัปเดตผลอัตโนมัติ`
              : 'อัปเดตคู่แข่งขันเด่นและผลคะแนนล่าสุด'
          }
          action={{
            href: eventPath(
              event.slug,
              liveMatches.length > 0 ? '/schedule?status=live' : '/schedule',
            ),
            label: 'ดูตารางทั้งหมด',
          }}
        />

        {featuredMatches.length > 0 ? (
          <div
            className={cn(
              'grid grid-cols-1 gap-4',
              featuredMatches.length > 1 && 'md:grid-cols-2',
            )}
          >
            {featuredMatches.map((match) => (
              <PublicMatchCard
                key={match.id}
                match={match}
                data={data}
                href={eventPath(event.slug, `/matches/${match.id}`)}
                showDate
              />
            ))}
          </div>
        ) : (
          <Card className="flex flex-col items-center gap-2.5 border-dashed border-border bg-card/80 px-5 py-9 text-center shadow-none">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Trophy className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-bold text-foreground">ยังไม่มีรายการแข่งขันที่ประกาศ</p>
            <p className="text-xs text-muted-foreground">
              สามารถดูชนิดกีฬาและสนามแข่งขันของงานนี้ได้จากเมนูด้านล่าง
            </p>
          </Card>
        )}
      </section>

      {/* 5. Quick Access Competition Hub */}
      <section
        aria-label="ติดตามการแข่งขัน"
        className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-5"
      >
        <SectionAccentHeading title="ติดตามการแข่งขัน" />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {quickLinks.map(({ key, label, desc, href, Icon }) => (
            <Card
              key={key}
              asChild
              className="group border-border bg-background/60 shadow-none transition-all duration-150 hover:border-accent-foreground/40 hover:bg-accent/50"
            >
              <Link
                href={href}
                className="flex min-h-[92px] items-center justify-between gap-2 rounded-2xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-5"
              >
                <div className="flex min-w-0 flex-col gap-1.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                    <Icon className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
                  </div>
                  <span className="truncate text-sm font-bold text-foreground sm:text-[0.95rem]">
                    {label}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">{desc}</span>
                </div>
                <ChevronRight
                  className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                  aria-hidden="true"
                />
              </Link>
            </Card>
          ))}
        </div>
      </section>

      {/* 6. Live Medal Standings Snapshot */}
      {data.medals.length > 0 && (
        <section aria-label="สรุปเหรียญรางวัลล่าสุด">
          <SectionAccentHeading
            title="สรุปเหรียญรางวัลล่าสุด"
            subtitle="อันดับทีมนำตามจำนวนเหรียญทอง เงิน และทองแดง"
            action={{ href: eventPath(event.slug, '/medals'), label: 'ดูตารางเหรียญทั้งหมด' }}
          />
          <Card className="overflow-hidden border-border bg-card">
            <div className="divide-y divide-border">
              {data.medals.slice(0, 5).map((row) => (
                <div
                  key={row.teamId}
                  className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={cn(
                        'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold tabular-nums',
                        row.rank === 1
                          ? 'bg-[#fef3c7] text-[#92400e]'
                          : row.rank === 2
                            ? 'bg-[#f1f5f9] text-[#334155]'
                            : row.rank === 3
                              ? 'bg-[#ffedd5] text-[#9a3412]'
                              : 'bg-muted text-muted-foreground',
                      )}
                    >
                      {row.rank}
                    </span>
                    <span className="truncate text-sm font-bold text-foreground">{row.team}</span>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 text-xs font-bold tabular-nums sm:gap-4 sm:text-sm">
                    <span className="inline-flex items-center gap-1 text-foreground">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#eab308]" aria-hidden="true" />
                      {row.gold}
                    </span>
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#94a3b8]" aria-hidden="true" />
                      {row.silver}
                    </span>
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#d97706]" aria-hidden="true" />
                      {row.bronze}
                    </span>
                    <span className="min-w-[2.5rem] rounded-full bg-accent px-2 py-0.5 text-center text-xs font-extrabold text-accent-foreground">
                      {row.gold + row.silver + row.bronze}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </section>
      )}

      {/* 7. Public Photo Gallery / PR Media Showcase */}
      {galleryItems.length > 0 && (
        <section aria-label="ภาพบรรยากาศการแข่งขัน">
          <SectionAccentHeading
            title="ภาพบรรยากาศและสื่อประชาสัมพันธ์"
            subtitle="รวมภาพกิจกรรมและไฮไลต์สำคัญของงานกีฬา"
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {galleryItems.slice(0, 8).map((item) => {
              const src = publicImageSource(item.url);
              if (!src) return null;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxMedia(item)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-border bg-accent text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <PublicImage
                    src={src}
                    alt={item.caption ?? `ภาพกิจกรรม ${event.title}`}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {item.caption && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-2.5">
                      <p className="line-clamp-1 text-xs font-medium text-white">{item.caption}</p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <ShadcnDialog
            open={Boolean(lightboxMedia)}
            onOpenChange={(open) => {
              if (!open) setLightboxMedia(null);
            }}
          >
            <ShadcnDialogContent className="max-w-2xl border-border bg-popover text-foreground">
              <ShadcnDialogHeader>
                <ShadcnDialogTitle className="flex items-center gap-2 text-foreground">
                  <Images className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                  <span>ภาพบรรยากาศงานกีฬา</span>
                </ShadcnDialogTitle>
                <ShadcnDialogDescription className="text-muted-foreground">
                  {lightboxMedia?.caption || event.title}
                </ShadcnDialogDescription>
              </ShadcnDialogHeader>
              {lightboxMedia && (
                <img
                  src={publicImageSource(lightboxMedia.url)}
                  alt={lightboxMedia.caption ?? event.title}
                  className="max-h-[65dvh] w-full rounded-xl bg-background object-contain"
                />
              )}
            </ShadcnDialogContent>
          </ShadcnDialog>
        </section>
      )}

      {/* 8. Participating Sports Strip */}
      {data.sports.length > 0 && (
        <section aria-label="ชนิดกีฬาที่เปิดแข่งขัน">
          <SectionAccentHeading
            title="ชนิดกีฬาที่เปิดแข่งขัน"
            action={{ href: eventPath(event.slug, '/sports'), label: 'ดูทั้งหมด' }}
          />
          <div className="flex flex-wrap gap-2.5">
            {data.sports.map((sport) => (
              <Link
                key={sport.id}
                href={eventPath(event.slug, `/sports/${encodeURIComponent(sport.slug)}`)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground shadow-xs transition-colors hover:border-accent-foreground/40 hover:bg-accent"
              >
                <Trophy className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                <span>{sport.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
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
