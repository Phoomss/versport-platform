'use client';

import Link from 'next/link';
import type { CSSProperties } from 'react';
import {
  CalendarDays,
  ChevronRight,
  MapPin,
  Medal,
  Network,
  Newspaper,
  Radio,
  Trophy,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { EventData, Match } from './contracts';
import { publicDataUnavailable } from './public-data-status';
import { eventPath } from './routes';
import { dateLabel, matchStatusLabels, resultStatusLabels, timeLabel } from './ui';

function PublicResultLabel({ match }: { match: Match }) {
  if (
    match.matchStatus !== 'finished' &&
    match.scoreDisplay === null &&
    match.resultStatus === 'pending'
  )
    return null;
  return (
    <span className="mt-1 block text-[0.7rem] font-semibold">
      {match.resultStatus === 'official'
        ? 'ผลทางการ'
        : `ผลไม่เป็นทางการ · ${resultStatusLabels[match.resultStatus]}`}
    </span>
  );
}

export function stripHtmlText(input: string): string {
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function estimateReadingMinutes(input: string): number {
  const plain = stripHtmlText(input);
  if (!plain) return 1;
  // Works for both Thai (no spaces, ~600 chars/min) and Latin (~200 words/min)
  const minutes = Math.max(1, Math.round(plain.length / 650));
  return Math.min(minutes, 30);
}

export function pickFeaturedMatches(matches: Match[], limit = 6): Match[] {
  const live = matches.filter((m) => m.matchStatus === 'live');
  const scheduled = matches
    .filter((m) => m.matchStatus === 'scheduled')
    .sort((a, b) => (a.startsAt ?? '\uffff').localeCompare(b.startsAt ?? '\uffff'));
  const finished = matches
    .filter((m) => m.matchStatus === 'finished')
    .sort((a, b) => (b.startsAt ?? '').localeCompare(a.startsAt ?? ''));
  return [...live, ...scheduled, ...finished].slice(0, limit);
}

export function getBracketHref(data: EventData): string {
  const bracketDivision =
    data.divisions.find((item) =>
      data.bracket.some((slot) =>
        data.matches.some((match) => match.id === slot.matchId && match.divisionId === item.id),
      ),
    ) ?? data.divisions[0];

  return bracketDivision
    ? eventPath(data.event.slug, `/bracket/${encodeURIComponent(bracketDivision.id)}`)
    : eventPath(data.event.slug, '/sports');
}

function resolveTeamName(data: EventData, teamId: string): string {
  const team = data.teams.find((t) => t.id === teamId);
  return team?.abbreviation || team?.name || data.opponentNames?.[teamId] || 'รอคู่แข่ง';
}

function resolveFullTeamName(data: EventData, teamId: string): string {
  return (
    data.teams.find((t) => t.id === teamId)?.name ?? data.opponentNames?.[teamId] ?? 'รอคู่แข่งขัน'
  );
}

/**
 * Top horizontal scoreboard strip displayed across all public `/e/[slug]/*` pages,
 * giving the entire event portal a live sports newsroom feel.
 */
export function PublicScoreStrip({ data }: { data: EventData }) {
  const { event } = data;
  const liveCount = data.matches.filter((m) => m.matchStatus === 'live').length;
  const stripMatches = pickFeaturedMatches(data.matches, 12);

  if (stripMatches.length === 0 || publicDataUnavailable(data, ['matches', 'sports', 'teams']))
    return null;

  function renderMatchCard(match: Match, key: string, isDuplicate: boolean) {
    const division = data.divisions.find((d) => d.id === match.divisionId);
    const sport = data.sports.find((s) => s.id === division?.sportId);
    const home = resolveTeamName(data, match.homeId);
    const away = resolveTeamName(data, match.awayId);
    const isLive = match.matchStatus === 'live';
    const isFinished = match.matchStatus === 'finished';
    const scoreOrTime =
      match.scoreDisplay ??
      (match.matchStatus === 'scheduled' && match.startsAt ? timeLabel(match.startsAt) : '–');

    return (
      <Link
        key={key}
        href={eventPath(event.slug, `/matches/${encodeURIComponent(match.id)}`)}
        tabIndex={isDuplicate ? -1 : undefined}
        aria-hidden={isDuplicate ? true : undefined}
        className={cn(
          'inline-flex min-h-[44px] shrink-0 items-center gap-2.5 rounded-xl border px-3 py-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          isLive
            ? 'border-red-400/50 bg-red-500/15 hover:bg-red-500/25'
            : 'border-white/15 bg-white/5 hover:bg-white/15',
          isDuplicate && 'motion-reduce:hidden',
        )}
      >
        <div className="flex flex-col leading-tight">
          <span className="max-w-[110px] truncate text-[0.65rem] font-semibold text-white/75">
            {sport?.name ?? 'กีฬา'}
          </span>
          <span className="font-bold text-white">
            {match.rankedEntries ? (
              'รอบจัดอันดับ'
            ) : (
              <>
                {home} <span className="font-normal text-white/60">vs</span> {away}
              </>
            )}
          </span>
        </div>
        <div className="flex flex-col items-end leading-tight">
          <span
            className={cn(
              'rounded px-1.5 py-0.5 text-[0.65rem] font-extrabold tabular-nums',
              isLive
                ? 'bg-red-600 text-white'
                : isFinished
                  ? 'bg-white/15 text-white'
                  : 'bg-primary text-primary-foreground',
            )}
          >
            {scoreOrTime}
          </span>
          <span className="mt-0.5 text-[0.6rem] font-semibold text-white/70">
            {isLive ? 'สด' : isFinished ? 'จบแล้ว' : 'กำหนดการ'}
          </span>
          {match.matchStatus === 'scheduled' && match.startsAt && (
            <span className="mt-1 text-[0.65rem] text-white/90">
              {dateLabel(match.startsAt, 'medium')}
            </span>
          )}
          <PublicResultLabel match={match} />
        </div>
      </Link>
    );
  }

  const shouldAnimate = stripMatches.length >= 2;
  const repeatCount = Math.max(1, Math.ceil(5 / stripMatches.length));
  const durationSeconds = stripMatches.length * repeatCount * 5;

  return (
    <section
      aria-label="แถบสกอร์และโปรแกรมการแข่งขันสด"
      className="border-b border-white/10 bg-[var(--versport-hero)] text-white"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-1.5 sm:px-6 lg:px-8">
        <Link
          href={eventPath(event.slug, liveCount > 0 ? '/schedule?status=live' : '/schedule')}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-2.5 text-xs font-extrabold tracking-wide text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {liveCount > 0 ? (
            <>
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>
              <span>LIVE · {liveCount}</span>
            </>
          ) : (
            <>
              <Radio
                className="h-3.5 w-3.5 text-[var(--versport-hero-accent)]"
                aria-hidden="true"
              />
              <span>SCOREBOARD</span>
            </>
          )}
        </Link>

        {shouldAnimate ? (
          <div className="group min-w-0 flex-1 overflow-hidden py-0.5 [mask-image:linear-gradient(to_right,transparent_0,#000_18px,#000_calc(100%-18px),transparent_100%)] [scrollbar-width:none] motion-reduce:overflow-x-auto motion-reduce:[mask-image:none] [&::-webkit-scrollbar]:hidden">
            <div
              className="flex w-max animate-[score-marquee_var(--marquee-duration,30s)_linear_infinite] will-change-transform group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] motion-reduce:animate-none motion-reduce:will-change-auto"
              style={{ '--marquee-duration': `${durationSeconds}s` } as CSSProperties}
            >
              {[0, 1].map((halfIndex) => (
                <div
                  key={halfIndex}
                  aria-hidden={halfIndex === 1 ? true : undefined}
                  className={cn(
                    'flex shrink-0 items-center gap-2 pr-2',
                    halfIndex === 1 && 'motion-reduce:hidden',
                  )}
                >
                  {Array.from({ length: repeatCount }, (_, repeatIndex) =>
                    stripMatches.map((match) => {
                      const isDuplicate = halfIndex > 0 || repeatIndex > 0;
                      return renderMatchCard(
                        match,
                        `${halfIndex}-${repeatIndex}-${match.id}`,
                        isDuplicate,
                      );
                    }),
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {stripMatches.map((match) => renderMatchCard(match, match.id, false))}
          </div>
        )}

        <Link
          href={eventPath(event.slug, '/schedule')}
          className="hidden min-h-[44px] shrink-0 items-center gap-1 rounded-lg px-2 text-xs font-bold text-[var(--versport-hero-accent)] transition-colors hover:bg-white/10 sm:inline-flex"
        >
          <span>ทั้งหมด</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

/**
 * Sticky editorial sidebar shared between `/e/[slug]` homepage and `/e/[slug]/news` pages.
 * Keeps live matches, medal standings, and latest headlines visible alongside editorial stories.
 */
export function PublicEditorialSidebar({
  data,
  currentNewsSlug,
  showLatestNews = true,
  showMatches = true,
  showMedals = true,
  showExplore = true,
}: {
  data: EventData;
  currentNewsSlug?: string;
  showLatestNews?: boolean;
  showMatches?: boolean;
  showMedals?: boolean;
  showExplore?: boolean;
}) {
  const { event } = data;
  const sidebarMatches = pickFeaturedMatches(data.matches, 4);
  const liveCount = data.matches.filter((m) => m.matchStatus === 'live').length;
  const latestNews = [...data.news]
    .filter((item) => item.slug !== currentNewsSlug)
    .sort(
      (a, b) => Number(b.pinned) - Number(a.pinned) || b.publishedAt.localeCompare(a.publishedAt),
    )
    .slice(0, 5);
  const bracketHref = getBracketHref(data);

  return (
    <aside
      aria-label="สรุปข้อมูลการแข่งขันและข่าวล่าสุด"
      className="space-y-5 lg:sticky lg:top-24 lg:self-start"
    >
      {/* Widget 1: Match Center */}
      {showMatches && !publicDataUnavailable(data, ['matches', 'sports', 'teams']) && (
        <Card className="overflow-hidden border-border bg-card">
          <div className="flex items-center justify-between gap-2 border-b border-border bg-background/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="h-4 w-1 rounded-full bg-primary" />
              <h2 className="text-sm font-extrabold tracking-tight text-foreground">
                {liveCount > 0 ? 'ศูนย์ผลแข่งสด' : 'โปรแกรมและผลล่าสุด'}
              </h2>
            </div>
            {liveCount > 0 && (
              <Badge variant="live" className="rounded-full px-2 py-0.5 text-[0.68rem] font-bold">
                LIVE {liveCount}
              </Badge>
            )}
          </div>

          {sidebarMatches.length > 0 ? (
            <div className="divide-y divide-border">
              {sidebarMatches.map((match) => {
                const division = data.divisions.find((d) => d.id === match.divisionId);
                const sport = data.sports.find((s) => s.id === division?.sportId);
                const home = resolveFullTeamName(data, match.homeId);
                const away = resolveFullTeamName(data, match.awayId);
                const isLive = match.matchStatus === 'live';
                const statusLabel = matchStatusLabels[match.matchStatus] ?? match.matchStatus;
                const scoreText =
                  match.scoreDisplay ??
                  (match.matchStatus === 'scheduled' && match.startsAt
                    ? timeLabel(match.startsAt)
                    : '–');

                return (
                  <Link
                    key={match.id}
                    href={eventPath(event.slug, `/matches/${encodeURIComponent(match.id)}`)}
                    className="block px-4 py-3 transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  >
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="truncate text-[0.7rem] font-semibold text-muted-foreground">
                        {[sport?.name, match.round].filter(Boolean).join(' · ') || 'การแข่งขัน'}
                      </span>
                      <span
                        className={cn(
                          'shrink-0 rounded-full px-2 py-0.5 text-[0.65rem] font-bold',
                          isLive
                            ? 'bg-[var(--color-status-live-bg)] text-[var(--color-status-live-fg)]'
                            : 'bg-accent text-accent-foreground',
                        )}
                      >
                        {statusLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-foreground">
                      <span className="min-w-0 flex-1 truncate">
                        {match.rankedEntries ? 'รอบจัดอันดับ' : home}
                      </span>
                      <span className="shrink-0 rounded-md bg-background px-2 py-0.5 font-extrabold tabular-nums text-foreground">
                        {scoreText}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-right">
                        {match.rankedEntries ? null : away}
                      </span>
                    </div>
                    <PublicResultLabel match={match} />
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="px-4 py-5 text-center text-xs text-muted-foreground">
              ยังไม่มีรายการแข่งขันที่ประกาศ
            </p>
          )}

          <div className="grid grid-cols-3 divide-x divide-border border-t border-border bg-background/50 text-center">
            <Link
              href={eventPath(event.slug, '/schedule')}
              className="inline-flex min-h-[44px] items-center justify-center gap-1 px-2 text-xs font-bold text-accent-foreground transition-colors hover:bg-accent"
            >
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ตาราง</span>
            </Link>
            <Link
              href={eventPath(event.slug, '/results')}
              className="inline-flex min-h-[44px] items-center justify-center gap-1 px-2 text-xs font-bold text-accent-foreground transition-colors hover:bg-accent"
            >
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ผลแข่ง</span>
            </Link>
            <Link
              href={bracketHref}
              className="inline-flex min-h-[44px] items-center justify-center gap-1 px-2 text-xs font-bold text-accent-foreground transition-colors hover:bg-accent"
            >
              <Network className="h-3.5 w-3.5" aria-hidden="true" />
              <span>สายแข่ง</span>
            </Link>
          </div>
        </Card>
      )}

      {/* Widget 2: Mini Medal Standings */}
      {showMedals && !publicDataUnavailable(data, ['medals']) && data.medals.length > 0 && (
        <Card className="overflow-hidden border-border bg-card">
          <div className="flex items-center justify-between gap-2 border-b border-border bg-background/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="h-4 w-1 rounded-full bg-primary" />
              <h2 className="text-sm font-extrabold tracking-tight text-foreground">
                อันดับเหรียญรางวัล
              </h2>
            </div>
            <Medal className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
          </div>
          <div className="divide-y divide-border">
            {data.medals.slice(0, 5).map((row) => (
              <div
                key={row.teamId}
                className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={cn(
                      'inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[0.7rem] font-extrabold tabular-nums',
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
                  <span className="truncate font-bold text-foreground">{row.team}</span>
                </div>
                <div className="flex shrink-0 items-center gap-2 font-bold tabular-nums">
                  <span className="inline-flex items-center gap-1 text-foreground" title="ทอง">
                    <span className="h-2 w-2 rounded-full bg-[#eab308]" aria-hidden="true" />
                    {row.gold}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 text-muted-foreground"
                    title="เงิน"
                  >
                    <span className="h-2 w-2 rounded-full bg-[#94a3b8]" aria-hidden="true" />
                    {row.silver}
                  </span>
                  <span
                    className="inline-flex items-center gap-1 text-muted-foreground"
                    title="ทองแดง"
                  >
                    <span className="h-2 w-2 rounded-full bg-[#d97706]" aria-hidden="true" />
                    {row.bronze}
                  </span>
                </div>
              </div>
            ))}
          </div>
          <Link
            href={eventPath(event.slug, '/medals')}
            className="flex min-h-[44px] items-center justify-center gap-1 border-t border-border bg-background/50 px-4 text-xs font-bold text-accent-foreground transition-colors hover:bg-accent"
          >
            <span>ดูตารางเหรียญทั้งหมด</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Card>
      )}

      {/* Widget 3: Latest News Wire */}
      {showLatestNews && latestNews.length > 0 && (
        <Card className="overflow-hidden border-border bg-card">
          <div className="flex items-center justify-between gap-2 border-b border-border bg-background/60 px-4 py-3">
            <div className="flex items-center gap-2">
              <span aria-hidden="true" className="h-4 w-1 rounded-full bg-primary" />
              <h2 className="text-sm font-extrabold tracking-tight text-foreground">
                ข่าวล่าสุด · อัปเดตด่วน
              </h2>
            </div>
            <Newspaper className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
          </div>
          <ol className="divide-y divide-border">
            {latestNews.map((item, idx) => (
              <li key={item.id}>
                <Link
                  href={eventPath(event.slug, `/news/${encodeURIComponent(item.slug)}`)}
                  className="group flex items-start gap-3 px-4 py-3 transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  <span className="mt-0.5 shrink-0 font-mono text-sm font-extrabold tabular-nums text-primary">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="line-clamp-2 text-xs font-bold leading-snug text-foreground group-hover:text-accent-foreground sm:text-[0.82rem]">
                      {item.name}
                    </p>
                    <p className="text-[0.7rem] text-muted-foreground">
                      {[item.category, item.publishedAt && dateLabel(item.publishedAt, 'medium')]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>
          <Link
            href={eventPath(event.slug, '/news')}
            className="flex min-h-[44px] items-center justify-center gap-1 border-t border-border bg-background/50 px-4 text-xs font-bold text-accent-foreground transition-colors hover:bg-accent"
          >
            <span>ดูข่าวสารทั้งหมด</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Card>
      )}

      {/* Widget 4: Quick Explore (Sports, Teams, Venues) */}
      {showExplore && (
        <Card className="space-y-3 border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="h-4 w-1 rounded-full bg-primary" />
            <h2 className="text-sm font-extrabold tracking-tight text-foreground">ข้อมูลงานกีฬา</h2>
          </div>

          {data.sports.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {data.sports.slice(0, 8).map((sport) => (
                <Link
                  key={sport.id}
                  href={eventPath(event.slug, `/sports/${encodeURIComponent(sport.slug)}`)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-accent-foreground/40 hover:bg-accent"
                >
                  <Trophy className="h-3 w-3 text-accent-foreground" aria-hidden="true" />
                  <span>{sport.name}</span>
                </Link>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <Link
              href={eventPath(event.slug, '/teams')}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-bold text-foreground transition-colors hover:bg-accent"
            >
              <Users className="h-3.5 w-3.5 text-accent-foreground" aria-hidden="true" />
              <span>{event.teamLabel}</span>
            </Link>
            <Link
              href={eventPath(event.slug, '/venues')}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3 text-xs font-bold text-foreground transition-colors hover:bg-accent"
            >
              <MapPin className="h-3.5 w-3.5 text-accent-foreground" aria-hidden="true" />
              <span>สนามแข่ง</span>
            </Link>
          </div>
        </Card>
      )}
    </aside>
  );
}
