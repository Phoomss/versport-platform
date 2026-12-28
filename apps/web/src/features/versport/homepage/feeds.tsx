import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Shield } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { eventPath } from '../routes';
import { dateLabel, resultStatusLabels, timeLabel } from '../ui';
import { StandingsTable } from '../public-competition/standings-table';
import type { CatalogEntry } from './events';
import {
  newsFallback,
  sportFallback,
  thaiSort,
  type HomeMatch,
  type HomeTeam,
  type StandingsReader,
} from './model';
import { button, HomeMessage, HomePhoto, HomeSection, panel, primary, TextAction } from './ui';

const states = [
  { id: 'live', label: 'กำลังแข่ง' },
  { id: 'scheduled', label: 'โปรแกรมแข่ง' },
  { id: 'finished', label: 'ผลล่าสุด' },
] as const;

function Team({ team }: { team?: HomeTeam }) {
  return (
    <div className="grid min-w-0 justify-items-center gap-1 text-center">
      <span className="relative grid size-11 place-items-center overflow-hidden rounded-xl bg-[var(--home-line)] text-[var(--home-accent)]">
        {team?.logoUrl ? (
          <HomePhoto src={team.logoUrl} contained />
        ) : (
          <Shield className="size-5" aria-hidden="true" />
        )}
      </span>
      <span className="text-xs font-semibold [overflow-wrap:anywhere]">
        {team?.name ?? 'รอยืนยัน'}
      </span>
    </div>
  );
}

function StandingsPreview({
  entry,
  match,
  read,
}: {
  entry: CatalogEntry;
  match: HomeMatch;
  read: StandingsReader;
}) {
  const query = useQuery({
    queryKey: ['versport', 'public', 'home-standings', entry.event.slug, match.divisionId],
    queryFn: ({ signal }) => read(entry.event.slug, match.divisionId, signal),
    retry: false,
    staleTime: 30_000,
  });
  return (
    <section aria-label="ตารางคะแนน" className={`${panel} space-y-3 p-4`}>
      <h3 className="font-bold">
        {match.sport} {match.division} · ตารางคะแนน
      </h3>
      {query.isPending && <HomeMessage>กำลังโหลดตารางคะแนน…</HomeMessage>}
      {query.isError && (
        <HomeMessage error onRetry={() => void query.refetch()}>
          ไม่สามารถโหลดตารางคะแนน
        </HomeMessage>
      )}
      {query.data?.length === 0 && (
        <p className="text-sm text-[var(--home-muted)]">ยังไม่มีข้อมูลตารางคะแนน</p>
      )}
      {query.data?.map(({ label, rows }) => (
        <div key={label} className="min-w-0 overflow-x-auto">
          <StandingsTable caption={label} rows={rows} teamLabel={entry.event.teamLabel} />
        </div>
      ))}
      <TextAction href={eventPath(entry.event.slug, `/bracket/${match.divisionId}`)}>
        ดูรายละเอียดรุ่นการแข่งขัน
      </TextAction>
    </section>
  );
}

