'use client';

import { useId, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Edit3,
  FilterX,
  RefreshCw,
  Search,
  Send,
  SlidersHorizontal,
  Trophy,
  Zap,
} from 'lucide-react';
import { ShadcnButton } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { EventData } from '../contracts';
import { Button, Dialog, FormField, Input, Select } from '../primitives';
import { useAuthMode } from '../auth/provider';
import { canEnterScore } from '../event-admin/result-model';
import { ScorekeeperConnection, useScorekeeperOnline } from '../scorekeeper-status';
import { eventPath } from '../routes';
import { dateLabel, MatchCard, matchStatusLabels, Notice } from '../ui';
import { initialListState, useScorekeeperListStore } from './ui-store';

const initialFilters = { date: '', sport: '', status: '' };
const dayFormatter = new Intl.DateTimeFormat('sv-SE', {
  dateStyle: 'short',
  timeZone: 'Asia/Bangkok',
});
const timeFormatter = new Intl.DateTimeFormat('th-TH', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Bangkok',
});
const collator = new Intl.Collator('th', { numeric: true });
const readonlyMessages = {
  pending: 'งานนี้รออนุมัติ · เปิดให้อ่านอย่างเดียว',
  suspended: 'งานนี้ถูกระงับ · เปิดให้อ่านอย่างเดียว',
  archived: 'งานนี้เก็บถาวร · เปิดให้อ่านอย่างเดียว',
};
const steps = [
  { title: 'ตรวจสอบคู่แข่งขัน', description: 'ยืนยันวัน เวลา และสนาม', icon: CheckCircle2 },
  { title: 'บันทึกคะแนน', description: 'อัปเดตคะแนนระหว่างแข่งขัน', icon: Edit3 },
  { title: 'ส่งผลการแข่งขัน', description: 'ตรวจทานและส่งให้ผู้ดูแล', icon: Send },
];
const sortLabels = { live: 'กำลังแข่งก่อน', time: 'เวลาแข่งขันก่อน', sport: 'ชนิดกีฬา' };

