'use client';

import {
  Activity,
  ArrowUpRight,
  House,
  Moon,
  Newspaper,
  Sun,
  Trophy,
  UserRound,
} from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useLayoutEffect, useState } from 'react';
import { BrandLogo } from '../brand-logo';
import { GlassBottomNavigation, glassNavigationClearance } from '../glass-bottom-navigation';
import { ThemeScope } from '../theme-scope';
import type { ThemeMode } from '../contracts';
import { Explorer, explorerPageSize, FeaturedEvent, type ExplorerFilters } from './events';
import { MatchCenter, NewsBento, SportTiles } from './feeds';
import {
  eventStatus,
  thaiSort,
  type HomeDetails,
  type HomeEvent,
  type HomeSport,
  type StandingsReader,
} from './model';
import { button, HomeMessage, HomeSearch, HomeSection, primary, TextAction } from './ui';
import './homepage.css';

const navigation = [
  { href: '#events', name: 'งานกีฬา', icon: Trophy },
  { href: '#matches', name: 'ผลการแข่งขัน', icon: Activity },
  { href: '#news', name: 'ข่าวสาร', icon: Newspaper },
];
const mobileNavigation = [{ href: '#home', name: 'หน้าแรก', icon: House }, ...navigation].map(
  ({ name, ...item }) => ({ ...item, label: name }),
);
const width = 'mx-auto w-[calc(100%-1.75rem)] max-w-[1240px] sm:w-[calc(100%-2.5rem)]';
const defaultFilters: ExplorerFilters = {
  search: '',
  sport: '',
  institution: '',
  year: '',
  status: 'all',
  view: 'list',
  sort: 'newest',
  page: 1,
};
const featuredPriority = { active: 0, upcoming: 0, archived: 1, undated: 2 };
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function goToCatalog() {
  document.getElementById('events')?.scrollIntoView({ block: 'start' });
  document.getElementById('title-events')?.focus({ preventScroll: true });
}

