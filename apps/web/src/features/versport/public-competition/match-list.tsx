'use client';

import Link from 'next/link';
import { useId, useState } from 'react';
import {
  CalendarDays,
  Medal,
  Network,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trophy,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShadcnInput } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { CompetitionData, CompetitionMatch } from './view-data';
import { eventPath, type ScreenRoute } from '../routes';
import { dateLabel, matchStatusLabels, resultStatusLabels } from '../ui';
import {
  FilterSelect,
  Heading,
  PublicMatchCard,
  useFilters,
  withFilters,
  type Option,
} from './controls';

const dayFormat = new Intl.DateTimeFormat('sv-SE', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Asia/Bangkok',
});

const shortDate = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

function isoDay(date: string | null) {
  return date ? dayFormat.format(new Date(date)) : '';
}

function localLabel(day: string, short = false) {
  const date = `${day}T00:00:00Z`;
  return short ? shortDate.format(new Date(date)) : dateLabel(date, 'long');
}

function firstBracket(data: CompetitionData, division?: string) {
  const selectable = new Set(data.bracket.map((slot) => slot.matchId));
  const match =
    data.matches.find((item) => item.divisionId === division && selectable.has(item.id)) ??
    data.matches.find((item) => selectable.has(item.id));
  return match?.divisionId;
}

