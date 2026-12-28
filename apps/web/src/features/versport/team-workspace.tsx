'use client';

import {
  ArrowLeft, ArrowRight, CalendarDays, ChevronRight, ExternalLink,
  Flag, House, LayoutDashboard, LockKeyhole, Medal, Menu, Moon, Palette, PanelsTopLeft, Sun, Trophy, UserRound,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LogoutActions } from './auth/account';
import type { TeamWorkspaceData, ThemeMode } from './contracts';
import { Button, FormField, Select } from './primitives';
import { MedalTable } from './public-competition/medals';
import { eventPath } from './routes';
import { TeamCrest } from './team-crest';
import { matchTeamIdentity, TeamMatchCard, teamMatchLabel } from './team-match';
import styles from './team-workspace.module.css';
import { opaqueHex } from './theme';
import { ThemeScope } from './theme-scope';
import {
  Action, Brand, Empty, EventIdentity, Hero, MatchCard, Notice, matchStatusLabels,
} from './ui';

type View = 'home' | 'matches' | 'match' | 'more' | 'sports' | 'placements' | 'operations' | 'preview';
const titles: Record<View, string> = {
  home: 'พื้นที่ผู้จัดการทีม',
  matches: 'การแข่งขันของทีม',
  match: 'รายละเอียดแมตช์ของทีม',
  more: 'เพิ่มเติม',
  sports: 'ข้อมูลกีฬาของทีม',
  placements: 'อันดับและเหรียญของทีม',
  operations: 'จัดการทีม',
  preview: 'ตัวอย่างธีมงาน',
};
const lifecycle = {
  pending: 'งานนี้รออนุมัติ',
  suspended: 'งานนี้ถูกระงับ',
  archived: 'งานนี้เก็บถาวร',
};
const medals = [
  { type: 'gold', label: 'ทอง', className: 'bg-[var(--tm-gold-bg)] text-[var(--tm-gold-ink)]' },
  { type: 'silver', label: 'เงิน', className: 'bg-[var(--tm-silver-bg)] text-[var(--tm-silver-ink)]' },
  { type: 'bronze', label: 'ทองแดง', className: 'bg-[var(--tm-bronze-bg)] text-[var(--tm-bronze-ink)]' },
] as const;
const navItems = [
  { view: 'home', icon: LayoutDashboard, label: 'ภาพรวมทีม', suffix: '' },
  { view: 'matches', icon: CalendarDays, label: 'ตารางและผล', suffix: '' },
  { view: 'preview', icon: Palette, label: 'ดูตัวอย่างธีม', suffix: ' (อ่านอย่างเดียว)' },
] as const;
const mobileNavItems = [
  { key: 'home', icon: House, label: 'ภาพรวมทีม' },
  { key: 'matches', icon: CalendarDays, label: 'แมตช์' },
  { key: 'results', icon: Trophy, label: 'ผลแข่ง' },
  { key: 'more', icon: Menu, label: 'เพิ่มเติม' },
] as const;
const filters = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'upcoming', label: 'ตารางแข่ง' },
  { value: 'results', label: 'ผลการแข่งขัน' },
] as const;
type MatchFilter = (typeof filters)[number]['value'];
const railAction = 'justify-start border-transparent bg-transparent text-[var(--tm-field-muted)] hover:bg-[var(--tm-field)] hover:text-[var(--tm-field-text)]';
const moreAction = 'w-full justify-start text-left [&_svg:last-child]:ml-auto';