export function MatchCenter({
  entries,
  loading,
  failed,
  retry,
  readStandings,
}: {
  entries: CatalogEntry[];
  loading: boolean;
  failed: boolean;
  retry: () => void;
  readStandings?: StandingsReader;
}) {
  const [tab, setTab] = useState<(typeof states)[number]['id']>('live');
  const [standing, setStanding] = useState<string>();
  const matches = entries
    .flatMap((entry) => (entry.details?.matches ?? []).map((match) => ({ entry, match })))
    .filter(({ match }) => match.status === tab)
    .sort((a, b) => {
      const first = a.match.startsAt ?? (tab === 'scheduled' ? '9999' : '');
      const second = b.match.startsAt ?? (tab === 'scheduled' ? '9999' : '');
      return tab === 'scheduled' ? first.localeCompare(second) : second.localeCompare(first);
    });
  const visible = matches.slice(0, 6);
  const active = visible.find(({ match }) => match.id === standing);
  return (
    <HomeSection id="matches" title="ติดตามการแข่งขัน">
      <div className="flex flex-wrap gap-2" role="group" aria-label="ช่วงการแข่งขัน">
        {states.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={tab === id}
            onClick={() => {
              setTab(id);
              setStanding(undefined);
            }}
            className={tab === id ? primary : button}
          >
            {label}
          </button>
        ))}
      </div>
      {failed && (
        <HomeMessage error onRetry={retry}>
          โหลดข้อมูลการแข่งขันบางงานไม่ได้
        </HomeMessage>
      )}
      {visible.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map(({ entry, match }) => (
            <article
              key={`${entry.event.slug}/${match.id}`}
              className={`${panel} grid min-w-0 gap-3 p-4 text-center`}
            >
              <div>
                <p className="text-xs text-[var(--home-muted)] [overflow-wrap:anywhere]">
                  {[entry.event.title, match.sport, match.division].filter(Boolean).join(' · ')}
                </p>
                {tab === 'live' ? (
                  <p className="mt-1 inline-flex items-center gap-2 text-sm font-extrabold text-[var(--home-accent)]">
                    <span
                      className="size-2 rounded-full bg-current motion-safe:animate-pulse"
                      aria-hidden="true"
                    />
                    LIVE
                  </p>
                ) : (
                  <p className="mt-1 text-sm font-bold">
                    {tab === 'finished' ? 'จบการแข่งขัน' : 'รอแข่งขัน'}
                  </p>
                )}
              </div>
              {match.sides.length ? (
                <div className="grid min-h-20 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                  <Team team={match.sides[0]} />
                  <strong className="max-w-28 break-words text-2xl font-black tabular-nums">
                    {match.score ?? '–'}
                  </strong>
                  <Team team={match.sides[1]} />
                </div>
              ) : (
                <p className="grid min-h-20 place-items-center text-sm text-[var(--home-muted)]">
                  หลายผู้เข้าแข่งขัน
                </p>
              )}
              <p className="text-xs text-[var(--home-muted)]">
                {tab === 'scheduled'
                  ? [
                      match.startsAt && dateLabel(match.startsAt),
                      match.startsAt && timeLabel(match.startsAt),
                    ]
                      .filter(Boolean)
                      .join(' · ') || 'รอยืนยันเวลา'
                  : resultStatusLabels[match.result]}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <Link
                  className={button}
                  href={eventPath(entry.event.slug, `/matches/${encodeURIComponent(match.id)}`)}
                >
                  ดูรายละเอียด <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
                {match.standings && readStandings && (
                  <button
                    type="button"
                    className={button}
                    aria-expanded={standing === match.id}
                    onClick={() => setStanding(standing === match.id ? undefined : match.id)}
                  >
                    ตารางคะแนน
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : loading ? (
        <HomeMessage>กำลังโหลดการแข่งขัน…</HomeMessage>
      ) : (
        !failed && <HomeMessage>ยังไม่มีการแข่งขันในช่วงนี้</HomeMessage>
      )}
      {active && readStandings && (
        <StandingsPreview entry={active.entry} match={active.match} read={readStandings} />
      )}
    </HomeSection>
  );
}

export function SportTiles({
  sports,
  selected,
  onSelect,
  loading,
  failed,
  retry,
}: {
  sports: { slug: string; name: string; image?: string }[];
  selected: string;
  onSelect: (slug: string) => void;
  loading: boolean;
  failed: boolean;
  retry: () => void;
}) {
  return (
    <HomeSection id="browse-sports" title="เลือกประเภทกีฬา">
      {failed && (
        <HomeMessage error onRetry={retry}>
          โหลดประเภทกีฬาบางงานไม่ได้
        </HomeMessage>
      )}
      {!sports.length &&
        (loading ? (
          <HomeMessage>กำลังโหลดประเภทกีฬา…</HomeMessage>
        ) : (
          !failed && <HomeMessage>ยังไม่มีประเภทกีฬา</HomeMessage>
        ))}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {sports.map((sport) => (
          <button
            key={sport.slug}
            type="button"
            aria-pressed={selected === sport.slug}
            onClick={() => onSelect(sport.slug)}
            className="group relative isolate flex min-h-[8.75rem] min-w-0 items-end justify-between gap-2 overflow-hidden rounded-[1.35rem] border border-white/20 bg-[#1b2914] p-3 text-left text-white shadow-lg motion-safe:transition-transform motion-safe:hover:-translate-y-1 aria-pressed:ring-2 aria-pressed:ring-[var(--home-lime)] sm:aspect-[1.45] sm:p-4"
          >
            <span className="absolute inset-0 -z-10 grid place-items-center">
              <HomePhoto src={sport.image} fallback={sportFallback(sport.slug)} />
            </span>
            <span className="absolute inset-0 -z-10 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />
            <span className="min-w-0 text-base font-extrabold [overflow-wrap:anywhere] sm:text-xl">
              {sport.name}
            </span>
            <span className="grid size-9 shrink-0 place-items-center rounded-full border border-white/50 bg-black/50 text-[var(--home-lime)] transition-colors group-hover:bg-[var(--home-lime)] group-hover:text-black motion-reduce:transition-none">
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>
    </HomeSection>
  );
}

export function NewsBento({
  entries,
  loading,
  failed,
  retry,
}: {
  entries: CatalogEntry[];
  loading: boolean;
  failed: boolean;
  retry: () => void;
}) {
  const [category, setCategory] = useState('');
  const [expanded, setExpanded] = useState(false);
  const news = entries
    .flatMap(({ event, details }) => (details?.news ?? []).map((item) => ({ event, item })))
    .sort(
      (a, b) =>
        Number(b.item.pinned) - Number(a.item.pinned) ||
        (b.item.publishedAt ?? '').localeCompare(a.item.publishedAt ?? ''),
    );
  const categories = [...new Set(news.map(({ item }) => item.category))].sort(thaiSort);
  const active = categories.includes(category) ? category : '';
  const filtered = news.filter(({ item }) => !active || item.category === active);
  const preview = expanded ? filtered : filtered.slice(0, 3);
  return (
    <HomeSection
      id="news"
      title="ข่าวสารและประกาศ"
      action={
        filtered.length > 3 && (
          <button
            className={button}
            type="button"
            aria-expanded={expanded}
            aria-controls="home-news-list"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? 'แสดงน้อยลง' : 'ดูข่าวเพิ่มเติม'}{' '}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </button>
        )
      }
    >
      <div className="flex flex-wrap gap-2" role="group" aria-label="กรองข่าว">
        {['', ...categories].map((item) => (
          <button
            type="button"
            key={item}
            className={item === active ? primary : button}
            aria-pressed={item === active}
            onClick={() => {
              setCategory(item);
              setExpanded(false);
            }}
          >
            {item || 'ทั้งหมด'}
          </button>
        ))}
      </div>
      {failed && (
        <HomeMessage error onRetry={retry}>
          โหลดข่าวบางงานไม่ได้
        </HomeMessage>
      )}
      {preview.length ? (
        <div id="home-news-list" className="grid gap-3.5 md:grid-cols-[1.5fr_1fr]">
          {preview.map(({ event, item }, index) => (
            <Link
              key={`${event.slug}/${item.slug}`}
              href={eventPath(event.slug, `/news/${encodeURIComponent(item.slug)}`)}
              className={`group relative isolate grid min-w-0 items-end overflow-hidden rounded-[1.5rem] border border-white/20 bg-[#151e10] text-white shadow-lg ${index === 0 ? 'min-h-[20rem] p-5 md:row-span-2 md:p-6' : 'min-h-44 p-4'}`}
            >
              <div className="absolute inset-0 -z-10">
                <HomePhoto src={item.image} fallback={newsFallback(item)} />
              </div>
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black via-black/65 to-black/20" />
              <div className="grid min-w-0 gap-2">
                <p className="text-xs font-semibold text-[var(--home-lime)]">
                  {item.category}
                  {item.publishedAt ? ` · ${dateLabel(item.publishedAt)}` : ''}
                </p>
                <h3
                  className={`font-extrabold leading-tight [overflow-wrap:anywhere] group-hover:underline ${index === 0 ? 'text-2xl' : 'text-lg'}`}
                >
                  {item.title}
                </h3>
                {index === 0 && item.summary && (
                  <p className="line-clamp-2 text-sm">{item.summary}</p>
                )}
                <div className="flex items-end justify-between gap-2 text-xs">
                  <p className="min-w-0 [overflow-wrap:anywhere]">
                    {event.title}
                    {!item.image && ' · ภาพประกอบ'}
                  </p>
                  <ArrowUpRight className="size-5 shrink-0" aria-hidden="true" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : loading ? (
        <HomeMessage>กำลังโหลดข่าว…</HomeMessage>
      ) : (
        !failed && <HomeMessage>ยังไม่มีข่าวที่เผยแพร่ในหมวดนี้</HomeMessage>
      )}
    </HomeSection>
  );
}