export function CompetitionList({ route, data }: { route: ScreenRoute; data: CompetitionData }) {
  const results = route.section === 'results';
  const { params, setFilters, clear } = useFilters();
  const panelId = useId();
  const [moreOpen, setMoreOpen] = useState(false);
  const [keyword, setKeyword] = useState('');

  const day = params.get('date') ?? '';
  const sport = params.get('sport') ?? '';
  const team = params.get('team') ?? '';
  const venue = params.get('venue') ?? '';
  const status = params.get('status') ?? '';
  const division = params.get('division') ?? '';

  const activeFilterCount =
    [day, sport, team, venue, status, division].filter(Boolean).length +
    (keyword.trim() ? 1 : 0);
  const sports = data.sports.map((item): Option => [item.id, item.name]);
  const divisions = data.divisions
    .filter((item) => !sport || item.sportId === sport)
    .map((item): Option => [
      item.id,
      `${data.sports.find((s) => s.id === item.sportId)?.name ?? ''} · ${item.name}`,
    ]);

  const baseline = results
    ? data.matches.filter(
        (match) => match.scoreDisplay !== null || match.matchStatus === 'finished',
      )
    : data.matches;

  const dates = [
    ...new Set(baseline.map((match) => isoDay(match.startsAt)).filter(Boolean)),
  ].sort();

  const sportByDivision = new Map(data.divisions.map((item) => [item.id, item.sportId]));
  const sportNameById = new Map(data.sports.map((item) => [item.id, item.name]));
  const teamNameById = new Map(data.teams.map((item) => [item.id, item.name]));
  const venueNameById = new Map(data.venues.map((item) => [item.id, item.name]));
  const normalizedKeyword = keyword.trim().toLowerCase();

  const matched = baseline
    .filter((match) => {
      if (day && isoDay(match.startsAt) !== day) return false;
      if (sport && sportByDivision.get(match.divisionId) !== sport) return false;
      if (team && ![match.homeId, match.awayId].includes(team)) return false;
      if (venue && match.venueId !== venue) return false;
      if (division && match.divisionId !== division) return false;
      if (status && (results ? match.resultStatus : match.matchStatus) !== status) return false;
      if (normalizedKeyword) {
        const haystack = [
          teamNameById.get(match.homeId) ?? data.opponentNames?.[match.homeId] ?? '',
          teamNameById.get(match.awayId) ?? data.opponentNames?.[match.awayId] ?? '',
          sportNameById.get(sportByDivision.get(match.divisionId) ?? '') ?? '',
          venueNameById.get(match.venueId) ?? '',
          match.round,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedKeyword)) return false;
      }
      return true;
    })
    .sort(
      (a, b) =>
        (results
          ? Number(b.matchStatus === 'finished') - Number(a.matchStatus === 'finished')
          : Number(b.matchStatus === 'live') - Number(a.matchStatus === 'live')) ||
        (a.startsAt ?? '\uffff').localeCompare(b.startsAt ?? '\uffff'),
    );

  const path = (tail: string) => eventPath(data.event.slug, tail);
  const bracket = firstBracket(data, division);
  const statuses = results ? resultStatusLabels : matchStatusLabels;

  const quickStatusOptions = results
    ? [
        { value: '', label: 'ทั้งหมด' },
        { value: 'official', label: 'ผลทางการ' },
        { value: 'live_provisional', label: 'ระหว่างแข่ง' },
        { value: 'submitted', label: 'ส่งผลแล้ว' },
      ]
    : [
        { value: '', label: 'ทั้งหมด' },
        { value: 'live', label: 'กำลังแข่งขัน' },
        { value: 'scheduled', label: 'รอแข่งขัน' },
        { value: 'finished', label: 'จบการแข่งขัน' },
      ];

  function matchHref(match: CompetitionMatch) {
    const url = new URL(
      withFilters(path(`/matches/${match.id}`), params),
      'https://versport.invalid',
    );
    if (results) url.searchParams.set('from', 'results');
    return url.pathname + url.search;
  }

  return (
    <div className="space-y-5">
      <Heading
        title={route.title}
        badge={
          <Badge className="rounded-full bg-accent px-3 py-0.5 text-xs font-semibold text-accent-foreground">
            {matched.length} คู่
          </Badge>
        }
      >
        {results
          ? 'ติดตามผลคะแนนและสถานะการตรวจรับรองอย่างเป็นทางการ'
          : day
            ? `กำหนดการแข่งขันวันที่ ${localLabel(day)}`
            : 'เลือกดูตามวัน กีฬา หรือสถานะการแข่งขันได้ทันที'}
      </Heading>

      {/* Date Pills Strip */}
      {dates.length > 0 && (
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1"
          role="group"
          aria-label="เลือกวันที่แข่งขัน"
        >
          <ShadcnButton
            type="button"
            variant="outline"
            size="sm"
            aria-pressed={!day}
            onClick={() => setFilters({ date: '' })}
            className={cn(
              'shrink-0 rounded-full px-4 text-xs font-semibold shadow-none sm:text-sm',
              !day
                ? 'border-primary bg-primary text-primary-foreground hover:brightness-95'
                : 'border-border bg-card text-foreground hover:bg-accent',
            )}
          >
            ทุกวัน
          </ShadcnButton>
          {dates.map((date) => {
            const selected = day === date;
            return (
              <ShadcnButton
                key={date}
                type="button"
                variant="outline"
                size="sm"
                aria-pressed={selected}
                aria-label={`${localLabel(date, true)} · ${localLabel(date)}`}
                onClick={() => setFilters({ date: selected ? '' : date })}
                className={cn(
                  'shrink-0 rounded-full px-4 text-xs font-semibold shadow-none sm:text-sm',
                  selected
                    ? 'border-primary bg-primary text-primary-foreground hover:brightness-95'
                    : 'border-border bg-card text-foreground hover:bg-accent',
                )}
              >
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{localLabel(date, true)}</span>
              </ShadcnButton>
            );
          })}
        </div>
      )}

      {/* Quick Filter Bar */}
      <Card className="border-border bg-card p-3.5 sm:p-4">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[200px] flex-[1.3]">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <ShadcnInput
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={`ค้นหาชื่อ${data.event.teamLabel} กีฬา หรือสนาม`}
                aria-label="ค้นหาการแข่งขัน"
                className="min-h-[44px] rounded-xl border-border bg-popover pl-10 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus-visible:border-accent-foreground focus-visible:ring-primary/40"
              />
              {keyword.length > 0 && (
                <button
                  type="button"
                  onClick={() => setKeyword('')}
                  aria-label="ล้างคำค้นหา"
                  className="absolute right-0.5 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="min-w-[150px] flex-1">
              <FilterSelect
                aria-label="กีฬา"
                all="กีฬา: ทั้งหมด"
                options={sports}
                value={sport}
                onChange={(e) => setFilters({ sport: e.target.value, division: '' })}
              />
            </div>

            <ShadcnButton
              type="button"
              variant="outline"
              aria-expanded={moreOpen}
              aria-controls={panelId}
              onClick={() => setMoreOpen((prev) => !prev)}
              className={cn(
                'rounded-xl border-border bg-popover px-4 text-sm font-semibold text-foreground shadow-none hover:bg-accent',
                moreOpen && 'border-primary bg-accent text-accent-foreground',
              )}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>ตัวกรองเพิ่มเติม</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[0.7rem] font-bold text-primary-foreground">
                  {activeFilterCount}
                </span>
              )}
            </ShadcnButton>

            {activeFilterCount > 0 && (
              <ShadcnButton
                type="button"
                variant="ghost"
                onClick={() => {
                  setKeyword('');
                  clear();
                }}
                className="rounded-xl px-3 text-xs font-semibold text-muted-foreground hover:bg-accent hover:text-foreground sm:text-sm"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ล้างตัวกรอง</span>
              </ShadcnButton>
            )}
          </div>

          {/* Quick Status Pills */}
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="กรองตามสถานะ"
          >
            {quickStatusOptions.map((option) => {
              const active = status === option.value;
              return (
                <ShadcnButton
                  key={option.value || 'all'}
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-pressed={active}
                  onClick={() => setFilters({ status: option.value })}
                  className={cn(
                    'rounded-full px-4 text-xs font-semibold shadow-none',
                    active
                      ? 'border-primary bg-primary text-primary-foreground hover:brightness-95'
                      : 'border-border bg-background/70 text-foreground hover:bg-accent',
                  )}
                >
                  {option.label}
                </ShadcnButton>
              );
            })}
          </div>

          {/* Collapsible Advanced Filters */}
          {moreOpen && (
            <div
              id={panelId}
              className="grid grid-cols-1 gap-3 border-t border-border pt-3.5 sm:grid-cols-2 lg:grid-cols-4"
            >
              <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
                <span>รุ่นการแข่งขัน</span>
                <FilterSelect
                  aria-label="รุ่นการแข่งขัน"
                  all="ทุกรุ่น"
                  options={divisions}
                  value={division}
                  onChange={(e) => setFilters({ division: e.target.value })}
                />
              </label>

              <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
                <span>{data.event.teamLabel}</span>
                <FilterSelect
                  aria-label={data.event.teamLabel}
                  all="ทั้งหมด"
                  options={data.teams.map((item) => [item.id, item.name])}
                  value={team}
                  onChange={(e) => setFilters({ team: e.target.value })}
                />
              </label>

              <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
                <span>สนามแข่งขัน</span>
                <FilterSelect
                  aria-label="สนาม"
                  all="ทุกสนาม"
                  options={data.venues.map((item) => [item.id, item.name])}
                  value={venue}
                  onChange={(e) => setFilters({ venue: e.target.value })}
                />
              </label>

              <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
                <span>{results ? 'สถานะการรับรอง' : 'วันที่แข่งขัน'}</span>
                {results ? (
                  <FilterSelect
                    aria-label="สถานะ"
                    all="ทุกสถานะ"
                    options={Object.entries(statuses)}
                    value={status}
                    onChange={(e) => setFilters({ status: e.target.value })}
                  />
                ) : (
                  <ShadcnInput
                    type="date"
                    aria-label="วันที่"
                    value={day}
                    onChange={(e) => setFilters({ date: e.target.value })}
                    className="min-h-[44px] rounded-xl border-border bg-popover text-sm text-foreground"
                  />
                )}
              </label>
            </div>
          )}
        </div>
      </Card>

      {/* Match Cards Grid */}
      {matched.length > 0 ? (
        <div
          className="grid grid-cols-1 gap-4 md:grid-cols-2"
          aria-label={results ? 'รายการผลการแข่งขัน' : 'รายการแข่งขัน'}
        >
          {matched.map((match) => (
            <PublicMatchCard
              key={match.id}
              match={match}
              data={data}
              href={matchHref(match)}
              showDate={!day}
            />
          ))}
        </div>
      ) : (
        <Card className="flex flex-col items-center gap-3 border-dashed border-border bg-card/80 px-6 py-12 text-center shadow-none">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
            <Trophy className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="text-base font-bold text-foreground">
              {baseline.length
                ? 'ไม่พบการแข่งขันที่ตรงกับตัวกรอง'
                : results
                  ? 'ยังไม่มีผลการแข่งขัน'
                  : 'ยังไม่มีรายการแข่งขัน'}
            </p>
            {baseline.length > 0 && (
              <p className="text-sm text-muted-foreground">
                ลองเปลี่ยนเงื่อนไขหรือล้างตัวกรองเพื่อดูทั้งหมด
              </p>
            )}
          </div>
          {activeFilterCount > 0 && (
            <ShadcnButton
              type="button"
              variant="outline"
              onClick={() => {
                setKeyword('');
                clear();
              }}
              className="mt-1 rounded-full border-border bg-popover px-5 text-sm font-semibold text-foreground hover:bg-accent"
            >
              ล้างตัวกรอง
            </ShadcnButton>
          )}
        </Card>
      )}

      {/* Results Quick Shortcuts */}
      {results && (
        <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
          {(bracket || data.published) && (
            <ShadcnButton
              asChild
              variant="outline"
              className="rounded-2xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
            >
              <Link href={path(bracket ? `/bracket/${bracket}` : '/bracket')}>
                <Network className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                <span>ดูสายการแข่งขัน</span>
              </Link>
            </ShadcnButton>
          )}
          <ShadcnButton
            asChild
            variant="outline"
            className="rounded-2xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
          >
            <Link href={path('/medals')}>
              <Medal className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
              <span>ดูตารางเหรียญรางวัล</span>
            </Link>
          </ShadcnButton>
        </div>
      )}
    </div>
  );
}
