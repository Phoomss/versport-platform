'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  CalendarDays,
  ChevronRight,
  Clock,
  Images,
  Landmark,
  MapPin,
  Medal,
  Megaphone,
  Network,
  Newspaper,
  Pin,
  Radio,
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
import { presets, type EventData, type PublicDataSection, type PublicMediaItem } from './contracts';
import { PublicDataStatus, publicDataUnavailable } from './public-data-status';
import { FanMode } from './fan-mode';
import { PublicLayout } from './layouts';
import type { PublishedEvent } from './public-event-profile';
import { PublishedCompetition } from './public-competition/published-views';
import { isCompetitionScreen, PublicCompetition } from './public-competition';
import { PublicMatchCard } from './public-competition/controls';
import {
  estimateReadingMinutes,
  getBracketHref,
  pickFeaturedMatches,
  PublicEditorialSidebar,
  stripHtmlText,
} from './public-newsroom';
import { PublicSupporting } from './public-supporting';
import { PublicImage, publicImageSource } from './public-supporting/components';
<<<<<<< HEAD
import { formatThaiEventDateRange } from './public-supporting/date-range';
import './public-supporting/screens.css';
=======
import { formatThaiEventDateRange } from './public-supporting/directory';
>>>>>>> origin/develop
import { eventPath, type ScreenRoute } from './routes';
import { dateLabel } from './ui';

