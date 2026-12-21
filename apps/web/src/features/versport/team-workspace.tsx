'use client';

import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  LockKeyhole,
  MapPin,
  Medal,
  Palette,
  PanelsTopLeft,
  Shield,
  Trophy,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LogoutActions } from './auth/account';
import type { TeamWorkspaceData } from './contracts';
import { Button, FormField, Select } from './primitives';
import { MedalTable } from './public-competition/medals';
import { TeamLogo } from './public-supporting/teams';
import { eventPath } from './routes';
import { ThemeScope } from './theme-scope';
import {
  Action,
  Brand,
  Empty,
  Hero,
  MatchCard,
  Notice,
  dateLabel,
  matchStatusLabels,
  resultStatusLabels,
  timeLabel,
} from './ui';

type View = 'home' | 'matches' | 'match' | 'preview';
const titles: Record<View, string> = {
  home: 'พื้นที่ผู้จัดการทีม',
  matches: 'การแข่งขันของทีม',
  match: 'รายละเอียดแมตช์ของทีม',
  preview: 'ตัวอย่างธีมงาน',
};
const lifecycle = {
  pending: 'งานนี้รออนุมัติ',
  suspended: 'งานนี้ถูกระงับ',
  archived: 'งานนี้เก็บถาวร',
};
const medals = { gold: 'ทอง', silver: 'เงิน', bronze: 'ทองแดง' };
const medalVariants = { gold: 'warning', silver: 'neutral', bronze: 'secondary' } as const;
const matchStatusVariants = {
  scheduled: 'neutral',
  live: 'live',
  postponed: 'warning',
  finished: 'finished',
  cancelled: 'danger',
} as const;
const navItems = [
  { view: 'home', icon: LayoutDashboard, label: 'ภาพรวมทีม' },
  { view: 'matches', icon: CalendarDays, label: 'ตารางและผล' },
  { view: 'preview', icon: Palette, label: 'ดูตัวอย่างธีม (อ่านอย่างเดียว)' },
] as const;