export function Scorekeeper({
  data,
  refresh,
  refreshing = false,
  scopeKey,
  refreshedAt,
}: {
  data: EventData;
  refresh?: () => void;
  refreshing?: boolean;
  scopeKey?: string;
  refreshedAt?: number;
}) {
  const mode = useAuthMode();
  const online = useScorekeeperOnline();
  const scope = scopeKey ?? `preview:${data.event.slug}`;
  const state = useScorekeeperListStore((store) => store.scopes[scope] ?? initialListState);
  const { filters, search, view } = state;
  const sort = state.sort ?? 'live';
  const update = useScorekeeperListStore((store) => store.update);
  const setFilters = (filters: typeof initialFilters) => update(scope, { filters });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const id = useId();
  const { event, divisions, matches, sports, venues } = data;
  const back = eventPath(event.slug, '/scorekeeper');
  const readonly =
    event.status in readonlyMessages
      ? readonlyMessages[event.status as keyof typeof readonlyMessages]
      : undefined;
  const divisionSports = new Map(divisions.map((division) => [division.id, division.sportId]));
  const sportNames = new Map(sports.map((sport) => [sport.id, sport.name]));
  const teamNames = new Map(data.teams.map((team) => [team.id, team.name]));
  const venueNames = new Map(venues.map((venue) => [venue.id, venue.name]));
  const teamsName = (teamId: string) => teamNames.get(teamId) ?? 'รอคู่แข่งขัน';
  const matchDate = (value: string | null) =>
    value ? dayFormatter.format(new Date(value)) : 'unscheduled';
  const dates = [...new Set(matches.map(({ startsAt }) => matchDate(startsAt)))].sort();
  const writable = (match: EventData['matches'][number]) =>
    event.status === 'active' && canEnterScore(match);
  const counts = {
    all: matches.length,
    ready: matches.filter(writable).length,
    submitted: matches.filter((match) => match.resultStatus === 'submitted').length,
    completed: matches.filter((match) => ['verified', 'official'].includes(match.resultStatus))
      .length,
  };
  const views = [
    { value: 'all', label: 'ทั้งหมด', count: counts.all },
    { value: 'ready', label: 'รอบันทึก / กำลังแข่ง', count: counts.ready },
    { value: 'submitted', label: 'รอตรวจผล', count: counts.submitted },
    { value: 'completed', label: 'ตรวจแล้ว', count: counts.completed },
  ];
  const matchesInView = matches
    .filter(
      (match) =>
        (view !== 'ready' || writable(match)) &&
        (view !== 'submitted' || match.resultStatus === 'submitted') &&
        (view !== 'completed' || ['verified', 'official'].includes(match.resultStatus)) &&
        (!search.trim() ||
          [
            match.id,
            String(match.matchNumber ?? ''),
            match.round,
            teamsName(match.homeId),
            teamsName(match.awayId),
            venueNames.get(match.venueId),
          ].some((value) =>
            value?.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
          )) &&
        (!filters.date || filters.date === matchDate(match.startsAt)) &&
        (!filters.sport || divisionSports.get(match.divisionId) === filters.sport) &&
        (!filters.status || filters.status === match.matchStatus),
    )
    .sort((a, b) => {
      const priority = (status: string) => (status === 'live' ? 0 : status === 'scheduled' ? 1 : 2);
      const chronological =
        (a.startsAt ? Date.parse(a.startsAt) : Infinity) -
        (b.startsAt ? Date.parse(b.startsAt) : Infinity);
      const sportOrder = collator.compare(
        sportNames.get(divisionSports.get(a.divisionId) ?? '') ?? '',
        sportNames.get(divisionSports.get(b.divisionId) ?? '') ?? '',
      );
      return (
        (sort === 'live'
          ? priority(a.matchStatus) - priority(b.matchStatus)
          : sort === 'sport'
            ? sportOrder
            : 0) ||
        chronological ||
        (a.matchNumber ?? 0) - (b.matchNumber ?? 0) ||
        collator.compare(a.id, b.id)
      );
    });
  const filterCount = Object.values(filters).filter(Boolean).length;
  const filtered = !!search.trim() || filterCount > 0 || view !== 'all';
  const recommended = matchesInView.find(writable);
  const reset = () => update(scope, { filters: initialFilters, search: '', view: 'all' });
  const guide = (
    <ol className="grid list-none gap-4 p-0">
      {steps.map(({ title, description, icon: Icon }, index) => (
        <li key={title} className="flex items-start gap-2.5">
          <Icon
            size={17}
            className="mt-0.5 shrink-0 text-[var(--success-text)]"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-semibold">
              {index + 1}. {title}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
          </div>
        </li>
      ))}
    </ol>
  );

  return (
    <>
      <section
        className="grid gap-2 rounded-xl border border-[var(--success-surface)] bg-[var(--success-surface)] p-4 text-[var(--success-text)] sm:px-5"
        aria-label="เริ่มงานบันทึกคะแนน"
      >
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Zap size={21} aria-hidden="true" />
          พร้อมบันทึกข้างสนาม
        </h2>
        <p className="text-sm leading-relaxed">
          1. เลือกแมตช์ที่ได้รับมอบหมาย → 2. บันทึกคะแนนระหว่างแข่ง → 3. ส่งให้ผู้ดูแลตรวจสอบ
        </p>
        <p className="text-xs leading-relaxed">
          เฉพาะกีฬาที่ได้รับมอบหมาย{mode === 'mock' ? ' · ข้อมูลตัวอย่าง' : ''}
          {refreshedAt ? (
            <>
              {' '}
              · อัปเดตล่าสุด{' '}
              <time dateTime={new Date(refreshedAt).toISOString()}>
                {timeFormatter.format(refreshedAt)} น.
              </time>
            </>
          ) : (
            ''
          )}
        </p>
      </section>
      {!online && <ScorekeeperConnection online={online} />}
      {readonly && <Notice kind="warning">{readonly}</Notice>}
      {!sports.length ? (
        <Card className="grid justify-items-center gap-4 p-8 text-center">
          <Trophy className="size-10 text-muted-foreground" aria-hidden="true" />
          <h2 className="text-lg font-semibold">ยังไม่ได้รับมอบหมายชนิดกีฬา</h2>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            ติดต่อผู้ดูแลงานเพื่อมอบหมายกีฬาให้คุณ จากนั้นกดรีเฟรชเพื่อเริ่มบันทึกคะแนน
          </p>
          {refresh && (
            <Button disabled={!online || refreshing} onClick={refresh}>
              <RefreshCw size={16} aria-hidden="true" />
              รีเฟรชตรวจสอบอีกครั้ง
            </Button>
          )}
        </Card>
      ) : (
        <>
          <Card
            className="grid grid-cols-2 overflow-hidden shadow-sm sm:grid-cols-4"
            role="group"
            aria-label="เลือกกลุ่มแมตช์"
          >
            {views.map(({ value, label, count }) => (
              <ShadcnButton
                key={value}
                variant="ghost"
                aria-pressed={view === value}
                onClick={() => update(scope, { view: value })}
                className={`min-h-14 gap-2 whitespace-normal rounded-none border-0 border-b-[3px] px-3 py-3 text-sm focus-visible:z-10 ${view === value ? 'border-b-[var(--success-text)] bg-[var(--success-surface)] text-[var(--success-text)]' : 'border-b-transparent text-muted-foreground'}`}
              >
                {label}
                <Badge
                  variant={view === value ? 'live' : 'neutral'}
                  className={`min-w-6 shrink-0 justify-center px-1.5 ${view === value ? 'bg-[var(--success-text)] text-[var(--success-surface)]' : ''}`}
                >
                  {count}
                </Badge>
              </ShadcnButton>
            ))}
          </Card>
          <div className="grid items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
            <aside className="grid min-w-0 gap-4 lg:sticky lg:top-6 [@media(max-height:600px)]:static">
              <Card className="grid min-w-0 gap-3 overflow-hidden p-4 shadow-sm">
                <h2 className="text-sm font-semibold">กีฬาที่รับผิดชอบ</h2>
                <div className="flex min-w-0 gap-1.5 overflow-x-auto pb-1 lg:grid lg:pb-0">
                  {sports.map((sport) => (
                    <ShadcnButton
                      key={sport.id}
                      variant="ghost"
                      aria-pressed={filters.sport === sport.id}
                      className={`min-h-11 shrink-0 justify-start gap-2 px-2.5 text-left text-sm lg:whitespace-normal ${filters.sport === sport.id ? 'bg-[var(--success-surface)] text-[var(--success-text)]' : ''}`}
                      onClick={() => setFilters({ ...filters, sport: sport.id })}
                    >
                      <Trophy size={16} className="shrink-0" aria-hidden="true" />
                      <span className="min-w-0">{sport.name}</span>
                      <span className="ms-auto shrink-0 ps-2 text-xs font-normal tabular-nums">
                        {
                          matches.filter(
                            (match) => divisionSports.get(match.divisionId) === sport.id,
                          ).length
                        }{' '}
                        แมตช์
                      </span>
                    </ShadcnButton>
                  ))}
                  <ShadcnButton
                    variant="ghost"
                    aria-pressed={!filters.sport}
                    className={`min-h-11 shrink-0 justify-start gap-2 px-2.5 text-sm ${!filters.sport ? 'bg-[var(--success-surface)] text-[var(--success-text)]' : ''}`}
                    onClick={() => setFilters({ ...filters, sport: '' })}
                  >
                    <Trophy size={16} aria-hidden="true" />
                    กีฬาทั้งหมด
                    <span className="ms-auto shrink-0 ps-2 text-xs font-normal tabular-nums">
                      {matches.length} แมตช์
                    </span>
                  </ShadcnButton>
                </div>
              </Card>
              <Card className="hidden gap-4 p-4 shadow-sm lg:grid">
                <h2 className="text-sm font-semibold">ขั้นตอนการบันทึกคะแนน</h2>
                {guide}
                <p className="text-xs leading-relaxed text-muted-foreground">
                  ผลการแข่งขันจะเป็นทางการเมื่อผู้ดูแลตรวจสอบและประกาศผลแล้ว
                </p>
                <div className="grid gap-2 border-t pt-3">
                  <ShadcnButton
                    variant="ghost"
                    className="justify-start px-0 text-xs"
                    onClick={() => setHelpOpen(true)}
                  >
                    <BookOpen size={15} aria-hidden="true" />
                    คู่มือการบันทึกผล
                  </ShadcnButton>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    หากพบข้อมูลไม่ถูกต้อง กรุณาติดต่อผู้ดูแลงาน
                  </p>
                </div>
              </Card>
              <ShadcnButton
                variant="outline"
                className="min-h-11 lg:hidden"
                onClick={() => setHelpOpen(true)}
              >
                <BookOpen size={16} aria-hidden="true" />
                วิธีบันทึกคะแนน
              </ShadcnButton>
            </aside>
            <Card className="grid min-w-0 gap-4 p-4 shadow-sm sm:p-5">
              <div className="grid min-w-0 items-center gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_10rem_11rem_auto]">
                <div className="relative min-w-0 sm:col-span-2 xl:col-span-1">
                  <label className="sr-only" htmlFor={`${id}-search`}>
                    ค้นหาแมตช์ ทีม หรือสนาม
                  </label>
                  <Search
                    size={17}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                  />
                  <Input
                    id={`${id}-search`}
                    type="search"
                    className="min-h-11 pl-9 text-base"
                    value={search}
                    placeholder="ค้นหาแมตช์ ทีม สนาม หรือหมายเลขแมตช์…"
                    onChange={(event) => update(scope, { search: event.target.value })}
                  />
                </div>
                <div className="min-w-0">
                  <label className="sr-only" htmlFor={`${id}-status`}>
                    สถานะแมตช์
                  </label>
                  <Select
                    id={`${id}-status`}
                    className="min-h-11 text-base"
                    value={filters.status}
                    onChange={(event) => setFilters({ ...filters, status: event.target.value })}
                  >
                    <option value="">ทุกสถานะ</option>
                    {Object.entries(matchStatusLabels).map(([status, label]) => (
                      <option key={status} value={status}>
                        {label}
                      </option>
                    ))}
                  </Select>
                </div>
                <div className="min-w-0">
                  <label className="sr-only" htmlFor={`${id}-sort`}>
                    เรียงตาม
                  </label>
                  <Select
                    id={`${id}-sort`}
                    className="min-h-11 text-base"
                    value={sort}
                    onChange={(event) => update(scope, { sort: event.target.value as typeof sort })}
                  >
                    <option value="live">กำลังแข่งก่อน</option>
                    <option value="time">เวลาแข่งขันก่อน</option>
                    <option value="sport">ชนิดกีฬา</option>
                  </Select>
                </div>
                <Button
                  className="min-h-11 sm:col-span-2 xl:col-span-1"
                  aria-expanded={filtersOpen}
                  aria-controls={`${id}-filters`}
                  onClick={() => setFiltersOpen(!filtersOpen)}
                >
                  <SlidersHorizontal size={16} aria-hidden="true" />
                  <span className="xl:sr-only">
                    กรองแมตช์{filterCount ? ` (${filterCount})` : ''}
                  </span>
                </Button>
              </div>
              <div id={`${id}-filters`} hidden={!filtersOpen}>
                <section
                  aria-label="ตัวกรองแมตช์ที่ได้รับมอบหมาย"
                  className="grid gap-3 rounded-xl border bg-muted p-4 md:grid-cols-2"
                >
                  <FormField label="วันที่แข่งขัน (เวลาไทย)">
                    <Select
                      className="text-base"
                      value={filters.date}
                      onChange={(event) => setFilters({ ...filters, date: event.target.value })}
                    >
                      <option value="">ทุกวัน</option>
                      {dates.map((day) => (
                        <option key={day} value={day}>
                          {day === 'unscheduled'
                            ? 'รอยืนยันวัน'
                            : dateLabel(`${day}T00:00:00+07:00`, 'long')}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                  <FormField label="ชนิดกีฬา">
                    <Select
                      className="text-base"
                      value={filters.sport}
                      onChange={(event) => setFilters({ ...filters, sport: event.target.value })}
                    >
                      <option value="">กีฬาที่ได้รับมอบหมายทั้งหมด</option>
                      {sports.map((sport) => (
                        <option key={sport.id} value={sport.id}>
                          {sport.name}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                  <Button className="justify-self-start" onClick={() => setFilters(initialFilters)}>
                    ล้างตัวกรอง
                  </Button>
                </section>
              </div>
              <p role="status" className="text-xs leading-relaxed text-muted-foreground">
                พบ {matchesInView.length} จาก {matches.length} แมตช์ · เรียงตาม{sortLabels[sort]}
              </p>
              {recommended && !filtered && (
                <section
                  className="grid gap-3 rounded-xl border border-primary bg-muted p-4 sm:grid-cols-[minmax(0,1fr)_auto]"
                  aria-label="แมตช์แนะนำ"
                >
                  <div className="grid min-w-0 gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold">เริ่มจากแมตช์นี้</h2>
                      <Badge variant={recommended.matchStatus === 'live' ? 'live' : 'neutral'}>
                        {matchStatusLabels[recommended.matchStatus]}
                      </Badge>
                    </div>
                    <p className="font-semibold">
                      {teamsName(recommended.homeId)} — {teamsName(recommended.awayId)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {recommended.round} · {dateLabel(recommended.startsAt)} ·{' '}
                      {venueNames.get(recommended.venueId) ?? 'รอยืนยันสนาม'}
                    </p>
                  </div>
                  <ShadcnButton asChild variant="default" className="min-h-11 self-center">
                    <Link href={`${back}/matches/${encodeURIComponent(recommended.id)}`}>
                      ไปบันทึกแมตช์นี้
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </ShadcnButton>
                </section>
              )}
              {matchesInView.length ? (
                <section
                  className="grid min-w-0 gap-4 md:grid-cols-2"
                  aria-label="รายการแมตช์ที่ได้รับมอบหมาย"
                >
                  {matchesInView.map((match) => (
                    <MatchCard
                      key={match.id}
                      match={match}
                      data={data}
                      scorekeeper
                      readOnly={!writable(match)}
                      href={`${back}/matches/${encodeURIComponent(match.id)}`}
                    />
                  ))}
                </section>
              ) : (
                <section
                  className="grid min-h-72 justify-items-center content-center gap-4 rounded-xl border border-dashed bg-muted/30 px-4 py-10 text-center sm:px-6 sm:py-12"
                  aria-label="สถานะรายการแมตช์"
                >
                  <div
                    className="relative grid size-24 place-items-center rounded-full bg-[var(--success-surface)] text-[var(--success-text)]"
                    aria-hidden="true"
                  >
                    <ClipboardCheck size={48} strokeWidth={1.5} className="-rotate-12" />
                    <span className="absolute bottom-0 right-0 grid size-9 place-items-center rounded-full border bg-card">
                      <Trophy size={20} />
                    </span>
                  </div>
                  <h2 className="text-lg font-bold sm:text-xl">
                    {matches.length ? 'ไม่พบแมตช์ตามตัวกรอง' : 'ยังไม่มีแมตช์ที่ได้รับมอบหมายในขณะนี้'}
                  </h2>
                  <p className="max-w-lg text-sm leading-relaxed text-muted-foreground">
                    {matches.length
                      ? 'ลองเปลี่ยนคำค้น ชนิดกีฬา หรือสถานะ เพื่อดูแมตช์อื่นที่ได้รับมอบหมาย'
                      : 'เมื่อผู้จัดการแข่งขันมอบหมายแมตช์ให้คุณ รายการจะปรากฏที่นี่เพื่อเริ่มบันทึกคะแนน'}
                  </p>
                  {filtered ? (
                    <Button onClick={reset}>
                      <FilterX size={16} aria-hidden="true" />
                      แสดงแมตช์ทั้งหมด
                    </Button>
                  ) : refresh ? (
                    <Button disabled={!online || refreshing} onClick={refresh}>
                      <RefreshCw
                        size={16}
                        className={refreshing ? 'animate-spin motion-reduce:animate-none' : ''}
                        aria-hidden="true"
                      />
                      {refreshing ? 'กำลังรีเฟรช…' : 'รีเฟรชตรวจสอบอีกครั้ง'}
                    </Button>
                  ) : null}
                </section>
              )}
            </Card>
          </div>
        </>
      )}
      {helpOpen && (
        <Dialog
          title="วิธีบันทึกคะแนน"
          className="max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-lg [overflow-wrap:anywhere] [&>div:first-child]:pr-12"
          onClose={() => setHelpOpen(false)}
        >
          {guide}
          <Notice>
            บันทึกชั่วคราวระหว่างแข่งขันได้ ส่งผลเมื่อจบแมตช์แล้วเท่านั้น และรอผู้ดูแลตรวจสอบก่อนประกาศผลทางการ
          </Notice>
          <Button primary onClick={() => setHelpOpen(false)}>
            เข้าใจแล้ว
          </Button>
        </Dialog>
      )}
    </>
  );
}