export function TeamWorkspace({
  data,
  standings = [],
  competitionState,
  operations,
}: {
  data: TeamWorkspaceData;
  standings?: {
    entryId: string;
    divisionId: string;
    groupName: string | null;
    rank: number;
    points: number;
    needsManualTieBreak: boolean;
  }[];
  competitionState?: ReactNode;
  operations?: ReactNode;
}) {
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  const previousView = useRef<View>('home');
  const [view, setView] = useState<View>('home');
  const [matchId, setMatchId] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [previewOrigin, setPreviewOrigin] = useState<'home' | 'more'>('home');
  const [systemMode, setSystemMode] = useState<ThemeMode>('light');
  const [preferredMode, setPreferredMode] = useState<ThemeMode | null>(null);
  const mode = preferredMode ?? systemMode;
  const { event, matches, divisions, sports, placements } = data;
  const eventAccent = event.theme.publishedColors?.accent_color ?? event.theme.brand;
  const team = data.teams[0];
  const match = matches.find(({ id }) => id === matchId);
  const restricted =
    event.status in lifecycle ? lifecycle[event.status as keyof typeof lifecycle] : undefined;
  const isPublic = event.visibility === 'public' && ['active', 'archived'].includes(event.status);
  const publicPath = eventPath(event.slug);
  const entryIds = new Set(data.entries.map(({ divisionId }) => divisionId));
  const upcoming = matches
    .filter(({ matchStatus }) => ['scheduled', 'live', 'postponed'].includes(matchStatus))
    .sort((a, b) => (a.startsAt ?? '\uffff').localeCompare(b.startsAt ?? '\uffff'));
  const results = matches
    .filter(({ matchStatus }) => matchStatus === 'finished' || matchStatus === 'cancelled')
    .sort((a, b) => (b.startsAt ?? '').localeCompare(a.startsAt ?? ''));
  const recent = results.filter(({ matchStatus }) => matchStatus === 'finished').slice(0, 2);
  const featured = upcoming.find(({ matchStatus }) => matchStatus === 'live') ?? upcoming[0];
  const sample = upcoming[0] ?? results[0];
  const medalRow = data.medals.find(({ teamId }) => teamId === team?.id);
  const activeView = view === 'match' ? 'matches' : view;
  const activeMobileTab = activeView === 'matches' ? (filter === 'results' ? 'results' : 'matches')
    : activeView === 'home' ? 'home' : 'more';
  const canSelectTeam = Boolean(team && data.teamOptions.length > 1);
  const eventAccentStyle = eventAccent && opaqueHex.test(eventAccent)
    ? ({ '--tm-ambient': eventAccent } as CSSProperties)
    : undefined;

  function openMatch(id: string) {
    setMatchId(id);
    setView('match');
  }

  function openCenter(nextFilter: MatchFilter = 'all') {
    setFilter(nextFilter);
    setView('matches');
  }

  function openPreview(origin: 'home' | 'more') {
    setPreviewOrigin(origin);
    setView('preview');
  }

  function toggleMode() {
    setPreferredMode(mode === 'dark' ? 'light' : 'dark');
  }

  const label = (divisionId: string) => {
    const division = divisions.find(({ id }) => id === divisionId);
    const sport = sports.find(({ id }) => id === division?.sportId);
    return [sport?.name, division?.name].filter(Boolean).join(' · ');
  };

  useEffect(() => {
    const preference = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => setSystemMode(preference.matches ? 'dark' : 'light');
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (view === previousView.current) return;
    previousView.current = view;
    heading.current?.focus();
  }, [view]);

  const matchGroups = [
    { value: 'upcoming', title: 'ตารางแข่งขันของทีม', rows: upcoming },
    { value: 'results', title: 'ผลการแข่งขันของทีม', rows: results },
  ];

  const teamSelection = canSelectTeam && team ? (
    <div className="flex min-w-0 flex-1 items-end gap-2">
      <div className="flex min-h-11 items-center">
        <TeamCrest name={team.name} logoUrl={team.logoUrl} size="sm" />
      </div>
      <div className="min-w-0 flex-1">
        <FormField label="ทีมที่ได้รับมอบหมาย">
          <Select
            className={styles.raisedControl}
            value={team.id}
            onChange={(event) => router.replace(
              `${publicPath}/team-manager?${new URLSearchParams({ team: event.target.value })}`,
            )}
          >
            {data.teamOptions.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </Select>
        </FormField>
      </div>
    </div>
  ) : null;

  const sportsCard = (
    <Card className={styles.surface} asChild>
      <section aria-labelledby="team-divisions">
        <CardHeader><CardTitle id="team-divisions">กีฬาและรุ่นที่เข้าร่วม</CardTitle></CardHeader>
        <CardContent>
          {sports.length > 0 ? (
            <ul className="divide-y divide-border">
              {sports.map((sport) => (
                <li key={sport.id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 py-3 first:pt-0 last:pb-0">
                  <span className="grid size-9 place-items-center rounded-xl bg-accent text-accent-foreground">
                    <Trophy size={16} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <h3 className="text-sm">{sport.name}</h3>
                    <ul className="mt-1 space-y-1 text-xs text-muted-foreground">
                      {divisions.filter(({ sportId }) => sportId === sport.id).map(({ id, name }) => (
                        <li key={id}>
                          {name}{entryIds.has(id) && ' · มีรายการสมัคร'}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ul>
          ) : <Empty>ยังไม่มีกีฬาของทีม</Empty>}
        </CardContent>
      </section>
    </Card>
  );
  const placementsCard = (
    <Card className={styles.surface} asChild>
      <section aria-labelledby="team-placements">
        <CardHeader><CardTitle id="team-placements">อันดับและเหรียญรางวัล</CardTitle></CardHeader>
        <CardContent className="grid min-w-0 gap-4">
          {medalRow && (
            <ul className="grid grid-cols-3 gap-2" aria-label="เหรียญของทีม">
              {medals.map(({ type, label, className }) => (
                <li key={type} className={`grid min-w-0 justify-items-center gap-1 rounded-xl p-2 text-center ${className}`}>
                  <Medal size={18} aria-hidden="true" />
                  <span className="text-xs font-semibold [overflow-wrap:anywhere]">{label}</span>
                  <strong className="font-display text-3xl font-extrabold italic leading-none">{medalRow[type]}</strong>
                </li>
              ))}
            </ul>
          )}
          {placements.length > 0 && (
            <ul className="divide-y divide-border">
              {placements.map(({ id, divisionId, rank, medalType }) => {
                const medal = medals.find(({ type }) => type === medalType);
                return (
                  <li key={id} className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-2 text-sm [overflow-wrap:anywhere]">
                    <span className="min-w-0 font-medium">{label(divisionId) || 'รุ่นการแข่งขัน'}</span>
                    <Badge variant="outline" className={medal?.className}>
                      อันดับ {rank}{medal && ` · เหรียญ${medal.label}`}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          )}
          {data.medals.length > 0 && (
            <div className="min-w-0 overflow-hidden rounded-xl border border-border [&_caption]:!m-0 [&_caption]:!px-3 [&_caption]:!py-2 [&_caption]:!text-sm [&_col:last-child]:!w-[20%] [&_table]:!border-spacing-y-0 [&_th]:[overflow-wrap:anywhere] [&_thead_th]:!bg-muted [&_thead_th]:!py-2">
              <MedalTable rows={data.medals} label={event.teamLabel} />
            </div>
          )}
          {standings.length > 0 && (
            <section aria-labelledby="team-standings">
              <h3 id="team-standings" className="text-sm font-semibold">ตารางคะแนนของทีม</h3>
              <ul className="divide-y divide-border text-sm">
                {standings.map(({ entryId, divisionId, groupName, rank, points, needsManualTieBreak }) => (
                  <li key={entryId} className="flex flex-wrap items-center justify-between gap-2 py-2 [overflow-wrap:anywhere]">
                    <span>{label(divisionId)}{groupName && ` · กลุ่ม ${groupName}`}</span>
                    <Badge variant="outline">
                      อันดับ {rank} · {points} คะแนน{needsManualTieBreak && ' · รอตัดสินอันดับ'}
                    </Badge>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {!placements.length && !data.medals.length && !standings.length && <Empty>ยังไม่มีอันดับและเหรียญรางวัลของทีม</Empty>}
        </CardContent>
      </section>
    </Card>
  );

  return (
    <ThemeScope
      className={`vs-surface ${styles.workspace} !min-h-dvh xl:grid xl:grid-cols-[15rem_minmax(0,1fr)] xl:grid-rows-[auto_1fr]`}
      theme={{ preset: event.theme.preset, mode }}
      data-workspace-mode={mode}
    >
      <header className={`${styles.rail} border-b border-[var(--tm-field-line)] xl:border-b-0 xl:border-r xl:px-4 xl:pb-5`}>
        <div className="flex min-h-16 items-center justify-between gap-2 px-4 md:px-6 xl:min-h-24 xl:px-3">
          <div className="[&>a]:min-h-11"><Brand logoAppearance="dark" /></div>
        </div>
        <nav
          aria-label="เมนูผู้จัดการทีม"
          className={`${styles.viewNav} hidden md:grid xl:grid-cols-1 xl:gap-2`}
        >
          {navItems.map(({ view: target, icon: Icon, label, suffix }) => (
            <ShadcnButton
              key={target}
              type="button"
              variant="ghost"
              aria-label={suffix ? label + suffix : undefined}
              aria-current={activeView === target ? 'page' : undefined}
              onClick={() => {
                if (target === 'matches') openCenter();
                else if (target === 'preview') openPreview('home');
                else setView(target);
              }}
              className="min-w-0 gap-1 px-1.5 py-2 text-xs leading-snug text-[var(--tm-field-muted)] hover:bg-[var(--tm-field)] hover:text-[var(--tm-field-text)] aria-[current=page]:border-[var(--tm-field-line)] aria-[current=page]:bg-[var(--tm-field)] aria-[current=page]:text-[var(--tm-lime)] sm:text-sm xl:justify-start xl:gap-3 xl:border-l-2 xl:px-3 xl:text-left xl:aria-[current=page]:border-l-[var(--tm-lime)]"
            >
              <Icon size={17} aria-hidden="true" />
              <span className="min-w-0 [overflow-wrap:anywhere]">
                {label}{suffix && <span className="hidden xl:inline">{suffix}</span>}
              </span>
            </ShadcnButton>
          ))}
        </nav>
        <nav
          aria-label="เมนูผู้จัดการทีม"
          className={`${styles.viewNav} ${styles.mobileNav} grid md:hidden`}
          style={eventAccentStyle}
        >
          {mobileNavItems.map(({ key, icon: Icon, label }) => (
            <ShadcnButton
              key={key}
              type="button"
              variant="ghost"
              aria-current={activeMobileTab === key ? 'page' : undefined}
              onClick={() => {
                if (key === 'matches') openCenter();
                else if (key === 'results') openCenter('results');
                else setView(key);
              }}
              className="min-w-0 whitespace-normal font-semibold leading-snug"
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </ShadcnButton>
          ))}
        </nav>
      </header>
      <main
        id="main-content"
        className="mx-auto w-full min-w-0 max-w-[96rem] px-4 py-5 md:px-6 md:py-7 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:px-8"
        style={eventAccentStyle}
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-b border-border pb-4">
          <div className="min-w-0">
            <p className="mb-1 flex min-w-0 items-center gap-2 text-sm font-medium text-muted-foreground [overflow-wrap:anywhere]">
              <Flag size={14} className="shrink-0 text-accent-foreground" aria-hidden="true" />
              <span className="min-w-0">{event.title}</span>
            </p>
            <h1 ref={heading} tabIndex={-1} className="scroll-mt-4 text-[1.75rem] md:text-[2rem]">
              {titles[view]}
            </h1>
          </div>
          <div className="ml-auto hidden items-end gap-2 md:flex">
            {view === 'home' && teamSelection}
            <ShadcnButton
              className={styles.raisedControl}
              variant="outline"
              size="icon"
              aria-label="โหมดมืด"
              aria-pressed={mode === 'dark'}
              onClick={toggleMode}
            >
              {mode === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            </ShadcnButton>
          </div>
        </div>
        {restricted && (
          <div className="mb-5">
            <Notice kind="warning">{restricted} · เปิดให้อ่านอย่างเดียว</Notice>
          </div>
        )}

        {view === 'home' && (team ? (
          <div className="grid min-w-0 gap-5 md:gap-6">
            <Card className={styles.surface} asChild>
              <section className={`${styles.feature} ${styles.pitch} relative isolate overflow-hidden p-5 sm:p-7`}>
                <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-3">
                      <TeamCrest name={team.name} logoUrl={team.logoUrl} size="lg" highlighted />
                      <div className="min-w-0 [overflow-wrap:anywhere]">
                        <p className="text-xs font-semibold text-accent-foreground">
                          ทีมที่ได้รับมอบหมาย · ผู้จัดการทีม
                        </p>
                        <h2 className="mt-1 text-2xl font-bold leading-tight sm:text-3xl">{team.name}</h2>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground [overflow-wrap:anywhere]">
                      {[team.abbreviation, team.description].filter(Boolean).join(' · ')}
                    </p>
                    {!operations && (
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <LockKeyhole size={14} aria-hidden="true" /> เปิดให้อ่านอย่างเดียว
                      </p>
                    )}
                  </div>
                  <div className="grid gap-2">
                    {operations && <Button primary onClick={() => setView('operations')}>จัดการทีม</Button>}
                    <ShadcnButton variant={operations ? 'outline' : 'default'} onClick={() => openCenter()}>
                      ดูการแข่งขันของทีม <ArrowRight size={17} aria-hidden="true" />
                    </ShadcnButton>
                  </div>
                </div>
              </section>
            </Card>

            {competitionState}
            {!competitionState && (
            <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-4 md:gap-4" aria-label="สรุปการแข่งขันของทีม">
              {[
                { icon: Flag, label: 'แมตช์ของทีม', count: matches.length },
                { icon: CalendarDays, label: 'แมตช์ในตาราง', count: upcoming.length },
                { icon: Trophy, label: 'กีฬาของทีม', count: sports.length },
                { icon: Medal, label: 'เหรียญรางวัล', count: medalRow ? medalRow.gold + medalRow.silver + medalRow.bronze : 0 },
              ].map(({ icon: Icon, label, count }) => (
                <Card key={label} className={styles.surface} asChild>
                  <li className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-2.5 p-3 sm:p-4">
                    <span className="grid size-9 place-items-center rounded-xl bg-accent text-accent-foreground">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-muted-foreground [overflow-wrap:anywhere]">{label}</p>
                      <p className="font-display text-3xl font-extrabold italic leading-none tabular-nums">{count}</p>
                    </div>
                  </li>
                </Card>
              ))}
            </ul>
            )}

            {!competitionState && (
            <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-6">
              <div className="grid min-w-0 gap-5 lg:gap-6">
                <section className="grid min-w-0 gap-3" aria-labelledby="team-upcoming">
                  <div className="flex flex-wrap items-center justify-between gap-x-4">
                    <h2 id="team-upcoming" className="text-lg font-bold">แมตช์ถัดไปและกำลังแข่งขัน</h2>
                    <ShadcnButton variant="ghost" size="sm" onClick={() => openCenter('upcoming')} className="text-accent-foreground">
                      ตารางทั้งหมด <ChevronRight size={16} aria-hidden="true" />
                    </ShadcnButton>
                  </div>
                  {featured ? (
                    <>
                      <TeamMatchCard data={data} match={featured} featured onOpen={() => openMatch(featured.id)} />
                      {upcoming.length > 1 && (
                        <Card className={styles.surface} asChild>
                          <ul className="divide-y divide-border px-3 sm:px-4">
                            {upcoming.filter(({ id }) => id !== featured.id).slice(0, 2).map((item) => (
                              <li key={item.id} className="py-1.5">
                                <ShadcnButton variant="ghost" onClick={() => openMatch(item.id)} className="h-auto w-full justify-between gap-2 whitespace-normal px-1 text-left">
                                  <span className="flex min-w-0 flex-1 items-center gap-2">
                                    <span className="flex shrink-0 gap-1">
                                      {[item.homeId, item.awayId].map((id, slot) => (
                                        <TeamCrest key={slot} {...matchTeamIdentity(data, id)} size="sm" />
                                      ))}
                                    </span>
                                    <span className="min-w-0 [overflow-wrap:anywhere]">{teamMatchLabel(item)} · {label(item.divisionId)}</span>
                                  </span>
                                  <span className="shrink-0 text-xs text-muted-foreground">{matchStatusLabels[item.matchStatus]}</span>
                                  <ChevronRight size={16} aria-hidden="true" />
                                </ShadcnButton>
                              </li>
                            ))}
                          </ul>
                        </Card>
                      )}
                    </>
                  ) : <Empty>ยังไม่มีแมตช์ในตารางแข่งขันของทีม</Empty>}
                </section>

                <section className="grid min-w-0 gap-3" aria-labelledby="team-recent">
                  <div className="flex flex-wrap items-center justify-between gap-x-4">
                    <h2 id="team-recent" className="text-lg font-bold">ผลการแข่งขันล่าสุด</h2>
                    <ShadcnButton variant="ghost" size="sm" onClick={() => openCenter('results')} className="hidden text-accent-foreground md:inline-flex">
                      ผลทั้งหมด <ChevronRight size={16} aria-hidden="true" />
                    </ShadcnButton>
                  </div>
                  {recent.length ? recent.map((item) => (
                    <TeamMatchCard key={item.id} data={data} match={item} onOpen={() => openMatch(item.id)} />
                  )) : <Empty>ยังไม่มีแมตช์ที่จบการแข่งขัน</Empty>}
                </section>
              </div>

              <div className="hidden min-w-0 gap-5 md:grid lg:gap-6">
                {sportsCard}
                {placementsCard}
              </div>
            </div>
            )}
          </div>
        ) : <Empty>ยังไม่มีทีมที่ได้รับมอบหมาย</Empty>)}

        {view === 'matches' && (competitionState || (
          <div className="grid gap-5">
            <Tabs value={filter} onValueChange={setFilter}>
              <TabsList aria-label="กรองการแข่งขัน" className={`${styles.raisedControl} grid w-full min-w-0 grid-cols-3 sm:inline-grid sm:w-auto`}>
                {filters.map(({ value, label }) => (
                  <TabsTrigger key={value} value={value} className="min-h-11 min-w-0 whitespace-normal px-2 text-xs sm:px-5 sm:text-sm">
                    {label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {filters.map(({ value }) => (
                <TabsContent key={value} value={value} className="grid min-w-0 gap-6 data-[state=inactive]:hidden">
                  {matchGroups.filter((group) => value === 'all' || value === group.value).map(({ title, rows }) => (
                    <section key={title} className="grid min-w-0 gap-3" aria-label={title}>
                      <h2 className="font-bold">{title}</h2>
                      {rows.length ? (
                        <div className="grid min-w-0 items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
                          {rows.map((item) => <TeamMatchCard key={item.id} data={data} match={item} onOpen={() => openMatch(item.id)} />)}
                        </div>
                      ) : <Empty>ยังไม่มีรายการ</Empty>}
                    </section>
                  ))}
                </TabsContent>
              ))}
            </Tabs>
            <Button className="hidden justify-self-start md:inline-flex" onClick={() => setView('home')}>
              <ArrowLeft size={16} aria-hidden="true" /> กลับพื้นที่ทีม
            </Button>
          </div>
        ))}

        {view === 'match' && (
          <div className="grid max-w-5xl gap-4">
            <Button className="justify-self-start" onClick={() => setView('matches')}>
              <ArrowLeft size={16} aria-hidden="true" /> กลับรายการแข่งขันของทีม
            </Button>
            {competitionState || (match ? (
              <>
                <TeamMatchCard data={data} match={match} detail />
                <Card className={`${styles.surface} flex flex-wrap items-center justify-between gap-3 p-4`}>
                  <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                    <LockKeyhole size={16} aria-hidden="true" /> เปิดให้อ่านอย่างเดียว
                  </p>
                  {isPublic && (
                    <Action href={`${publicPath}/matches/${encodeURIComponent(match.id)}`}>
                      ดูผลสาธารณะ <ExternalLink size={15} aria-hidden="true" />
                    </Action>
                  )}
                </Card>
              </>
            ) : <Empty>ไม่พบแมตช์ของทีม</Empty>)}
          </div>
        )}

        {view === 'more' && (
          <div className="grid max-w-2xl gap-6">
            {(team || isPublic) && (
              <section className="grid gap-2" aria-labelledby="team-more-competition">
                <h2 id="team-more-competition" className="font-bold">การแข่งขัน</h2>
                {team && (
                  <>
                    {operations && <Button className={moreAction} onClick={() => setView('operations')}><UserRound size={17} aria-hidden="true" /> จัดการทีม <ChevronRight size={16} aria-hidden="true" /></Button>}
                    <Button className={moreAction} onClick={() => setView('sports')}>
                      <Trophy size={17} aria-hidden="true" /> กีฬาและรุ่นที่เข้าร่วม
                      <ChevronRight size={16} aria-hidden="true" />
                    </Button>
                    <Button className={moreAction} onClick={() => setView('placements')}>
                      <Medal size={17} aria-hidden="true" /> อันดับและเหรียญรางวัล
                      <ChevronRight size={16} aria-hidden="true" />
                    </Button>
                  </>
                )}
                {teamSelection && (
                  <Card className={`${styles.surface} p-3`}>{teamSelection}</Card>
                )}
                {isPublic && (
                  <Action href={publicPath} className={moreAction}>
                    <ExternalLink size={17} aria-hidden="true" /> เว็บไซต์สาธารณะของงาน
                    <ChevronRight size={16} aria-hidden="true" />
                  </Action>
                )}
              </section>
            )}
            <section className="grid gap-2" aria-labelledby="team-more-account">
              <h2 id="team-more-account" className="font-bold">บัญชีและการตั้งค่า</h2>
              <Button className={moreAction} onClick={() => openPreview('more')}>
                <Palette size={17} aria-hidden="true" /> ดูตัวอย่างธีม (อ่านอย่างเดียว)
                <ChevronRight size={16} aria-hidden="true" />
              </Button>
              <Button className="w-full justify-start text-left" aria-pressed={mode === 'dark'} onClick={toggleMode}>
                {mode === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
                โหมดมืด
                <span className="ml-auto text-xs text-muted-foreground" aria-hidden="true">{mode === 'dark' ? 'เปิด' : 'ปิด'}</span>
              </Button>
              <Action href="/me/workspaces" className={moreAction}>
                <PanelsTopLeft size={17} aria-hidden="true" /> พื้นที่ทำงานของฉัน
                <ChevronRight size={16} aria-hidden="true" />
              </Action>
              <Action href="/me/account" className={moreAction}>
                <UserRound size={17} aria-hidden="true" /> บัญชีของฉัน
                <ChevronRight size={16} aria-hidden="true" />
              </Action>
              <div className="[&>button]:w-full [&>button]:justify-start"><LogoutActions /></div>
            </section>
          </div>
        )}

        {view === 'operations' && (
          <div className="grid min-w-0 gap-4">
            <Button className="justify-self-start" onClick={() => setView('home')}><ArrowLeft size={16} aria-hidden="true" /> กลับภาพรวมทีม</Button>
            {team && <p className="font-semibold [overflow-wrap:anywhere]">{team.name}</p>}
            {operations}
          </div>
        )}

        {(view === 'sports' || view === 'placements') && (
          <div className="grid max-w-2xl gap-4">
            <Button className="justify-self-start" onClick={() => setView('more')}>
              <ArrowLeft size={16} aria-hidden="true" /> กลับเมนูเพิ่มเติม
            </Button>
            {competitionState || (view === 'sports' ? sportsCard : placementsCard)}
          </div>
        )}

        {view === 'preview' && (
          <div className="grid max-w-5xl gap-4">
            <Card className={`${styles.surface} overflow-hidden`}>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4 sm:px-6">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <Palette size={17} className="text-accent-foreground" aria-hidden="true" />
                  {isPublic ? 'ธีมที่เผยแพร่ของงาน' : 'ธีมที่บันทึกของงาน'}
                </p>
                <Badge variant="secondary"><LockKeyhole size={13} aria-hidden="true" /> อ่านอย่างเดียว</Badge>
              </div>
              <ThemeScope
                className="rounded-none border-0 bg-background p-3 font-sans text-foreground sm:p-6"
                theme={event.theme}
                preview
                aria-label="ตัวอย่างธีมงาน"
              >
                <div className="mb-3 flex min-w-0 flex-wrap items-center gap-2">
                  {event.theme.assets?.logo && (
                    <div className="flex min-w-0 items-center gap-2 text-sm font-semibold">
                      <EventIdentity title={event.title} theme={event.theme} />
                    </div>
                  )}
                  <Badge className="ml-auto" variant="outline" lang="en">
                    {event.theme.preset} · {event.theme.mode === 'dark' ? 'Dark' : 'Light'}
                  </Badge>
                </div>
                <div className="grid gap-3 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
                  <Hero event={event} profile="preview" profileHeading="h2">
                    {isPublic && <Action href={`${publicPath}/schedule`} primary>ดูตารางการแข่งขัน</Action>}
                  </Hero>
                  {sample && (
                    <section aria-label="ตัวอย่างแมตช์" className="grid min-w-0 content-start gap-2">
                      <h2 className="text-sm font-semibold">ตัวอย่างแมตช์</h2>
                      <MatchCard
                        data={{
                          ...data,
                          opponentNames: Object.fromEntries(
                            Object.entries(data.opponents).map(([id, { name }]) => [id, name]),
                          ),
                        }}
                        match={sample}
                      />
                    </section>
                  )}
                </div>
              </ThemeScope>
            </Card>
            <Button className="justify-self-start" onClick={() => setView(previewOrigin)}>
              <ArrowLeft size={16} aria-hidden="true" />
              {previewOrigin === 'more' ? 'กลับเมนูเพิ่มเติม' : 'กลับพื้นที่ทีม'}
            </Button>
          </div>
        )}
      </main>
      <nav
        aria-label="พื้นที่ทำงานและบัญชี"
        className={`${styles.rail} hidden border-t border-[var(--tm-field-line)] px-4 py-4 md:block md:px-6 xl:col-start-1 xl:row-start-2 xl:border-r xl:border-t-0 xl:px-4 xl:pt-0`}
      >
        <div className="flex flex-wrap items-start gap-1 xl:flex-col xl:border-t xl:border-[var(--tm-field-line)] xl:pt-4 [&>button]:!justify-start [&>button]:!border-transparent [&>button]:!bg-transparent [&>button]:!px-3 [&>button]:!text-[var(--tm-field-muted)] hover:[&>button]:!bg-[var(--tm-field)] xl:[&>button]:w-full">
          {isPublic && (
            <ShadcnButton asChild variant="ghost" size="sm" className={`${railAction} px-3 xl:w-full`}>
              <Link href={publicPath}><ExternalLink size={16} aria-hidden="true" /> หน้าสาธารณะ</Link>
            </ShadcnButton>
          )}
          <ShadcnButton asChild variant="ghost" size="sm" className={`${railAction} px-3 xl:w-full`}>
            <Link href="/me/workspaces"><PanelsTopLeft size={16} aria-hidden="true" /> พื้นที่ทำงานของฉัน</Link>
          </ShadcnButton>
          <LogoutActions />
        </div>
      </nav>
    </ThemeScope>
  );
}