export function TeamWorkspace({ data }: { data: TeamWorkspaceData }) {
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  const previousView = useRef<View>('home');
  const [view, setView] = useState<View>('home');
  const [matchId, setMatchId] = useState('');
  const { event, matches, divisions, sports, placements } = data;
  const team = data.teams[0];
  const match = matches.find(({ id }) => id === matchId);
  const restricted =
    event.status in lifecycle ? lifecycle[event.status as keyof typeof lifecycle] : undefined;
  const isPublic = event.visibility === 'public' && ['active', 'archived'].includes(event.status);
  const publicPath = eventPath(event.slug);
  const entryIds = new Set(data.entries.map(({ divisionId }) => divisionId));
  const enteredDivisions = divisions.filter(({ id }) => entryIds.has(id));
  const upcoming = matches
    .filter(({ matchStatus }) => matchStatus === 'scheduled' || matchStatus === 'live' || matchStatus === 'postponed')
    .sort((a, b) => (a.startsAt ?? '\uffff').localeCompare(b.startsAt ?? '\uffff'));
  const results = matches
    .filter(({ matchStatus }) => matchStatus === 'finished' || matchStatus === 'cancelled')
    .sort((a, b) => (b.startsAt ?? '').localeCompare(a.startsAt ?? ''));
  const sample = upcoming[0] ?? results[0];
  const activeView = view === 'match' ? 'matches' : view;
  const teamName = (id: string) =>
    (team && team.id === id ? team.name : data.opponentNames[id]) ?? 'รอคู่แข่งขัน';
  function openMatch(id: string) {
    setMatchId(id);
    setView('match');
  }

  const label = (divisionId: string) => {
    const division = divisions.find(({ id }) => id === divisionId);
    const sport = sports.find(({ id }) => id === division?.sportId);
    return [sport?.name, division?.name].filter(Boolean).join(' · ');
  };
  useEffect(() => {
    if (view === previousView.current) return;
    previousView.current = view;
    heading.current?.focus();
  }, [view]);

  return (
    <ThemeScope
      className="vs-surface !min-h-dvh xl:grid xl:grid-cols-[15rem_minmax(0,1fr)] xl:grid-rows-[auto_1fr]"
      theme={{ ...event.theme, mode: 'light' }}
    >
      <header className="border-b border-border bg-card xl:border-b-0 xl:border-r xl:px-4 xl:pb-5">
        <div className="flex min-h-16 items-center px-4 md:px-6 xl:min-h-24 xl:px-3">
          <div className="[&>a]:min-h-11">
            <Brand />
          </div>
        </div>
        <nav
          aria-label="เมนูผู้จัดการทีม"
          className="grid grid-cols-3 gap-1 px-3 pb-3 sm:gap-2 sm:px-4 md:px-6 xl:grid-cols-1 xl:px-0 xl:pb-0"
        >
          {navItems.map(({ view: target, icon: Icon, label }) => (
            <ShadcnButton
              key={target}
              type="button"
              variant={activeView === target ? 'secondary' : 'ghost'}
              aria-current={activeView === target ? 'page' : undefined}
              onClick={() => setView(target)}
              className="min-w-0 gap-1 px-1.5 py-2 text-xs leading-snug aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground sm:text-sm xl:justify-start xl:gap-3 xl:px-3 xl:text-left"
            >
              <Icon size={16} aria-hidden="true" />
              <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
            </ShadcnButton>
          ))}
        </nav>
      </header>
      <main
        id="main-content"
        className="mx-auto w-full min-w-0 max-w-[90rem] px-4 py-6 md:px-6 md:py-8 xl:col-start-2 xl:row-span-2 xl:row-start-1 xl:px-8"
      >
        <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 md:mb-6">
          <div className="min-w-0">
            <p className="mb-1 text-sm font-medium text-muted-foreground [overflow-wrap:anywhere]">
              {event.title}
            </p>
            <h1 ref={heading} tabIndex={-1} className="scroll-mt-4 text-[1.75rem] md:text-[2rem]">
              {titles[view]}
            </h1>
          </div>
          {view === 'home' && data.teamOptions.length > 1 && (
            <div className="w-full min-w-0 sm:max-w-64">
              <FormField label="ทีมที่ได้รับมอบหมาย">
                <Select
                  value={team?.id ?? ''}
                  onChange={(event) => {
                    router.replace(
                      `${publicPath}/team-manager?${new URLSearchParams({ team: event.target.value })}`,
                    );
                  }}
                >
                  {data.teamOptions.map(({ id, name }) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>
          )}
        </div>
        {restricted && (
          <div className="mb-5">
            <Notice kind="warning">{restricted} · เปิดให้อ่านอย่างเดียว</Notice>
          </div>
        )}
        {view === 'home' && (
          team ? (
            <div className="grid min-w-0 gap-5 md:gap-6">
              <Card asChild>
                <section className="relative isolate overflow-hidden border-transparent !bg-[var(--color-hero)] p-5 !text-[color:var(--color-white)] sm:p-7">
                  <Shield
                    size={224}
                    strokeWidth={0.65}
                    className="pointer-events-none absolute -right-12 -top-10 -z-10 rotate-12 text-[var(--color-hero-accent)] opacity-[0.15] sm:right-3"
                    aria-hidden="true"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-5">
                    <div className="min-w-0">
                      <div className="flex items-center gap-3 sm:gap-4">
                        <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-[var(--color-hero-accent)] text-[var(--color-hero)] sm:size-16 [&_img]:size-11 [&_img]:object-contain">
                          {team.logoUrl ? <TeamLogo team={team} detail /> : <Shield size={28} aria-hidden="true" />}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[var(--color-hero-accent)] [overflow-wrap:anywhere]">
                            ทีมที่ได้รับมอบหมาย{team.abbreviation && ` · ${team.abbreviation}`}
                          </p>
                          <h2 className="mt-1 text-2xl font-bold leading-tight [overflow-wrap:anywhere] sm:text-3xl">
                            {team.name}
                          </h2>
                        </div>
                      </div>
                      {team.description && (
                        <p className="mt-4 max-w-prose text-sm text-[var(--color-hero-muted)] [overflow-wrap:anywhere]">
                          {team.description}
                        </p>
                      )}
                    </div>
                    <ShadcnButton
                      type="button"
                      variant="default"
                      onClick={() => setView('matches')}
                      className="w-full bg-[var(--color-hero-accent)] text-[var(--color-hero)] focus-visible:ring-[var(--color-hero-accent)] focus-visible:ring-offset-[var(--color-hero)] sm:w-auto"
                    >
                      ดูการแข่งขันของทีม <ArrowRight size={17} aria-hidden="true" />
                    </ShadcnButton>
                  </div>
                  <p className="mt-4 flex items-center gap-1.5 text-xs text-[var(--color-hero-muted)]">
                    <LockKeyhole size={14} aria-hidden="true" /> เปิดให้อ่านอย่างเดียว
                  </p>
                </section>
              </Card>

              <ul className="grid grid-cols-3 gap-2.5 sm:gap-4" aria-label="สรุปการแข่งขันของทีม">
                {[
                  { icon: CalendarDays, label: 'แมตช์ในตาราง', count: upcoming.length },
                  { icon: Trophy, label: 'รุ่นที่มีรายการสมัคร', count: enteredDivisions.length },
                  { icon: Medal, label: 'อันดับที่บันทึก', count: placements.length },
                ].map(({ icon: Icon, label, count }) => (
                  <Card asChild key={label}>
                    <li className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 p-3 sm:p-4">
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground sm:size-10">
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-muted-foreground [overflow-wrap:anywhere] sm:text-sm">{label}</p>
                        <p className="mt-0.5 text-2xl font-bold leading-none tabular-nums">{count}</p>
                      </div>
                    </li>
                  </Card>
                ))}
              </ul>

              <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-6">
                <Card asChild>
                  <section aria-labelledby="team-upcoming">
                    <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
                      <CardTitle id="team-upcoming">แมตช์ถัดไปและกำลังแข่งขัน</CardTitle>
                      <ShadcnButton
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setView('matches')}
                        className="px-0 text-accent-foreground sm:px-2"
                      >
                        ตารางทั้งหมด <ChevronRight size={16} aria-hidden="true" />
                      </ShadcnButton>
                    </CardHeader>
                    <CardContent>
                      {upcoming.length ? (
                        <ul className="divide-y divide-border">
                          {upcoming.slice(0, 3).map((item) => (
                            <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                              <ShadcnButton
                                type="button"
                                variant="ghost"
                                className="w-full justify-between gap-3 rounded-xl px-2 text-left"
                                onClick={() => openMatch(item.id)}
                              >
                                <span className="grid min-w-0 gap-1.5 [overflow-wrap:anywhere]">
                                  <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                                    <span className="min-w-0">{[item.id, label(item.divisionId)].filter(Boolean).join(' · ')}</span>
                                    <Badge variant={matchStatusVariants[item.matchStatus]}>
                                      {matchStatusLabels[item.matchStatus]}
                                    </Badge>
                                  </span>
                                  <span className="text-sm font-semibold">
                                    {teamName(item.homeId)} — {teamName(item.awayId)}
                                  </span>
                                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-normal text-muted-foreground">
                                    <span className="inline-flex items-center gap-1">
                                      <CalendarDays size={14} aria-hidden="true" />
                                      {item.startsAt ? `${dateLabel(item.startsAt)} · ${timeLabel(item.startsAt)}` : dateLabel(null)}
                                    </span>
                                    <span className="inline-flex min-w-0 items-center gap-1">
                                      <MapPin size={14} aria-hidden="true" />
                                      <span className="min-w-0">{data.venues.find(({ id }) => id === item.venueId)?.name ?? 'รอยืนยันสนาม'}</span>
                                    </span>
                                  </span>
                                  {item.resultStatus !== 'pending' && (
                                    <span className="text-xs font-normal text-muted-foreground">
                                      {resultStatusLabels[item.resultStatus]}
                                      {item.scoreDisplay && ` · ${item.scoreDisplay}`}
                                    </span>
                                  )}
                                </span>
                                <ChevronRight size={17} className="text-accent-foreground" aria-hidden="true" />
                              </ShadcnButton>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <Empty>ยังไม่มีแมตช์ในตารางแข่งขันของทีม</Empty>
                      )}
                    </CardContent>
                  </section>
                </Card>

                <div className="grid min-w-0 gap-5 lg:gap-6">
                  <Card asChild>
                    <section aria-labelledby="team-divisions">
                      <CardHeader>
                        <CardTitle id="team-divisions">กีฬาและรุ่นที่เข้าร่วม</CardTitle>
                      </CardHeader>
                      <CardContent className="grid gap-4">
                        {sports.length > 0 && (
                          <ul className="flex flex-wrap gap-2" aria-label="กีฬาของทีม">
                            {sports.map(({ id, name }) => (
                              <li key={id} className="min-w-0">
                                <Badge className="[overflow-wrap:anywhere]" variant="secondary">{name}</Badge>
                              </li>
                            ))}
                          </ul>
                        )}
                        {enteredDivisions.length ? (
                          <ul className="divide-y divide-border" aria-label="รุ่นที่มีรายการสมัคร">
                            {enteredDivisions.map(({ id }) => (
                              <li key={id} className="flex items-center gap-2.5 py-2 text-sm [overflow-wrap:anywhere]">
                                <Trophy size={15} className="shrink-0 text-accent-foreground" aria-hidden="true" />
                                <span className="min-w-0">{label(id)}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <Empty>ยังไม่มีรายการสมัครที่เข้าแข่งขันได้</Empty>
                        )}
                      </CardContent>
                    </section>
                  </Card>

                  <Card asChild>
                    <section aria-labelledby="team-placements">
                      <CardHeader>
                        <CardTitle id="team-placements">อันดับและเหรียญรางวัล</CardTitle>
                      </CardHeader>
                      <CardContent>
                        {placements.length || data.medals.length ? (
                          <div className="grid min-w-0 gap-4">
                            {placements.length > 0 && (
                              <ul className="grid min-w-0 gap-2">
                                {placements.map(({ id, divisionId, rank, medalType }) => (
                                  <li key={id} className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl bg-muted p-3 text-sm">
                                    <span className="min-w-0 font-medium [overflow-wrap:anywhere]">{label(divisionId) || 'รุ่นการแข่งขัน'}</span>
                                    <span className="flex flex-wrap items-center gap-2">
                                      <Badge variant="outline">อันดับ {rank}</Badge>
                                      {medalType && medalType !== 'none' && (
                                        <Badge variant={medalVariants[medalType]}>
                                          <Medal size={14} aria-hidden="true" /> เหรียญ{medals[medalType]}
                                        </Badge>
                                      )}
                                    </span>
                                  </li>
                                ))}
                              </ul>
                            )}
                            {data.medals.length > 0 && (
                              <div className="min-w-0 overflow-hidden rounded-xl border border-border [&_caption]:!m-0 [&_caption]:!px-3 [&_caption]:!py-2 [&_caption]:!text-sm [&_col:last-child]:!w-[20%] [&_table]:!border-spacing-y-0 [&_td]:font-bold [&_th]:[overflow-wrap:anywhere] [&_thead_th]:!bg-muted [&_thead_th]:!py-2">
                                <MedalTable rows={data.medals} label={event.teamLabel} />
                              </div>
                            )}
                          </div>
                        ) : (
                          <Empty>ยังไม่มีอันดับและเหรียญรางวัลของทีม</Empty>
                        )}
                      </CardContent>
                    </section>
                  </Card>
                </div>
              </div>
            </div>
          ) : (
            <Empty>ยังไม่มีทีมที่ได้รับมอบหมาย</Empty>
          )
        )}
        {view === 'matches' && (
          <div className="grid gap-5">
            {[
              { title: 'ตารางแข่งขันของทีม', rows: upcoming },
              { title: 'ผลการแข่งขันของทีม', rows: results },
            ].map(({ title, rows }) => (
              <section key={title} className="vs-stack" aria-label={title}>
                <h2>{title}</h2>
                {rows.length ? (
                  rows.map((item) => (
                    <div key={item.id} className="vs-stack">
                      <MatchCard data={data} match={item} />
                      <p className="vs-muted">
                        {dateLabel(item.startsAt)} · {resultStatusLabels[item.resultStatus]}
                      </p>
                      <Button
                        aria-label={`ดูรายละเอียด ${item.id}`}
                        onClick={() => openMatch(item.id)}
                      >
                        ดูรายละเอียด {item.id}
                      </Button>
                    </div>
                  ))
                ) : (
                  <Empty>ยังไม่มีรายการ</Empty>
                )}
              </section>
            ))}
            <Button onClick={() => setView('home')}>กลับพื้นที่ทีม</Button>
          </div>
        )}
        {view === 'match' && (
          <div className="grid max-w-3xl gap-4">
            {match ? (
              <>
                <h2>
                  {match.id} · {label(match.divisionId)}
                </h2>
                <MatchCard data={data} match={match} scoreOnly />
                <p>
                  {dateLabel(match.startsAt)} · {timeLabel(match.startsAt)}
                </p>
                <p>สถานะผล {resultStatusLabels[match.resultStatus]}</p>
                {isPublic && (
                  <Action href={`${publicPath}/matches/${encodeURIComponent(match.id)}`}>
                    ดูผลสาธารณะ
                  </Action>
                )}
              </>
            ) : (
              <Empty>ไม่พบแมตช์ของทีม</Empty>
            )}
            <Button onClick={() => setView('matches')}>กลับรายการแข่งขันของทีม</Button>
          </div>
        )}
        {view === 'preview' && (
          <div className="grid max-w-2xl gap-4">
            <p className="vs-muted">
              อ่านอย่างเดียว · {isPublic ? 'ธีมที่เผยแพร่ของงาน' : 'ธีมที่บันทึกของงาน'}
            </p>
            <ThemeScope
              className="vs-stack vs-team-theme rounded-xl bg-background font-sans text-foreground"
              theme={event.theme}
              preview
              aria-label="ตัวอย่างธีมงาน"
            >
              {event.theme.assets?.logo && (
                <img src={event.theme.assets.logo.src} alt="" width={32} height={32} />
              )}
              <Hero event={event} profile="preview" profileHeading="h2">
                {isPublic && (
                  <Action href={`${publicPath}/schedule`} primary>
                    ดูตารางการแข่งขัน
                  </Action>
                )}
              </Hero>
              {sample && <MatchCard data={data} match={sample} />}
            </ThemeScope>
            <Button onClick={() => setView('home')}>กลับพื้นที่ทีม</Button>
          </div>
        )}
      </main>
      <nav
        aria-label="พื้นที่ทำงานและบัญชี"
        className="border-t border-border bg-card px-4 py-4 md:px-6 xl:col-start-1 xl:row-start-2 xl:border-r xl:border-t-0 xl:px-4 xl:pt-0"
      >
        <div className="flex flex-wrap items-start gap-1 xl:flex-col xl:border-t xl:border-border xl:pt-4 [&>button]:!justify-start [&>button]:!border-transparent [&>button]:!px-3 xl:[&>button]:w-full">
          {isPublic && (
            <ShadcnButton asChild variant="ghost" size="sm" className="justify-start px-3 xl:w-full">
              <Link href={publicPath}>
                <ExternalLink size={16} aria-hidden="true" /> หน้าสาธารณะ
              </Link>
            </ShadcnButton>
          )}
          <ShadcnButton asChild variant="ghost" size="sm" className="justify-start px-3 xl:w-full">
            <Link href="/workspace">
              <PanelsTopLeft size={16} aria-hidden="true" /> เลือกพื้นที่ทำงาน
            </Link>
          </ShadcnButton>
          <LogoutActions />
        </div>
      </nav>
    </ThemeScope>
  );
}