export function PublicHomepage({
  events,
  details,
  staffHref,
  staffLabel,
  loading,
  loadingDetails,
  catalogError,
  detailsError,
  retry,
  readStandings,
}: {
  events: HomeEvent[];
  details: Record<string, HomeDetails>;
  staffHref: string;
  staffLabel: string;
  loading?: boolean;
  loadingDetails?: boolean;
  catalogError?: boolean;
  detailsError?: boolean;
  retry: () => void;
  readStandings?: StandingsReader;
}) {
  const params = useSearchParams();
  const [mode, setMode] = useState<ThemeMode>();
  const [activeSection, setActiveSection] = useState('');
  const [heroSearch, setHeroSearch] = useState('');
  const [now, setNow] = useState(() => new Date());
  useBeforePaint(() => {
    const sync = () => {
      const hash = window.location.hash;
      setActiveSection(mobileNavigation.some(({ href }) => href === hash) ? hash : '#home');
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  useBeforePaint(() => {
    const preference = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => setMode(preference.matches ? 'dark' : 'light');
    sync();
    preference.addEventListener('change', sync);
    const clock = setInterval(() => setNow(new Date()), 60_000);
    return () => {
      preference.removeEventListener('change', sync);
      clearInterval(clock);
    };
  }, []);
  const status = params.get('status');
  const sort = params.get('sort');
  const page = Number(params.get('page'));
  const filters: ExplorerFilters = {
    search: (params.get('search') ?? '').slice(0, 100),
    status: status === 'active' || status === 'upcoming' || status === 'archived' ? status : 'all',
    sport: params.get('sport') ?? '',
    institution: params.get('institution') ?? '',
    year: params.get('year') ?? '',
    view: params.get('view') === 'grid' ? 'grid' : 'list',
    sort: sort === 'earliest' || sort === 'name' ? sort : 'newest',
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };

  function change(changes: Partial<ExplorerFilters>, replace = false) {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries({ page: 1, ...changes })) {
      if (value === defaultFilters[key as keyof ExplorerFilters]) next.delete(key);
      else next.set(key, String(value));
    }
    const href = `${location.pathname}${next.size ? `?${next}` : ''}${location.hash}`;
    if (replace) window.history.replaceState(null, '', href);
    else window.history.pushState(null, '', href);
  }

  const entries = events.map((event) => ({
    event,
    status: eventStatus(event, now),
    details: details[event.slug],
  }));
  const options = new Map<string, HomeSport>();
  for (const sport of entries.flatMap((entry) => entry.details?.sports ?? [])) {
    const current = options.get(sport.slug);
    if (!current || (!current.image && sport.image)) options.set(sport.slug, sport);
  }
  const sports = [...options.values()].sort((a, b) => thaiSort(a.name, b.name));
  const institutions = [...new Set(events.map(({ institution }) => institution))].sort(thaiSort);
  const years = [
    ...new Set(events.flatMap(({ startsAt }) => (startsAt ? [startsAt.slice(0, 4)] : []))),
  ]
    .sort()
    .reverse();
  const dateSort = (a: HomeEvent, b: HomeEvent) =>
    (b.startsAt ?? '').localeCompare(a.startsAt ?? '') || thaiSort(a.title, b.title);
  const featured = [...entries]
    .sort(
      (a, b) =>
        featuredPriority[a.status] - featuredPriority[b.status] || dateSort(a.event, b.event),
    )
    .slice(0, 2);
  const search = filters.search.trim().toLocaleLowerCase('th');
  const matching = entries.filter(
    ({ event, details: detail }) =>
      (!search ||
        [event.title, event.shortTitle, event.institution, event.slug].some((label) =>
          label?.toLocaleLowerCase('th').includes(search),
        )) &&
      (!filters.sport || detail?.sports?.some(({ slug }) => slug === filters.sport)) &&
      (!filters.institution || event.institution === filters.institution) &&
      (!filters.year || event.startsAt?.slice(0, 4) === filters.year),
  );
  const counts: Record<string, number> = { all: matching.length };
  for (const { status } of matching) counts[status] = (counts[status] ?? 0) + 1;
  const filtered = matching
    .filter(({ status }) => filters.status === 'all' || filters.status === status)
    .sort((a, b) =>
      filters.sort === 'name'
        ? thaiSort(a.event.title, b.event.title)
        : filters.sort === 'earliest'
          ? (a.event.startsAt ?? '9999').localeCompare(b.event.startsAt ?? '9999') ||
            thaiSort(a.event.title, b.event.title)
          : dateSort(a.event, b.event),
    );
  const failed = (field: keyof HomeDetails) =>
    !!detailsError ||
    (!loadingDetails && entries.some(({ details }) => details && details[field] === undefined));
  const waiting = Boolean(loading || loadingDetails);
  const lastPage = Math.max(1, Math.ceil(filtered.length / explorerPageSize));
  useEffect(() => {
    if (loading || catalogError || (filters.sport && loadingDetails) || filters.page <= lastPage)
      return;
    const next = new URLSearchParams(location.search);
    if (lastPage === 1) next.delete('page');
    else next.set('page', String(lastPage));
    history.replaceState(
      null,
      '',
      `${location.pathname}${next.size ? `?${next}` : ''}${location.hash}`,
    );
  }, [loading, catalogError, filters.sport, loadingDetails, filters.page, lastPage]);

  return (
    <ThemeScope
      theme={{ preset: 'Athletic', mode }}
      data-homepage-mode={mode ?? 'system'}
      className="min-h-dvh bg-[var(--home-base)] font-[Inter,'Noto_Sans_Thai',system-ui,sans-serif] text-[var(--home-text)]"
    >
      <div id="home" className="pt-2 sm:pt-3">
        <nav
          aria-label="เมนูหลัก"
          className={`${width} sticky top-2 z-30 mb-4 flex min-w-0 items-center justify-between gap-2 rounded-[2.25rem] border border-[var(--home-line)] bg-[var(--home-glass)] px-3 py-2 shadow-[var(--home-shadow)] backdrop-blur-2xl backdrop-saturate-150 sm:top-3 sm:mb-6 sm:gap-4 sm:px-5 sm:py-3`}
        >
          <Link
            href="#home"
            className="inline-flex min-h-11 shrink-0 items-center"
            aria-label="VERSPORT หน้าแรก"
          >
            <BrandLogo size="sm" />
          </Link>
          <div className="ml-auto hidden items-center gap-5 md:flex">
            {navigation.map(({ href, name }) => (
              <Link
                className="inline-flex min-h-11 items-center text-sm font-semibold hover:text-[var(--home-accent)]"
                key={href}
                href={href}
              >
                {name}
              </Link>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              className={`${button} !px-3`}
              aria-label={`สลับโหมดมืด · ${mode === 'dark' ? 'Light' : 'Dark'}`}
              aria-pressed={mode === 'dark'}
              onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}
            >
              <Sun className="hidden size-4 dark:block" aria-hidden="true" />
              <Moon className="size-4 dark:hidden" aria-hidden="true" />
              <span lang="en" className="hidden sm:inline">
                {mode === 'dark' ? 'Light' : 'Dark'}
              </span>
            </button>
            <Link className={`${primary} !px-3`} href={staffHref}>
              <UserRound className="hidden size-4 lg:block" aria-hidden="true" />
              <span className="sm:hidden">เจ้าหน้าที่</span>
              <span className="hidden sm:inline">{staffLabel}</span>
            </Link>
          </div>
        </nav>
        <main
          id="main-content"
          className={`${width} ${glassNavigationClearance} space-y-9 sm:space-y-12 md:pb-7`}
        >
          <header className="relative isolate overflow-hidden rounded-[1.65rem] border border-white/15 bg-[var(--home-ink)] px-5 pb-6 pt-9 text-white sm:rounded-[2.25rem] sm:px-10 sm:pb-8 sm:pt-14 lg:px-12 lg:pt-16">
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_82%_35%,#c6f43280,transparent_54%),repeating-linear-gradient(120deg,transparent_0_80px,#ffffff10_81px_82px)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-1 -top-[16%] -z-10 -rotate-6 select-none text-[clamp(14rem,37vw,36rem)] font-black italic leading-none text-[#c6f43216] sm:right-[4%]"
            >
              V
            </span>
            <p lang="en" className="text-xs font-black tracking-[0.22em] text-[var(--home-lime)]">
              VERSPORT / ATHLETIC LIQUID
            </p>
            <h1
              lang="en"
              className="mb-5 mt-4 text-[clamp(2rem,9.6vw,6rem)] font-black italic leading-[1.02] tracking-[-0.055em] motion-safe:animate-[homepage-enter_var(--motion-entrance)_var(--motion-ease)_both] sm:mt-5 sm:text-[clamp(3rem,7vw,6rem)]"
            >
              EVERY SPORT.
              <br />
              <span className="text-[var(--home-lime)]">EVERY SCALE.</span>
            </h1>
            <p className="mb-5 max-w-prose text-sm leading-relaxed sm:text-base">
              ทุกการแข่งขัน ทุกสถาบัน ในแพลตฟอร์มเดียว
              <br className="hidden sm:block" /> ค้นหางานกีฬา ติดตามตารางแข่ง และผลการแข่งขัน
            </p>
            <Link className={primary} href="#events">
              สำรวจงานกีฬา <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
            <div className="mt-6 max-w-[700px] rounded-[1.2rem] border border-white/30 bg-[#ffffff18] p-1.5 backdrop-blur-xl [--home-accent:var(--home-lime)] sm:mt-8">
              <HomeSearch
                label="ค้นหางานกีฬา"
                value={heroSearch}
                onChange={setHeroSearch}
                onSearch={() => {
                  change({
                    search: heroSearch.trim(),
                    status: 'all',
                    sport: '',
                    institution: '',
                    year: '',
                  });
                  goToCatalog();
                }}
              />
            </div>
          </header>
          <HomeSection
            id="featured"
            title="งานกีฬาที่น่าสนใจ"
            action={<TextAction href="#events">ดูทั้งหมด</TextAction>}
          >
            {catalogError && (
              <HomeMessage error onRetry={retry}>
                ไม่สามารถโหลดรายการงานกีฬา
              </HomeMessage>
            )}
            {featured.length ? (
              <div className="grid gap-4 md:grid-cols-2 md:gap-6">
                {featured.map((entry) => (
                  <FeaturedEvent key={entry.event.slug} entry={entry} />
                ))}
              </div>
            ) : loading ? (
              <HomeMessage>กำลังโหลดรายการงานกีฬา…</HomeMessage>
            ) : (
              !catalogError && <HomeMessage>ยังไม่มีงานกีฬาที่เผยแพร่</HomeMessage>
            )}
          </HomeSection>
          <MatchCenter
            entries={entries}
            loading={waiting}
            failed={failed('matches') || !!catalogError}
            retry={retry}
            readStandings={readStandings}
          />
          <SportTiles
            sports={sports}
            selected={filters.sport}
            loading={waiting}
            failed={failed('sports') || !!catalogError}
            retry={retry}
            onSelect={(sport) => {
              change({
                sport: filters.sport === sport ? '' : sport,
                search: '',
                status: 'all',
                institution: '',
                year: '',
              });
              goToCatalog();
            }}
          />
          <HomeSection
            id="events"
            title="สำรวจงานกีฬา"
            action={
              !loading &&
              !catalogError && (
                <span className="rounded-full border border-[var(--home-line)] bg-[var(--home-panel)] px-4 py-2 text-sm">
                  <strong>{events.length}</strong> งานกีฬา
                </span>
              )
            }
          >
            {failed('sports') && !catalogError && (
              <HomeMessage error onRetry={retry}>
                ตัวกรองกีฬาบางรายการยังไม่พร้อมใช้งาน
              </HomeMessage>
            )}
            {filters.sport && loadingDetails ? (
              <HomeMessage>กำลังโหลดประเภทกีฬา…</HomeMessage>
            ) : loading ? (
              <HomeMessage>กำลังโหลดรายการงานกีฬา…</HomeMessage>
            ) : (
              !catalogError && (
                <Explorer
                  entries={filtered}
                  filters={filters}
                  counts={counts}
                  sports={sports}
                  institutions={institutions}
                  years={years}
                  change={change}
                  total={events.length}
                  reset={() => change({ ...defaultFilters, view: filters.view })}
                />
              )
            )}
          </HomeSection>
          <NewsBento
            entries={entries}
            loading={waiting}
            failed={failed('news') || !!catalogError}
            retry={retry}
          />
          <footer className="grid gap-4 rounded-[1.65rem] border border-white/15 bg-[var(--home-ink)] p-6 text-white sm:p-9">
            <BrandLogo appearance="dark" size="md" />
            <p lang="en" className="text-xl font-extrabold italic sm:text-3xl">
              Every Sport. Every Scale.
            </p>
            <p className="text-sm text-[#a5ada0]">แพลตฟอร์มบริหารจัดการและติดตามการแข่งขันกีฬา</p>
            <nav aria-label="ลิงก์ท้ายหน้า" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {navigation.map(({ href, name }) => (
                <Link
                  key={href}
                  className="inline-flex min-h-11 items-center hover:underline"
                  href={href}
                >
                  {name}
                </Link>
              ))}
            </nav>
          </footer>
        </main>
        <GlassBottomNavigation
          label="เมนูมือถือ"
          items={mobileNavigation}
          activeHref={activeSection}
        />
      </div>
    </ThemeScope>
  );
}