function SectionAccentHeading({
  title,
  subtitle,
  action,
  badge,
}: {
  title: string;
  subtitle?: string;
  action?: { href: string; label: string };
  badge?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-border pb-2.5">
      <div className="space-y-0.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span aria-hidden="true" className="h-5 w-[4px] shrink-0 rounded-full bg-primary" />
          <h2 className="text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
            {title}
          </h2>
          {badge}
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

export function PublicHome({ data, eventId }: { data: EventData; eventId?: string }) {
  const { event } = data;
  const matchesUnavailable = publicDataUnavailable(data, ['matches', 'sports', 'teams', 'venues']);
  const newsUnavailable = publicDataUnavailable(data, ['news']);
  const [lightboxMedia, setLightboxMedia] = useState<PublicMediaItem | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('');

  const liveMatches = data.matches.filter((match) => match.matchStatus === 'live');
  const featuredMatches = pickFeaturedMatches(data.matches, 4);

  const matchSectionTitle =
    liveMatches.length > 0
      ? 'รายงานสดจากสนามแข่งขัน'
      : data.matches.some((m) => m.matchStatus === 'scheduled')
        ? 'โปรแกรมและคู่แข่งขันเด่น'
        : data.matches.some((m) => m.matchStatus === 'finished')
          ? 'ผลการแข่งขันล่าสุด'
          : 'ศูนย์ติดตามการแข่งขัน';

  const sortedNews = [...data.news].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return Date.parse(b.publishedAt) - Date.parse(a.publishedAt);
  });
  const categories = [...new Set(sortedNews.map((item) => item.category).filter(Boolean))];
  const selectedCategory = categories.includes(activeCategory) ? activeCategory : '';
  const filteredNews = selectedCategory
    ? sortedNews.filter((item) => item.category === selectedCategory)
    : sortedNews;

  const leadStory = filteredNews[0];
  const secondaryStories = filteredNews.slice(1, 5);
  const moreHeadlines = filteredNews.slice(5, 11);
  const tickerItems = (data.tickers ?? []).length > 0 ? data.tickers! : [];
  const galleryItems = (data.media ?? []).filter((item) => Boolean(publicImageSource(item.url)));

  const bracketHref = getBracketHref(data);
  const dateRange = formatThaiEventDateRange(event.startsAt, event.endsAt);
  const bannerSrc = publicImageSource(event.theme.assets?.banner?.src);
  const logoSrc = publicImageSource(event.theme.assets?.logo?.src);
  const isArchived = event.status === 'archived';
  const hasNews = sortedNews.length > 0;
  const matchDeskFirst = liveMatches.length > 0 || !hasNews;

  const leadStoryCover = leadStory ? publicImageSource(leadStory.coverUrl) : undefined;
  const leadStoryExcerpt = leadStory ? leadStory.summary || stripHtmlText(leadStory.body) : '';

  const matchDeskSection = matchesUnavailable ? null : (
    <section aria-label={matchSectionTitle}>
      <SectionAccentHeading
        title={matchSectionTitle}
        subtitle={
          liveMatches.length > 0
            ? `กำลังแข่งขัน ${liveMatches.length} คู่ · อัปเดตผลอัตโนมัติ`
            : 'ติดตามโปรแกรมแข่ง ผลคะแนนสด และผลอย่างเป็นทางการ'
        }
        badge={
          liveMatches.length > 0 ? (
            <Badge variant="live" className="rounded-full px-2.5 py-0.5 text-xs font-bold">
              <Radio className="mr-1 h-3 w-3" aria-hidden="true" />
              สด {liveMatches.length} คู่
            </Badge>
          ) : undefined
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
          className={cn('grid grid-cols-1 gap-4', featuredMatches.length > 1 && 'sm:grid-cols-2')}
        >
          {featuredMatches.map((match) => (
            <PublicMatchCard
              key={match.id}
              match={match}
              data={data}
              href={eventPath(event.slug, `/matches/${encodeURIComponent(match.id)}`)}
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
          <p className="text-xs text-muted-foreground">เลือกดูกีฬาและสนามแข่งขันได้ระหว่างรอประกาศตาราง</p>
          <div className="flex flex-wrap justify-center gap-2">
            <ShadcnButton asChild>
              <Link href={eventPath(event.slug, '/sports')}>ดูกีฬา</Link>
            </ShadcnButton>
            <ShadcnButton asChild>
              <Link href={eventPath(event.slug, '/venues')}>ดูสนามแข่งขัน</Link>
            </ShadcnButton>
          </div>
        </Card>
      )}
    </section>
  );

  return (
    <div className="space-y-6">
      {/* 1. Breaking News Wire Bar */}
      {tickerItems.length > 0 && (
        <section
          aria-label="ประกาศด่วน"
          className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-[var(--versport-hero)] px-4 py-2.5 text-white shadow-sm sm:flex-row sm:items-center sm:gap-3"
        >
          <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-extrabold text-primary-foreground">
            <Megaphone className="h-3.5 w-3.5" aria-hidden="true" />
            ข่าวด่วน
          </span>
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-5 gap-y-1">
            {tickerItems.slice(0, 3).map((ticker) => (
              <Link
                key={ticker.id}
                href={eventPath(event.slug, `/news/${encodeURIComponent(ticker.slug)}`)}
                className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-white/95 transition-colors hover:text-[var(--versport-hero-accent)]"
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

      {/* 2. Compact Editorial Event Masthead Banner */}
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
              className="absolute inset-0 h-full w-full object-cover object-center opacity-50"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 86% 18%, color-mix(in srgb, var(--primary) 28%, transparent), transparent 48%), linear-gradient(95deg, color-mix(in srgb, var(--versport-hero) 94%, black) 0%, color-mix(in srgb, var(--versport-hero) 78%, transparent) 58%, color-mix(in srgb, var(--versport-hero) 45%, transparent) 100%)',
              }}
            />
          </>
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              backgroundImage:
                'radial-gradient(circle at 86% 18%, color-mix(in srgb, var(--primary) 30%, transparent), transparent 48%), linear-gradient(135deg, var(--versport-hero) 0%, color-mix(in srgb, var(--versport-hero) 85%, var(--primary)) 100%)',
            }}
          />
        )}

        <div className="relative z-10 flex flex-col gap-4 p-5 sm:p-7 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div className="min-w-0 flex-1 space-y-3">
            {/* Status & Meta Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                className={cn(
                  'rounded-full px-3 py-0.5 text-xs font-bold',
                  isArchived ? 'bg-white/15 text-white/90' : 'bg-primary text-primary-foreground',
                )}
              >
                {isArchived ? 'เก็บถาวร · ดูย้อนหลัง' : 'ศูนย์ข่าวและการแข่งขันอย่างเป็นทางการ'}
              </Badge>
              {dateRange && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-3 py-0.5 text-xs font-semibold text-white/95 backdrop-blur-sm">
                  <CalendarDays
                    className="h-3.5 w-3.5 text-[var(--versport-hero-accent)]"
                    aria-hidden="true"
                  />
                  {dateRange}
                </span>
              )}
              {event.institution && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-3 py-0.5 text-xs font-semibold text-white/95 backdrop-blur-sm">
                  <Landmark
                    className="h-3.5 w-3.5 text-[var(--versport-hero-accent)]"
                    aria-hidden="true"
                  />
                  {event.institution}
                </span>
              )}
            </div>

            {/* Event Title & Description */}
            <div className="flex items-start gap-3.5">
              {logoSrc && (
                <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/95 p-1.5 shadow-md sm:flex">
                  <img src={logoSrc} alt="" className="h-full w-full object-contain" />
                </div>
              )}
              <div className="min-w-0 max-w-2xl space-y-1.5">
                <h1
                  id="event-hero-title"
                  className="text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl"
                >
                  {event.title}
                </h1>
                <p className="line-clamp-2 text-sm leading-relaxed text-white/85">
                  {event.description ||
                    'เกาะติดทุกข่าวประชาสัมพันธ์ ผลแข่งสด ตารางการแข่งขัน สายแข่ง และสรุปตารางเหรียญรางวัลอย่างเป็นทางการ'}
                </p>
              </div>
            </div>

            {/* Primary Hero CTAs */}
            <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
              {isArchived ? (
                <>
                  <ShadcnButton
                    asChild
                    variant="default"
                    className="rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:brightness-95"
                  >
                    <Link href={eventPath(event.slug, '/results')}>
                      <BarChart3 className="h-4 w-4" aria-hidden="true" />
                      <span>ดูผลการแข่งขันย้อนหลัง</span>
                    </Link>
                  </ShadcnButton>
                  <ShadcnButton
                    asChild
                    variant="outline"
                    className="rounded-xl border-white/25 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur-sm hover:border-white/40 hover:bg-white/20 hover:text-white"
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
                    className="rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:brightness-95"
                  >
                    <Link
                      href={eventPath(
                        event.slug,
                        liveMatches.length > 0 ? '/schedule?status=live' : '/schedule',
                      )}
                    >
                      <CalendarDays className="h-4 w-4" aria-hidden="true" />
                      <span>{liveMatches.length > 0 ? 'ดูการแข่งขันสด' : 'ดูตารางการแข่งขัน'}</span>
                    </Link>
                  </ShadcnButton>
                  <ShadcnButton
                    asChild
                    variant="outline"
                    className="rounded-xl border-white/25 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur-sm hover:border-white/40 hover:bg-white/20 hover:text-white"
                  >
                    <Link href={eventPath(event.slug, '/news')}>
                      <Newspaper
                        className="h-4 w-4 text-[var(--versport-hero-accent)]"
                        aria-hidden="true"
                      />
                      <span>อ่านข่าวทั้งหมด</span>
                    </Link>
                  </ShadcnButton>
                </>
              )}
            </div>
          </div>

          {/* Compact Event Stats Grid */}
          <div className="grid shrink-0 grid-cols-4 gap-2 lg:grid-cols-2">
            <Link
              href={eventPath(event.slug, '/sports')}
              className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-black/30 px-3 py-2 backdrop-blur-sm transition-colors hover:bg-white/15"
            >
              <Trophy
                className="hidden h-4 w-4 shrink-0 text-[var(--versport-hero-accent)] sm:block"
                aria-hidden="true"
              />
              <div className="leading-tight">
                <span className="block text-sm font-extrabold tabular-nums text-white">
                  {publicDataUnavailable(data, ['sports']) ? '–' : data.sports.length}
                </span>
                <span className="text-[0.68rem] text-white/80">ชนิดกีฬา</span>
              </div>
            </Link>
            <Link
              href={eventPath(event.slug, '/teams')}
              className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-black/30 px-3 py-2 backdrop-blur-sm transition-colors hover:bg-white/15"
            >
              <Users
                className="hidden h-4 w-4 shrink-0 text-[var(--versport-hero-accent)] sm:block"
                aria-hidden="true"
              />
              <div className="leading-tight">
                <span className="block text-sm font-extrabold tabular-nums text-white">
                  {publicDataUnavailable(data, ['teams']) ? '–' : data.teams.length}
                </span>
                <span className="text-[0.68rem] text-white/80">{event.teamLabel}</span>
              </div>
            </Link>
            <Link
              href={eventPath(event.slug, '/venues')}
              className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-black/30 px-3 py-2 backdrop-blur-sm transition-colors hover:bg-white/15"
            >
              <MapPin
                className="hidden h-4 w-4 shrink-0 text-[var(--versport-hero-accent)] sm:block"
                aria-hidden="true"
              />
              <div className="leading-tight">
                <span className="block text-sm font-extrabold tabular-nums text-white">
                  {publicDataUnavailable(data, ['venues']) ? '–' : data.venues.length}
                </span>
                <span className="text-[0.68rem] text-white/80">สนามแข่ง</span>
              </div>
            </Link>
            <Link
              href={eventPath(event.slug, '/schedule')}
              className="flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-black/30 px-3 py-2 backdrop-blur-sm transition-colors hover:bg-white/15"
            >
              <Network
                className="hidden h-4 w-4 shrink-0 text-[var(--versport-hero-accent)] sm:block"
                aria-hidden="true"
              />
              <div className="leading-tight">
                <span className="block text-sm font-extrabold tabular-nums text-white">
                  {publicDataUnavailable(data, ['matches']) ? '–' : data.matches.length}
                </span>
                <span className="text-[0.68rem] text-white/80">แมตช์</span>
              </div>
            </Link>
          </div>
        </div>
      </section>
      {eventId && !isArchived && <FanMode key={eventId} eventId={eventId} data={data} />}

      <nav aria-label="ทางลัดติดตามการแข่งขัน" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(
          [
            ['ตารางแข่งขัน', eventPath(event.slug, '/schedule'), CalendarDays],
            ['ผลการแข่งขัน', eventPath(event.slug, '/results'), BarChart3],
            ['สายแข่งขัน', bracketHref, Network],
            ['ตารางเหรียญ', eventPath(event.slug, '/medals'), Medal],
          ] as const
        ).map(([label, href, Icon]) => (
          <ShadcnButton asChild key={label} className="min-h-12 gap-2">
            <Link href={href}>
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </Link>
          </ShadcnButton>
        ))}
      </nav>

      {/* 3. Sports Newsroom Editorial Grid (8:4 Desktop, Stacked Mobile) */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Main Editorial Stream (8 Cols) */}
        <div className="space-y-8 lg:col-span-8">
          {/* Adaptive ordering: if no news yet, elevate Match Desk to the top so page is immediately lively */}
          {matchDeskFirst && matchDeskSection}

          {/* Front Page Newsroom Section */}
          {!newsUnavailable && (
            <section aria-label="ข่าวเด่นและประชาสัมพันธ์">
              <SectionAccentHeading
                title="ข่าวเด่นหน้าหนึ่ง"
                subtitle="เกาะติดข่าวสาร ประกาศสำคัญ และความเคลื่อนไหวล่าสุดของงาน"
                action={{ href: eventPath(event.slug, '/news'), label: 'ดูข่าวทั้งหมด' }}
              />

              {/* Inline Category Filter Pills */}
              {categories.length > 1 && (
                <div
                  className="mb-4 flex flex-wrap items-center gap-2"
                  role="group"
                  aria-label="กรองข่าวหน้าแรกตามหมวดหมู่"
                >
                  <button
                    type="button"
                    onClick={() => setActiveCategory('')}
                    aria-pressed={!selectedCategory}
                    className={cn(
                      'min-h-[44px] rounded-full border px-3.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      !selectedCategory
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'border-border bg-card text-foreground hover:bg-accent',
                    )}
                  >
                    ทั้งหมด ({sortedNews.length})
                  </button>
                  {categories.map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setActiveCategory(cat)}
                        aria-pressed={active}
                        className={cn(
                          'min-h-[44px] rounded-full border px-3.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                          active
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-border bg-card text-foreground hover:bg-accent',
                        )}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              )}

              {leadStory ? (
                <div className="space-y-5">
                  {/* Lead Magazine Hero Story */}
                  <Card
                    asChild
                    className="group overflow-hidden border-border bg-card transition-all duration-150 hover:border-accent-foreground/40 hover:shadow-md"
                  >
                    <Link
                      href={eventPath(event.slug, `/news/${encodeURIComponent(leadStory.slug)}`)}
                      className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {leadStoryCover ? (
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-accent">
                          <PublicImage
                            src={leadStoryCover}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                          />
                          <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
                            <Badge className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                              {leadStory.pinned ? 'ข่าวเด่น · ปักหมุด' : 'พาดหัวล่าสุด'}
                            </Badge>
                            {leadStory.category && (
                              <Badge className="rounded-full bg-popover/95 px-3 py-1 text-xs font-semibold text-foreground">
                                {leadStory.category}
                              </Badge>
                            )}
                          </div>
                          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                            <h3 className="line-clamp-2 text-xl font-extrabold leading-snug text-white drop-shadow-xs sm:text-2xl">
                              {leadStory.name}
                            </h3>
                          </div>
                        </div>
                      ) : (
                        <div
                          className="relative flex min-h-[180px] w-full flex-col justify-between overflow-hidden bg-accent p-5 sm:p-6"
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
                                'พาดหัวล่าสุด'
                              )}
                            </Badge>
                            {leadStory.category && (
                              <Badge className="rounded-full bg-popover/90 px-3 py-1 text-xs font-semibold text-foreground">
                                {leadStory.category}
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-end justify-between gap-4 pt-4">
                            <h3 className="line-clamp-2 text-xl font-extrabold leading-snug text-foreground group-hover:text-accent-foreground sm:text-2xl">
                              {leadStory.name}
                            </h3>
                            <Newspaper
                              className="hidden h-12 w-12 shrink-0 text-accent-foreground/25 sm:block"
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          </div>
                        </div>
                      )}

                      <div className="space-y-3 p-5 sm:p-6">
                        {leadStoryExcerpt && (
                          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                            {leadStoryExcerpt}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-muted-foreground">
                            {leadStory.publishedAt && (
                              <time dateTime={leadStory.publishedAt}>
                                {dateLabel(leadStory.publishedAt, 'long')}
                              </time>
                            )}
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              อ่าน ~{estimateReadingMinutes(leadStory.body || leadStory.summary)} นาที
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-accent-foreground sm:text-sm">
                            อ่านข่าวเต็ม
                            <ArrowRight
                              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </Card>

                  {/* Sub-Featured 2-Column News Grid */}
                  {secondaryStories.length > 0 && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {secondaryStories.map((story) => {
                        const thumb = publicImageSource(story.coverUrl);
                        const excerpt = story.summary || stripHtmlText(story.body);
                        return (
                          <Card
                            key={story.id}
                            asChild
                            className="group overflow-hidden border-border bg-card transition-all duration-150 hover:border-accent-foreground/40 hover:shadow-md"
                          >
                            <Link
                              href={eventPath(
                                event.slug,
                                `/news/${encodeURIComponent(story.slug)}`,
                              )}
                              className="flex h-full flex-col rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {thumb ? (
                                <div className="aspect-[16/10] w-full overflow-hidden bg-accent">
                                  <PublicImage
                                    src={thumb}
                                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                  />
                                </div>
                              ) : (
                                <div className="flex items-center justify-between bg-accent/60 px-4 py-3 text-accent-foreground">
                                  <span className="text-xs font-bold">
                                    {story.category || 'ประชาสัมพันธ์'}
                                  </span>
                                  {story.pinned ? (
                                    <Pin className="h-4 w-4" aria-hidden="true" />
                                  ) : (
                                    <Megaphone className="h-4 w-4" aria-hidden="true" />
                                  )}
                                </div>
                              )}
                              <div className="flex flex-1 flex-col justify-between gap-2.5 p-4">
                                <div className="space-y-1.5">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <Badge className="rounded-full bg-accent px-2.5 py-0.5 text-[0.68rem] font-semibold text-accent-foreground">
                                      {story.category || 'ข่าวสาร'}
                                    </Badge>
                                    {story.pinned && (
                                      <Badge
                                        variant="provisional"
                                        className="rounded-full px-2 py-0.5 text-[0.68rem] font-semibold"
                                      >
                                        ปักหมุด
                                      </Badge>
                                    )}
                                  </div>
                                  <h3 className="line-clamp-2 text-base font-bold leading-snug text-foreground group-hover:text-accent-foreground">
                                    {story.name}
                                  </h3>
                                  {excerpt && (
                                    <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                                      {excerpt}
                                    </p>
                                  )}
                                </div>
                                {story.publishedAt && (
                                  <time
                                    dateTime={story.publishedAt}
                                    className="block pt-1 text-[0.72rem] font-medium text-muted-foreground"
                                  >
                                    {dateLabel(story.publishedAt, 'long')}
                                  </time>
                                )}
                              </div>
                            </Link>
                          </Card>
                        );
                      })}
                    </div>
                  )}

                  {/* Additional Newspaper Headlines List */}
                  {moreHeadlines.length > 0 && (
                    <Card className="overflow-hidden border-border bg-card">
                      <div className="divide-y divide-border">
                        {moreHeadlines.map((story) => {
                          const thumb = publicImageSource(story.coverUrl);
                          return (
                            <Link
                              key={story.id}
                              href={eventPath(
                                event.slug,
                                `/news/${encodeURIComponent(story.slug)}`,
                              )}
                              className="group flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                            >
                              {thumb && (
                                <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl bg-accent">
                                  <PublicImage src={thumb} className="h-full w-full object-cover" />
                                </div>
                              )}
                              <div className="min-w-0 flex-1 space-y-1">
                                <div className="flex flex-wrap items-center gap-2 text-[0.7rem]">
                                  <span className="font-bold text-accent-foreground">
                                    {story.category || 'ข่าวสาร'}
                                  </span>
                                  {story.publishedAt && (
                                    <time
                                      dateTime={story.publishedAt}
                                      className="text-muted-foreground"
                                    >
                                      {dateLabel(story.publishedAt, 'medium')}
                                    </time>
                                  )}
                                </div>
                                <h3 className="line-clamp-1 text-sm font-bold text-foreground group-hover:text-accent-foreground">
                                  {story.name}
                                </h3>
                              </div>
                              <ChevronRight
                                className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                                aria-hidden="true"
                              />
                            </Link>
                          );
                        })}
                      </div>
                    </Card>
                  )}
                </div>
              ) : (
                <Card className="flex flex-col items-center gap-3 border-dashed border-border bg-card/80 px-6 py-10 text-center shadow-none">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                    <Newspaper className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-base font-bold text-foreground">ยังไม่มีข่าวประชาสัมพันธ์ในขณะนี้</p>
                    <p className="text-sm text-muted-foreground">
                      เมื่อผู้จัดงานเผยแพร่ข่าวสารหรือประกาศสำคัญ ข่าวจะแสดงที่หน้าแรกทันที
                    </p>
                  </div>
                </Card>
              )}
            </section>
          )}

          {/* Match Desk appears right below news when news exists */}
          {!matchDeskFirst && matchDeskSection}

          {/* Photo Essay / Public Gallery Showcase */}
          {galleryItems.length > 0 && (
            <section aria-label="ภาพบรรยากาศการแข่งขัน">
              <SectionAccentHeading
                title="ประมวลภาพบรรยากาศ"
                subtitle="รวมภาพกิจกรรมและไฮไลต์สำคัญจากขอบสนาม"
              />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {galleryItems.slice(0, 7).map((item, idx) => {
                  const src = publicImageSource(item.url);
                  if (!src) return null;
                  const featured = idx === 0 && galleryItems.length >= 3;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLightboxMedia(item)}
                      className={cn(
                        'group relative overflow-hidden rounded-2xl border border-border bg-accent text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        featured ? 'col-span-2 aspect-[16/9]' : 'aspect-[4/3]',
                      )}
                    >
                      <PublicImage
                        src={src}
                        alt={item.caption ?? `ภาพกิจกรรม ${event.title}`}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      {item.caption && (
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-3">
                          <p className="line-clamp-1 text-xs font-semibold text-white">
                            {item.caption}
                          </p>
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
        </div>

        {/* Sticky Editorial Sidebar (4 Cols) */}
        <div className="lg:col-span-4">
          <PublicEditorialSidebar
            data={data}
            showLatestNews={sortedNews.length > 2}
            showMatches
            showMedals
            showExplore
          />
        </div>
      </div>
    </div>
  );
}

export function PublicEvent({
  route,
  data,
  publishedEvent,
  live,
  onRetry,
  refreshing,
  refreshError,
  updatedAt,
}: {
  route: ScreenRoute;
  data: EventData;
  publishedEvent?: PublishedEvent;
  live?: boolean;
  onRetry?: () => void;
  refreshing?: boolean;
  refreshError?: boolean;
  updatedAt?: number;
}) {
  const params = useSearchParams();
  const { event } = data;
  const real = Boolean(publishedEvent);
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
  const dependencies: Record<string, PublicDataSection[]> = {
    schedule: ['matches', 'sports', 'teams', 'venues'],
    results: ['matches', 'sports', 'teams', 'venues'],
    matches: ['matches', 'sports', 'teams', 'venues'],
    bracket: real ? [] : ['matches', 'sports', 'teams'],
    medals: ['medals', 'sports', 'teams', 'placements'],
    news: ['news'],
    sports: ['sports', 'entries', 'matches', 'teams', 'venues'],
    teams: ['teams', 'entries', 'sports', 'matches'],
    venues: ['venues', 'matches', 'sports', 'teams'],
  };
  const blocked = publicDataUnavailable(data, dependencies[route.section] ?? []);
  const selected =
    route.section === 'matches'
      ? params.get('from') === 'results'
        ? 'results'
        : 'schedule'
      : ['bracket', 'medals'].includes(route.section)
        ? 'results'
        : ['home', 'news', 'schedule', 'results'].includes(route.section)
          ? route.section
          : 'more';
  return (
    <PublicLayout
      event={event}
      eventData={data}
      theme={theme}
      selected={selected}
      activeSection={route.section}
      contentIdentity={`${route.section}/${route.resourceId ?? ''}`}
      published={real}
    >
      {real && (
        <PublicDataStatus
          live={live}
          data={data}
          onRetry={onRetry}
          refreshing={refreshing}
          refreshError={refreshError}
          updatedAt={updatedAt}
        />
      )}
      {blocked ? (
        <Card className="border-border bg-card p-6 text-foreground">
          <h1 className="text-lg font-bold">{route.title}</h1>
          <p className="mt-2 text-muted-foreground">
            ยังแสดงข้อมูลส่วนนี้ไม่ได้ กรุณาลองอีกครั้ง หรือเลือกดูส่วนอื่นจากเมนู
          </p>
          <ShadcnButton asChild className="mt-4">
            <Link href={eventPath(event.slug)}>กลับหน้าแรกงานกีฬา</Link>
          </ShadcnButton>
        </Card>
      ) : home ? (
        <PublicHome data={data} eventId={publishedEvent?.id} />
      ) : publishedEvent && route.section === 'bracket' ? (
        <PublishedCompetition route={route} event={publishedEvent} />
      ) : competition ? (
        <PublicCompetition route={route} data={data} real={real} />
      ) : (
        <PublicSupporting route={route} data={data} real={real} publishedEvent={publishedEvent} />
      )}
    </PublicLayout>
  );
}
