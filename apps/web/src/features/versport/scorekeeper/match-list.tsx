'use client';

import { useId, useState } from 'react';
import { initialListState, useScorekeeperListStore } from './ui-store';
import { ArrowRight, RefreshCw, Search, SlidersHorizontal, Trophy } from 'lucide-react';
import Link from 'next/link';
import { ShadcnButton } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { EventData } from '../contracts';
import { Button, FormField, Input, Select } from '../primitives';
import { useAuthMode } from '../auth/provider';
import { canEnterScore } from '../event-admin/result-model';
import { ScorekeeperConnection, useScorekeeperOnline } from '../scorekeeper-status';
import { eventPath } from '../routes';
import { dateLabel, Empty, MatchCard, matchStatusLabels, Notice } from '../ui';

const initialFilters = { date: '', sport: '', status: '' };
const dayFormatter = new Intl.DateTimeFormat('sv-SE', {
  dateStyle: 'short',
  timeZone: 'Asia/Bangkok',
});
const readonlyMessages = {
  pending: 'งานนี้รออนุมัติ · เปิดให้อ่านอย่างเดียว',
  suspended: 'งานนี้ถูกระงับ · เปิดให้อ่านอย่างเดียว',
  archived: 'งานนี้เก็บถาวร · เปิดให้อ่านอย่างเดียว',
};

