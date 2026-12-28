import type { MatchStatus, ResultStatus, SportEvent, StandingRow } from '../contracts';

export type HomeSport = { slug: string; name: string; image?: string };
export type HomeTeam = { name: string; logoUrl?: string };
export type HomeMatch = {
  id: string;
  divisionId: string;
  sport?: string;
  division?: string;
  standings?: boolean;
  status: MatchStatus;
  result: ResultStatus;
  startsAt: string | null;
  sides: (HomeTeam | undefined)[];
  score: string | null;
};
export type HomeNews = {
  slug: string;
  title: string;
  category: string;
  summary: string;
  image?: string;
  pinned: boolean;
  publishedAt: string | null;
};
export type HomeDetails = {
  sports?: HomeSport[];
  teamCount?: number;
  matches?: HomeMatch[];
  news?: HomeNews[];
};
export type HomeEvent = SportEvent & { timezone?: string };
export type StandingsReader = (
  slug: string,
  divisionId: string,
  signal: AbortSignal,
) => Promise<{ label: string; rows: StandingRow[] }[]>;

export type EventStatus = 'active' | 'upcoming' | 'archived' | 'undated';
export const eventStatuses = {
  active: 'กำลังจัด',
  upcoming: 'เร็ว ๆ นี้',
  archived: 'ย้อนหลัง',
  undated: 'รอยืนยันกำหนดการ',
} satisfies Record<EventStatus, string>;

export function eventStatus(event: HomeEvent, now: Date): EventStatus {
  if (event.status === 'archived') return 'archived';
  const today = new Intl.DateTimeFormat('sv-SE', {
    timeZone: event.timezone ?? 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
  if (event.endsAt && event.endsAt.slice(0, 10) < today) return 'archived';
  if (!event.startsAt) return 'undated';
  return event.startsAt.slice(0, 10) > today ? 'upcoming' : 'active';
}

export const thaiSort = (a: string, b: string) => a.localeCompare(b, 'th');
export const homepageAssets = '/assets/public-homepage';

const sportsPhotos: Record<string, string> = {
  football: 'football',
  futsal: 'futsal',
  volleyball: 'volleyball',
  athletics: 'athletics',
  running: 'athletics',
};
export function sportFallback(slug: string) {
  const key = sportsPhotos[slug];
  return key ? `${homepageAssets}/sports/${key}.webp` : undefined;
}

const seedPhotos: Record<string, string> = {
  'school-sports-2569': 'school-sports',
  'versport-demo': 'university-sports',
  'npru-games': 'university-sports',
};
export function eventFallback(slug: string) {
  const key = seedPhotos[slug];
  return key ? `${homepageAssets}/events/${key}.webp` : undefined;
}

export function newsFallback(item: HomeNews) {
  const key = /ฟุตบอล/.test(item.title)
    ? 'football'
    : /วอลเลย์บอล/.test(item.title)
      ? 'volleyball'
      : /เหรียญ/.test(item.title)
        ? 'medals'
        : undefined;
  return key ? `${homepageAssets}/news/${key}.webp` : `${homepageAssets}/fallbacks/opening.webp`;
}