export function Scorekeeper({
  data,
  refresh,
  refreshing = false,
  scopeKey,
}: {
  data: EventData;
  refresh?: () => void;
  refreshing?: boolean;
  scopeKey?: string;
}) {
  const mode = useAuthMode();
  const online = useScorekeeperOnline();
  const scope = scopeKey ?? `preview:${data.event.slug}`;
  const { filters, search, view } = useScorekeeperListStore(
    (state) => state.scopes[scope] ?? initialListState,
  );
  const update = useScorekeeperListStore((state) => state.update);
  const setFilters = (filters: typeof initialFilters) => update(scope, { filters });
  const setSearch = (search: string) => update(scope, { search });
  const setView = (view: string) => update(scope, { view });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersId = useId();
  const { event, divisions, matches, sports, venues } = data;
  const back = eventPath(event.slug, '/scorekeeper');
  const readonly =
    event.status in readonlyMessages
      ? readonlyMessages[event.status as keyof typeof readonlyMessages]
      : undefined;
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
    { value: 'ready', label: 'รอบันทึก', count: counts.ready },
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
            venues.find(({ id }) => id === match.venueId)?.name,
          ].some((value) =>
            value?.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
          )) &&
        (!filters.date || filters.date === matchDate(match.startsAt)) &&
        (!filters.sport ||
          divisions.some(
            ({ id, sportId }) => id === match.divisionId && sportId === filters.sport,
          )) &&
        (!filters.status || filters.status === match.matchStatus),
    )
    .sort((a, b) => {
      const priority = (status: string) => (status === 'live' ? 0 : status === 'scheduled' ? 1 : 2);
      return (
        priority(a.matchStatus) - priority(b.matchStatus) ||
        (a.startsAt ? Date.parse(a.startsAt) : Infinity) -
          (b.startsAt ? Date.parse(b.startsAt) : Infinity) ||
        (a.matchNumber ?? 0) - (b.matchNumber ?? 0)
      );
    });
  function teamsName(id: string) {
    return data.teams.find((team) => team.id === id)?.name;
  }
  const filterCount = Object.values(filters).filter(Boolean).length;
  const recommended = matchesInView.find(writable);
  return (
    <>
      <Card className="overflow-hidden border-s-4 border-s-primary">
        <CardContent className="grid gap-2 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="mb-2 text-xl font-bold sm:text-2xl">พร้อมบันทึกข้างสนาม</h2>
              <p className="text-sm text-muted-foreground">เลือกแมตช์ → บันทึกคะแนน → ส่งให้ผู้ดูแลตรวจ</p>
            </div>
            {refresh && (
              <Button
                aria-label={`${refreshing ? 'กำลังโหลด' : 'รีเฟรช'}รายการแมตช์`}
                disabled={refreshing || !online}
                onClick={refresh}
              >
                <RefreshCw size={18} aria-hidden="true" />
                {refreshing ? 'กำลังโหลด…' : 'รีเฟรช'}
              </Button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p className="text-sm text-muted-foreground">
              เฉพาะกีฬาที่ได้รับมอบหมาย{mode === 'mock' ? ' · ข้อมูลตัวอย่าง' : ''}
            </p>
            <ScorekeeperConnection online={online} />
          </div>
        </CardContent>
      </Card>
      {readonly && <Notice kind="warning">{readonly}</Notice>}
      {!sports.length ? (
        <Card className="grid justify-items-center gap-3 p-8 text-center">
          <Trophy className="size-10 text-muted-foreground" aria-hidden="true" />
          <Empty>ยังไม่ได้รับมอบหมายชนิดกีฬา</Empty>
          <p className="max-w-md text-sm text-muted-foreground">
            ติดต่อผู้ดูแลงานเพื่อมอบหมายกีฬาให้คุณ จากนั้นกดรีเฟรชเพื่อเริ่มบันทึกคะแนน
          </p>
        </Card>
      ) : (
        <>
          <div
            className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3"
            role="group"
            aria-label="เลือกกลุ่มแมตช์"
          >
            {views.map(({ value, label, count }) => (
              <Button
                className="min-h-16 justify-between gap-2 whitespace-normal rounded-2xl p-3 text-left sm:p-4"
                key={value}
                primary={view === value}
                aria-pressed={view === value}
                onClick={() => setView(value)}
              >
                {label}
                <span className="text-2xl font-bold tabular-nums sm:text-3xl">{count}</span>
              </Button>
            ))}
          </div>
          <div className="grid items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-6">
            <aside className="grid min-w-0 gap-4 lg:sticky lg:top-6 [@media(max-height:600px)]:static">
              <Card className="grid min-w-0 gap-3 overflow-hidden p-4">
                <h2 className="text-sm font-semibold">กีฬาที่รับผิดชอบ</h2>
                <div className="flex min-w-0 gap-2 overflow-x-auto lg:grid">
                  <ShadcnButton
                    variant={filters.sport ? 'ghost' : 'secondary'}
                    aria-pressed={!filters.sport}
                    className="shrink-0 justify-start"
                    onClick={() => setFilters({ ...filters, sport: '' })}
                  >
                    กีฬาทั้งหมด
                  </ShadcnButton>
                  {sports.map((sport) => (
                    <ShadcnButton
                      key={sport.id}
                      variant={filters.sport === sport.id ? 'secondary' : 'ghost'}
                      aria-pressed={filters.sport === sport.id}
                      className="shrink-0 justify-start text-left lg:whitespace-normal"
                      onClick={() => setFilters({ ...filters, sport: sport.id })}
                    >
                      <Trophy size={16} aria-hidden="true" />
                      {sport.name}
                    </ShadcnButton>
                  ))}
                </div>
              </Card>
              <Card className="hidden gap-3 p-4 lg:grid">
                <h2 className="text-sm font-semibold">บันทึกผลใน 3 ขั้นตอน</h2>
                <ol className="grid list-decimal gap-3 ps-4 text-sm text-muted-foreground">
                  <li>เลือกแมตช์และตรวจสอบคู่แข่งขัน</li>
                  <li>เพิ่มคะแนนระหว่างแข่ง แล้วบันทึกชั่วคราว</li>
                  <li>จบแมตช์ ตรวจทานและส่งให้ผู้ดูแล</li>
                </ol>
                <p className="border-t pt-3 text-xs text-muted-foreground">
                  ผลจะเป็นทางการเมื่อผู้ดูแลงานตรวจสอบและประกาศผลแล้ว
                </p>
              </Card>
            </aside>
            <div className="grid min-w-0 gap-4">
              {recommended && !search && !filterCount && view === 'all' && (
                <Card className="grid gap-3 border-primary p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-semibold">เริ่มจากแมตช์นี้</h2>
                    <Badge variant={recommended.matchStatus === 'live' ? 'live' : 'neutral'}>
                      {matchStatusLabels[recommended.matchStatus]}
                    </Badge>
                  </div>
                  <p className="font-semibold">
                    {teamsName(recommended.homeId)} — {teamsName(recommended.awayId)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {recommended.round} · {dateLabel(recommended.startsAt)} ·{' '}
                    {venues.find(({ id }) => id === recommended.venueId)?.name ?? 'รอยืนยันสนาม'}
                  </p>
                  <ShadcnButton
                    asChild
                    variant="default"
                    className="min-h-12 sm:justify-self-start"
                  >
                    <Link href={`${back}/matches/${encodeURIComponent(recommended.id)}`}>
                      ไปบันทึกแมตช์นี้
                      <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                  </ShadcnButton>
                </Card>
              )}
              <FormField
                label="ค้นหาแมตช์ ทีม หรือสนาม"
                labelIcon={<Search size={16} aria-hidden="true" />}
              >
                <Input
                  className="text-base"
                  type="search"
                  value={search}
                  placeholder="พิมพ์ชื่อทีม สนาม หรือหมายเลขแมตช์"
                  onChange={(event) => setSearch(event.target.value)}
                />
              </FormField>
              <Button
                aria-expanded={filtersOpen}
                aria-controls={filtersId}
                onClick={() => setFiltersOpen(!filtersOpen)}
              >
                <SlidersHorizontal size={18} aria-hidden="true" /> กรองแมตช์
                {filterCount ? ` (${filterCount})` : ''}
              </Button>
              <div id={filtersId} hidden={!filtersOpen}>
                <section
                  className="grid gap-3 rounded-2xl border bg-card p-4 text-card-foreground sm:p-5"
                  aria-label="ตัวกรองแมตช์ที่ได้รับมอบหมาย"
                >
                  <FormField label="วันที่แข่งขัน (เวลาไทย)">
                    <Select
                      className="text-base"
                      value={filters.date}
                      onChange={(e) => setFilters({ ...filters, date: e.target.value })}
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
                      onChange={(e) => setFilters({ ...filters, sport: e.target.value })}
                    >
                      <option value="">กีฬาที่ได้รับมอบหมายทั้งหมด</option>
                      {sports.map(({ id, name }) => (
                        <option key={id} value={id}>
                          {name}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                  <FormField label="สถานะแมตช์">
                    <Select
                      className="text-base"
                      value={filters.status}
                      onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    >
                      <option value="">ทุกสถานะ</option>
                      {Object.entries(matchStatusLabels).map(([status, label]) => (
                        <option key={status} value={status}>
                          {label}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                  <Button onClick={() => setFilters(initialFilters)}>ล้างตัวกรอง</Button>
                </section>
              </div>
              <p className="text-sm text-muted-foreground" role="status">
                พบ {matchesInView.length} จาก {matches.length} แมตช์ · เรียงแมตช์ที่กำลังแข่งก่อน
              </p>
              {matchesInView.length ? (
                <section className="grid gap-4 md:grid-cols-2" aria-label="รายการแมตช์ที่ได้รับมอบหมาย">
                  {matchesInView.map((match) => (
                    <MatchCard
                      key={match.id}
                      {...{ match, data }}
                      scorekeeper
                      readOnly={!writable(match)}
                      href={`${back}/matches/${encodeURIComponent(match.id)}`}
                    />
                  ))}
                </section>
              ) : (
                <div className="grid gap-3">
                  <Empty>{matches.length ? 'ไม่พบแมตช์ตามตัวกรอง' : 'ยังไม่มีแมตช์ที่ได้รับมอบหมาย'}</Empty>
                  {matches.length > 0 && (
                    <Button
                      onClick={() => {
                        setFilters(initialFilters);
                        setSearch('');
                        setView('all');
                      }}
                    >
                      แสดงแมตช์ทั้งหมด
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
