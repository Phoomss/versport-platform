'use client';

import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  CalendarDays,
  ChevronRight,
  ExternalLink,
  FileBadge,
  Flag,
  IdCard,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Medal,
  Palette,
  Scale,
  Trophy,
  UserCog,
  Users,
  Zap,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShadcnSelect } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LogoutActions } from './auth/account';
import {
  ControlPanelFrame,
  ControlPanelNavigation,
  SidebarLogout,
  type BreadcrumbItem,
  type NavGroup,
  type QuickNavItem,
} from './control-layout';
import { EmptyPanel, StatStrip, StatusDotBadge } from './control-ui';
import type { TeamWorkspaceData } from './contracts';
import { MedalTable } from './public-competition/medals';
import { eventPath } from './routes';
import { TeamCrest } from './team-crest';
import { TeamAlert, type TeamOperationTab } from './team-manager/operation-ui';
import { matchTeamIdentity, TeamMatchCard, teamMatchLabel } from './team-match';
import { ThemeScope } from './theme-scope';
import { EventIdentity, Hero, MatchCard, matchStatusLabels } from './ui';

type View =
  | 'home'
  | 'matches'
  | 'match'
  | 'sports'
  | 'placements'
  | 'preview'
  | TeamOperationTab;

const operationViews = new Set<TeamOperationTab>([
  'athletes',
  'rosters',
  'disputes',
  'certificates',
]);

function isOperationView(view: View): view is TeamOperationTab {
  return operationViews.has(view as TeamOperationTab);
}

const viewMeta: Record<View, { title: string; subtitle: string }> = {
  home: {
    title: 'พื้นที่ผู้จัดการทีม',
    subtitle: 'สรุปตารางแข่ง สถานะทีม และทางลัดจัดการข้อมูลประจำวัน',
  },
  athletes: {
    title: 'นักกีฬาและ E-ID',
    subtitle: 'ลงทะเบียนนักกีฬา อัปโหลดรูปถ่าย ตรวจสถานะรับรอง และเปิดบัตร QR E-ID',
  },
  rosters: {
    title: 'รายชื่อตามรุ่น',
    subtitle: 'จัดรายชื่อนักกีฬาของทีมลงในแต่ละรายการสมัครก่อนปิดลงทะเบียน',
  },
  disputes: {
    title: 'คำร้องคัดค้านผล',
    subtitle: 'ยื่นคำร้องคัดค้านภายใน 30 นาทีหลังรับรองผล พร้อมแนบหลักฐานประกอบ',
  },
  certificates: {
    title: 'เกียรติบัตร',
    subtitle: 'ติดตามสถานะการจัดทำไฟล์ PDF และดาวน์โหลดเกียรติบัตรของทีม',
  },
  matches: {
    title: 'การแข่งขันของทีม',
    subtitle: 'ดูโปรแกรมแข่งขันที่กำลังจะมาถึงและผลการแข่งขันทั้งหมดของทีม',
  },
  match: {
    title: 'รายละเอียดแมตช์ของทีม',
    subtitle: 'ตรวจสอบสกอร์ สถานะการรับรองผล วันเวลา และสนามแข่งขัน',
  },
  sports: {
    title: 'กีฬาและรุ่นที่เข้าร่วม',
    subtitle: 'รายการชนิดกีฬาและรุ่นการแข่งขันที่ทีมเข้าร่วมในงานนี้',
  },
  placements: {
    title: 'อันดับและเหรียญรางวัล',
    subtitle: 'สรุปเหรียญรางวัล อันดับการแข่งขัน และตารางคะแนนของทีม',
  },
  preview: {
    title: 'ตัวอย่างธีมงาน',
    subtitle: 'แสดงตัวอย่างหน้าธีมของงานกีฬาตามที่ผู้จัดตั้งค่า (อ่านอย่างเดียว)',
  },
};

const lifecycle = {
  pending: 'งานนี้รออนุมัติ',
  suspended: 'งานนี้ถูกระงับ',
  archived: 'งานนี้เก็บถาวร',
};

const medals = [
  {
    type: 'gold',
    label: 'ทอง',
    className: 'border-amber-200 bg-amber-50 text-amber-900',
  },
  {
    type: 'silver',
    label: 'เงิน',
    className: 'border-border bg-muted text-foreground',
  },
  {
    type: 'bronze',
    label: 'ทองแดง',
    className: 'border-orange-200 bg-orange-50 text-orange-900',
  },
] as const;

const filters = [
  { value: 'all', label: 'ทั้งหมด' },
  { value: 'upcoming', label: 'ตารางแข่ง' },
  { value: 'results', label: 'ผลการแข่งขัน' },
] as const;
type MatchFilter = (typeof filters)[number]['value'];

export function TeamWorkspace({
  data,
  standings = [],
  competitionState,
  operations,
  renderOperations,
  registrationClosed = false,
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
  renderOperations?: (params: {
    tab: TeamOperationTab;
    onTabChange: (tab: TeamOperationTab) => void;
    initialDisputeMatchId?: string;
    clearInitialDisputeMatchId: () => void;
  }) => ReactNode;
  registrationClosed?: boolean;
}) {
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  const previousView = useRef<View>('home');
  const [drawer, setDrawer] = useState(false);
  const [view, setView] = useState<View>('home');
  const [matchId, setMatchId] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [disputeMatchId, setDisputeMatchId] = useState<string | undefined>();

  const { event, matches, divisions, sports, placements } = data;
  const team = data.teams[0];
  const match = matches.find(({ id }) => id === matchId);
  const restricted =
    event.status in lifecycle ? lifecycle[event.status as keyof typeof lifecycle] : undefined;
  const isPublic = event.visibility === 'public' && ['active', 'archived'].includes(event.status);
  const publicPath = eventPath(event.slug);
  const hasOperations = Boolean(renderOperations || operations);
  const entryIds = new Set(data.entries.map(({ divisionId }) => divisionId));

  const upcoming = matches
    .filter(({ matchStatus }) => ['scheduled', 'live', 'postponed'].includes(matchStatus))
    .sort((a, b) => (a.startsAt ?? '\uffff').localeCompare(b.startsAt ?? '\uffff'));
  const results = matches
    .filter(({ matchStatus }) => matchStatus === 'finished' || matchStatus === 'cancelled')
    .sort((a, b) => (b.startsAt ?? '').localeCompare(a.startsAt ?? ''));
  const recent = results.filter(({ matchStatus }) => matchStatus === 'finished').slice(0, 3);
  const featured = upcoming.find(({ matchStatus }) => matchStatus === 'live') ?? upcoming[0];
  const sample = upcoming[0] ?? results[0];
  const medalRow = data.medals.find(({ teamId }) => teamId === team?.id);
  const totalMedals = medalRow ? medalRow.gold + medalRow.silver + medalRow.bronze : 0;
  const liveCount = upcoming.filter(({ matchStatus }) => matchStatus === 'live').length;
  const canSelectTeam = Boolean(team && data.teamOptions.length > 1);
  const selectedNav = view === 'match' ? 'matches' : view;

  function openMatch(id: string) {
    setMatchId(id);
    setView('match');
  }

  function openCenter(nextFilter: MatchFilter = 'all') {
    setFilter(nextFilter);
    setView('matches');
  }

  function openOperation(tab: TeamOperationTab, preselectDisputeMatch?: string) {
    if (preselectDisputeMatch) setDisputeMatchId(preselectDisputeMatch);
    setView(tab);
  }

  const divisionLabel = (divisionId: string) => {
    const division = divisions.find(({ id }) => id === divisionId);
    const sport = sports.find(({ id }) => id === division?.sportId);
    return [sport?.name, division?.name].filter(Boolean).join(' · ');
  };

  useEffect(() => {
    if (view === previousView.current) return;
    previousView.current = view;
    heading.current?.focus({ preventScroll: true });
  }, [view]);

  const navGroups: NavGroup[] = [
    {
      items: [
        {
          key: 'home',
          label: 'ภาพรวมทีม',
          icon: LayoutDashboard,
          onClick: () => setView('home'),
        },
      ],
    },
    ...(hasOperations && team
      ? [
          {
            title: 'จัดการทีม',
            items: [
              {
                key: 'athletes',
                label: 'นักกีฬาและ E-ID',
                icon: IdCard,
                onClick: () => openOperation('athletes'),
              },
              {
                key: 'rosters',
                label: 'รายชื่อตามรุ่น',
                icon: Users,
                onClick: () => openOperation('rosters'),
              },
              {
                key: 'disputes',
                label: 'คำร้องคัดค้าน',
                icon: Scale,
                onClick: () => openOperation('disputes'),
              },
              {
                key: 'certificates',
                label: 'เกียรติบัตร',
                icon: FileBadge,
                onClick: () => openOperation('certificates'),
              },
            ],
          } satisfies NavGroup,
        ]
      : []),
    {
      title: 'การแข่งขันของทีม',
      items: [
        {
          key: 'matches',
          label: 'ตารางและผลแข่ง',
          icon: CalendarDays,
          onClick: () => openCenter('all'),
          badge:
            liveCount > 0 ? (
              <Badge variant="live" className="px-2 py-0 text-[0.7rem]">
                สด {liveCount}
              </Badge>
            ) : upcoming.length > 0 ? (
              <Badge variant="secondary" className="px-2 py-0 text-[0.7rem] tabular-nums">
                {upcoming.length}
              </Badge>
            ) : undefined,
        },
        {
          key: 'sports',
          label: 'กีฬาและรุ่นที่เข้าร่วม',
          icon: Trophy,
          onClick: () => setView('sports'),
        },
        {
          key: 'placements',
          label: 'อันดับและเหรียญรางวัล',
          icon: Medal,
          onClick: () => setView('placements'),
        },
      ],
    },
    {
      title: 'งานกีฬาและบัญชี',
      items: [
        {
          key: 'preview',
          label: 'ดูตัวอย่างธีม',
          ariaLabel: 'ดูตัวอย่างธีม (อ่านอย่างเดียว)',
          icon: Palette,
          onClick: () => setView('preview'),
        },
        ...(isPublic
          ? [
              {
                key: 'public',
                href: publicPath,
                label: 'หน้าสาธารณะของงาน',
                icon: ExternalLink,
              },
            ]
          : []),
        {
          key: 'workspace',
          href: '/me/workspaces',
          label: 'พื้นที่ทำงานของฉัน',
          icon: ArrowLeftRight,
        },
        {
          key: 'account',
          href: '/me/account',
          label: 'บัญชีของฉัน',
          icon: UserCog,
        },
      ],
    },
  ];

  const quickNavItems: QuickNavItem[] =
    hasOperations && team
      ? [
          {
            key: 'home',
            label: 'ภาพรวม',
            ariaLabel: 'ภาพรวมทีม',
            icon: LayoutDashboard,
            onClick: () => setView('home'),
          },
          {
            key: 'athletes',
            label: 'นักกีฬา',
            ariaLabel: 'นักกีฬาและ E-ID',
            icon: IdCard,
            onClick: () => openOperation('athletes'),
          },
          {
            key: 'rosters',
            label: 'รายชื่อ',
            ariaLabel: 'รายชื่อตามรุ่น',
            icon: Users,
            onClick: () => openOperation('rosters'),
          },
          {
            key: 'matches',
            label: 'แมตช์',
            ariaLabel: 'ตารางและผลแข่ง',
            icon: CalendarDays,
            onClick: () => openCenter('all'),
          },
        ]
      : [
          {
            key: 'home',
            label: 'ภาพรวม',
            ariaLabel: 'ภาพรวมทีม',
            icon: LayoutDashboard,
            onClick: () => setView('home'),
          },
          {
            key: 'matches',
            label: 'แมตช์',
            ariaLabel: 'ตารางและผลแข่ง',
            icon: CalendarDays,
            onClick: () => openCenter('all'),
          },
          {
            key: 'sports',
            label: 'กีฬา',
            ariaLabel: 'กีฬาและรุ่นที่เข้าร่วม',
            icon: Trophy,
            onClick: () => setView('sports'),
          },
          {
            key: 'placements',
            label: 'เหรียญ',
            ariaLabel: 'อันดับและเหรียญรางวัล',
            icon: Medal,
            onClick: () => setView('placements'),
          },
        ];

  const breadcrumbs: BreadcrumbItem[] =
    view === 'home'
      ? []
      : view === 'match'
        ? [
            { label: 'ภาพรวมทีม', onClick: () => setView('home') },
            { label: 'การแข่งขันของทีม', onClick: () => setView('matches') },
            { label: match ? teamMatchLabel(match) : 'รายละเอียดแมตช์' },
          ]
        : [
            { label: 'ภาพรวมทีม', onClick: () => setView('home') },
            { label: viewMeta[view].title },
          ];

  const matchGroups = [
    { value: 'upcoming', title: 'ตารางแข่งขันของทีม', rows: upcoming },
    { value: 'results', title: 'ผลการแข่งขันของทีม', rows: results },
  ];

  const filterCounts: Record<MatchFilter, number> = {
    all: matches.length,
    upcoming: upcoming.length,
    results: results.length,
  };

  const sidebarTeamSwitcher =
    canSelectTeam && team ? (
      <label className="grid min-w-0 gap-1.5 rounded-xl border border-border bg-background p-2.5">
        <span className="flex items-center gap-1.5 px-0.5 text-xs font-semibold text-muted-foreground">
          <ArrowLeftRight size={14} aria-hidden="true" />
          ทีมที่ได้รับมอบหมาย
        </span>
        <ShadcnSelect
          aria-label="ทีมที่ได้รับมอบหมาย"
          value={team.id}
          className="min-h-11 w-full rounded-lg bg-card px-2.5 py-1.5 text-xs font-semibold"
          onChange={(event) => {
            router.replace(
              `${publicPath}/team-manager?${new URLSearchParams({ team: event.target.value })}`,
            );
            setDrawer(false);
          }}
        >
          {data.teamOptions.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </ShadcnSelect>
      </label>
    ) : null;

  const sportsCard = (
    <Card asChild>
      <section aria-labelledby="team-divisions">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
          <CardTitle id="team-divisions" className="text-base">
            กีฬาและรุ่นที่เข้าร่วม
          </CardTitle>
          <span className="text-xs font-medium text-muted-foreground">
            {sports.length} กีฬา · {divisions.length} รุ่น
          </span>
        </CardHeader>
        <CardContent>
          {sports.length > 0 ? (
            <ul className="divide-y divide-border">
              {sports.map((sport) => {
                const sportDivisions = divisions.filter(({ sportId }) => sportId === sport.id);
                return (
                  <li
                    key={sport.id}
                    className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-accent-foreground">
                      <Trophy size={16} aria-hidden="true" />
                    </span>
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                      <h3 className="text-sm font-semibold text-foreground">{sport.name}</h3>
                      <ul className="mt-1.5 flex flex-wrap gap-1.5">
                        {sportDivisions.map(({ id, name }) => (
                          <li key={id}>
                            <Badge variant="outline" className="font-normal">
                              {name}
                              {entryIds.has(id) && ' · มีรายการสมัคร'}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyPanel
              icon={Trophy}
              title="ยังไม่มีกีฬาของทีม"
              description="เมื่อผู้จัดงานเพิ่มทีมเข้าสู่รุ่นการแข่งขัน รายการจะแสดงที่นี่"
            />
          )}
        </CardContent>
      </section>
    </Card>
  );

  const placementsCard = (
    <Card asChild>
      <section aria-labelledby="team-placements">
        <CardHeader className="pb-3">
          <CardTitle id="team-placements" className="text-base">
            อันดับและเหรียญรางวัล
          </CardTitle>
        </CardHeader>
        <CardContent className="grid min-w-0 gap-4">
          {medalRow && (
            <ul className="grid grid-cols-3 gap-2.5" aria-label="เหรียญของทีม">
              {medals.map(({ type, label, className }) => (
                <li
                  key={type}
                  className={`grid min-w-0 justify-items-center gap-1 rounded-xl border p-3 text-center ${className}`}
                >
                  <Medal size={18} aria-hidden="true" />
                  <span className="text-xs font-semibold [overflow-wrap:anywhere]">{label}</span>
                  <strong className="font-numeric text-2xl font-bold leading-none tabular-nums">
                    {medalRow[type]}
                  </strong>
                </li>
              ))}
            </ul>
          )}

          {placements.length > 0 && (
            <ul className="divide-y divide-border rounded-xl border border-border px-3">
              {placements.map(({ id, divisionId, rank, medalType }) => {
                const medal = medals.find(({ type }) => type === medalType);
                return (
                  <li
                    key={id}
                    className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-2.5 text-sm [overflow-wrap:anywhere]"
                  >
                    <span className="min-w-0 font-medium text-foreground">
                      {divisionLabel(divisionId) || 'รุ่นการแข่งขัน'}
                    </span>
                    <Badge variant="outline" className={medal?.className}>
                      อันดับ {rank}
                      {medal && ` · เหรียญ${medal.label}`}
                    </Badge>
                  </li>
                );
              })}
            </ul>
          )}

          {data.medals.length > 0 && (
            <div className="min-w-0 overflow-hidden rounded-xl border border-border [&_caption]:!m-0 [&_caption]:!px-3 [&_caption]:!py-2 [&_caption]:!text-sm [&_col:last-child]:!w-[20%] [&_table]:!border-spacing-y-0 [&_th]:[overflow-wrap:anywhere] [&_thead_th]:!bg-muted/60 [&_thead_th]:!py-2">
              <MedalTable rows={data.medals} label={event.teamLabel} />
            </div>
          )}

          {standings.length > 0 && (
            <section aria-labelledby="team-standings" className="grid gap-2">
              <h3 id="team-standings" className="text-sm font-semibold text-foreground">
                ตารางคะแนนของทีม
              </h3>
              <ul className="divide-y divide-border rounded-xl border border-border px-3 text-sm">
                {standings.map(
                  ({ entryId, divisionId, groupName, rank, points, needsManualTieBreak }) => (
                    <li
                      key={entryId}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 [overflow-wrap:anywhere]"
                    >
                      <span className="font-medium text-foreground">
                        {divisionLabel(divisionId)}
                        {groupName && ` · กลุ่ม ${groupName}`}
                      </span>
                      <StatusDotBadge status={needsManualTieBreak ? 'warning' : 'finished'}>
                        อันดับ {rank} · {points} คะแนน
                        {needsManualTieBreak && ' · รอตัดสินอันดับ'}
                      </StatusDotBadge>
                    </li>
                  ),
                )}
              </ul>
            </section>
          )}

          {!placements.length && !data.medals.length && !standings.length && (
            <EmptyPanel
              icon={Medal}
              title="ยังไม่มีอันดับและเหรียญรางวัลของทีม"
              description="เมื่อมีการประกาศผลทางการและสรุปอันดับ ข้อมูลจะแสดงที่นี่"
            />
          )}
        </CardContent>
      </section>
    </Card>
  );

  const quickShortcuts = [
    ...(hasOperations && team
      ? [
          {
            key: 'athletes',
            label: 'นักกีฬาและ E-ID',
            hint: 'ลงทะเบียน อัปโหลดรูป และเปิดบัตร QR',
            icon: IdCard,
            onClick: () => openOperation('athletes'),
          },
          {
            key: 'rosters',
            label: 'รายชื่อตามรุ่น',
            hint: `จัดตัวนักกีฬาลง ${data.entries.length || divisions.length} รายการ`,
            icon: Users,
            onClick: () => openOperation('rosters'),
          },
          {
            key: 'disputes',
            label: 'คำร้องคัดค้านผล',
            hint: 'ยื่นคำร้องและแนบหลักฐานภายใน 30 นาที',
            icon: Scale,
            onClick: () => openOperation('disputes'),
          },
          {
            key: 'certificates',
            label: 'เกียรติบัตร',
            hint: 'ตรวจสอบสถานะและดาวน์โหลดไฟล์ PDF',
            icon: FileBadge,
            onClick: () => openOperation('certificates'),
          },
        ]
      : []),
    {
      key: 'matches',
      label: 'ตารางและผลการแข่งขัน',
      hint: `${upcoming.length} แมตช์ในตาราง · ${results.length} ผลแข่ง`,
      icon: CalendarDays,
      onClick: () => openCenter('all'),
    },
    {
      key: 'sports',
      label: 'กีฬาและรุ่นที่เข้าร่วม',
      hint: `${sports.length} ชนิดกีฬา · ${divisions.length} รุ่น`,
      icon: Trophy,
      onClick: () => setView('sports'),
    },
    {
      key: 'placements',
      label: 'อันดับและเหรียญรางวัล',
      hint: totalMedals > 0 ? `รวม ${totalMedals} เหรียญรางวัล` : 'ดูอันดับและตารางคะแนน',
      icon: Medal,
      onClick: () => setView('placements'),
    },
    {
      key: 'preview',
      label: 'ดูตัวอย่างธีมงาน',
      hint: 'ดูธีมที่ผู้จัดงานตั้งค่า (อ่านอย่างเดียว)',
      icon: Palette,
      onClick: () => setView('preview'),
    },
  ];

  const headerActions =
    view === 'home' ? (
      <>
        {isPublic && (
          <ShadcnButton asChild variant="outline">
            <Link href={publicPath}>
              <ExternalLink size={16} aria-hidden="true" />
              ดูหน้าสาธารณะ
            </Link>
          </ShadcnButton>
        )}
        {hasOperations && team ? (
          <ShadcnButton type="button" variant="default" onClick={() => openOperation('athletes')}>
            <IdCard size={16} aria-hidden="true" />
            จัดการทีม
          </ShadcnButton>
        ) : (
          <ShadcnButton type="button" variant="default" onClick={() => openCenter('all')}>
            <CalendarDays size={16} aria-hidden="true" />
            ดูการแข่งขันของทีม
          </ShadcnButton>
        )}
      </>
    ) : view === 'match' ? (
      <ShadcnButton type="button" variant="outline" onClick={() => setView('matches')}>
        <ArrowLeft size={16} aria-hidden="true" />
        กลับรายการแข่งขัน
      </ShadcnButton>
    ) : undefined;

  const headingMeta =
    view === 'home' && team ? (
      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <span>{event.title}</span>
        {event.status === 'active' ? (
          <StatusDotBadge status={registrationClosed ? 'warning' : 'live'}>
            {registrationClosed ? 'ปิดรับลงทะเบียน' : 'เปิดใช้งาน'}
          </StatusDotBadge>
        ) : (
          <StatusDotBadge status="neutral">อ่านอย่างเดียว</StatusDotBadge>
        )}
      </div>
    ) : undefined;

  return (
    <ThemeScope
      className="min-h-dvh bg-background font-sans text-foreground [overflow-wrap:anywhere]"
      theme={{ preset: 'Athletic', mode: 'light' }}
    >
      <ControlPanelFrame
        platform={false}
        drawer={drawer}
        onDrawerChange={setDrawer}
        drawerTitle="เมนูผู้จัดการทีม"
        menuButtonLabel="เปิดเมนูผู้จัดการทีม"
        quickNavLabel="เมนูลัดผู้จัดการทีม"
        context={
          <>
            <p>{event.title}</p>
            <small>{team ? `ผู้จัดการทีม · ${team.name}` : 'ผู้จัดการทีม'}</small>
          </>
        }
        mobileLabel={team?.name ?? 'ผู้จัดการทีม'}
        drawerDescription={`ผู้จัดการทีม · ${event.title}`}
        topbarTitle={`ผู้จัดการทีม / ${event.title}`}
        scopeLabel={team ? `ทีมที่ดูแล: ${team.name}` : `ขอบเขตงาน: ${event.slug}`}
        selected={selectedNav}
        quickNavItems={quickNavItems}
        heading={viewMeta[view].title}
        headingRef={heading}
        subtitle={viewMeta[view].subtitle}
        headingMeta={headingMeta}
        headerActions={headerActions}
        breadcrumbs={breadcrumbs}
        navigation={(onSelect) => (
          <ControlPanelNavigation
            ariaLabel="เมนูผู้จัดการทีม"
            groups={navGroups}
            selected={selectedNav}
            onSelect={onSelect}
            switcher={sidebarTeamSwitcher}
            footer={
              <SidebarLogout>
                <LogOut size={15} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                <LogoutActions />
              </SidebarLogout>
            }
          />
        )}
      >
        {restricted && (
          <TeamAlert variant="warning">
            {restricted} · พื้นที่นี้เปิดให้อ่านอย่างเดียว
          </TeamAlert>
        )}

        {view === 'home' &&
          (team ? (
            <div className="grid min-w-0 gap-5">
              {/* Team Identity Card */}
              <Card className="border-border bg-card shadow-xs">
                <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <TeamCrest name={team.name} logoUrl={team.logoUrl} size="lg" highlighted />
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-accent-foreground">
                          ทีมที่ได้รับมอบหมาย
                        </span>
                        {!hasOperations && (
                          <StatusDotBadge status="neutral">
                            <LockKeyhole size={11} aria-hidden="true" />
                            อ่านอย่างเดียว
                          </StatusDotBadge>
                        )}
                      </div>
                      <h2 className="mt-0.5 text-xl font-bold leading-tight text-foreground sm:text-2xl">
                        {team.name}
                      </h2>
                      {(team.abbreviation || team.description) && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {[team.abbreviation, team.description].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {hasOperations && (
                      <ShadcnButton
                        type="button"
                        variant="default"
                        onClick={() => openOperation('athletes')}
                      >
                        จัดการทีม
                      </ShadcnButton>
                    )}
                    <ShadcnButton type="button" variant="outline" onClick={() => openCenter('all')}>
                      ดูการแข่งขันของทีม
                      <ArrowRight size={16} aria-hidden="true" />
                    </ShadcnButton>
                  </div>
                </CardContent>
              </Card>

              {competitionState}

              {!competitionState && (
                <>
                  {/* Unified 4-column KPI StatStrip matching Event Admin & Super Admin */}
                  <StatStrip
                    label="สรุปการแข่งขันของทีม"
                    items={[
                      {
                        key: 'matches',
                        label: 'แมตช์ของทีม',
                        value: matches.length,
                        caption: 'ทั้งหมดในงานนี้',
                        icon: Flag,
                        tone: 'default',
                        onClick: () => openCenter('all'),
                      },
                      {
                        key: 'upcoming',
                        label: 'แมตช์ในตาราง',
                        value: upcoming.length,
                        caption: liveCount > 0 ? `กำลังแข่งสด ${liveCount} แมตช์` : 'รอลงสนาม',
                        icon: CalendarDays,
                        tone: liveCount > 0 ? 'live' : upcoming.length > 0 ? 'finished' : 'default',
                        onClick: () => openCenter('upcoming'),
                      },
                      {
                        key: 'sports',
                        label: 'กีฬาของทีม',
                        value: sports.length,
                        caption: `${divisions.length} รุ่นการแข่งขัน`,
                        icon: Trophy,
                        tone: 'default',
                        onClick: () => setView('sports'),
                      },
                      {
                        key: 'medals',
                        label: 'เหรียญรางวัล',
                        value: totalMedals,
                        caption: medalRow
                          ? `ทอง ${medalRow.gold} · เงิน ${medalRow.silver} · ทองแดง ${medalRow.bronze}`
                          : 'รอประกาศผล',
                        icon: Medal,
                        tone: totalMedals > 0 ? 'warning' : 'default',
                        onClick: () => setView('placements'),
                      },
                    ]}
                  />

                  {/* Main 2-column Dashboard mirroring Event Admin */}
                  <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
                    {/* Left Column: Matches & Results */}
                    <div className="grid min-w-0 gap-5">
                      <section className="grid min-w-0 gap-3" aria-labelledby="team-upcoming">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h2 id="team-upcoming" className="text-base font-bold text-foreground">
                            แมตช์ถัดไปและกำลังแข่งขัน
                          </h2>
                          <ShadcnButton
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => openCenter('upcoming')}
                            className="text-accent-foreground"
                          >
                            ตารางทั้งหมด <ChevronRight size={16} aria-hidden="true" />
                          </ShadcnButton>
                        </div>

                        {featured ? (
                          <>
                            <TeamMatchCard
                              data={data}
                              match={featured}
                              featured
                              onOpen={() => openMatch(featured.id)}
                            />
                            {upcoming.length > 1 && (
                              <Card className="border-border bg-card">
                                <ul className="divide-y divide-border px-3 sm:px-4">
                                  {upcoming
                                    .filter(({ id }) => id !== featured.id)
                                    .slice(0, 3)
                                    .map((item) => (
                                      <li key={item.id} className="py-1.5">
                                        <ShadcnButton
                                          type="button"
                                          variant="ghost"
                                          onClick={() => openMatch(item.id)}
                                          className="h-auto w-full justify-between gap-2 whitespace-normal px-1.5 py-2 text-left"
                                        >
                                          <span className="flex min-w-0 flex-1 items-center gap-2.5">
                                            <span className="flex shrink-0 gap-1">
                                              {[item.homeId, item.awayId].map((id, slot) => (
                                                <TeamCrest
                                                  key={slot}
                                                  {...matchTeamIdentity(data, id)}
                                                  size="sm"
                                                />
                                              ))}
                                            </span>
                                            <span className="min-w-0 text-sm font-medium text-foreground [overflow-wrap:anywhere]">
                                              {teamMatchLabel(item)} ·{' '}
                                              {divisionLabel(item.divisionId)}
                                            </span>
                                          </span>
                                          <span className="shrink-0 text-xs text-muted-foreground">
                                            {matchStatusLabels[item.matchStatus]}
                                          </span>
                                          <ChevronRight
                                            size={16}
                                            aria-hidden="true"
                                            className="shrink-0 text-muted-foreground"
                                          />
                                        </ShadcnButton>
                                      </li>
                                    ))}
                                </ul>
                              </Card>
                            )}
                          </>
                        ) : (
                          <EmptyPanel
                            icon={CalendarDays}
                            title="ยังไม่มีแมตช์ในตารางแข่งขันของทีม"
                            description="เมื่อผู้จัดงานเผยแพร่ตารางแข่ง แมตช์ถัดไปจะปรากฏที่นี่"
                          />
                        )}
                      </section>

                      <section className="grid min-w-0 gap-3" aria-labelledby="team-recent">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h2 id="team-recent" className="text-base font-bold text-foreground">
                            ผลการแข่งขันล่าสุด
                          </h2>
                          <ShadcnButton
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => openCenter('results')}
                            className="text-accent-foreground"
                          >
                            ผลทั้งหมด <ChevronRight size={16} aria-hidden="true" />
                          </ShadcnButton>
                        </div>
                        {recent.length ? (
                          <div className="grid gap-3">
                            {recent.map((item) => (
                              <TeamMatchCard
                                key={item.id}
                                data={data}
                                match={item}
                                onOpen={() => openMatch(item.id)}
                              />
                            ))}
                          </div>
                        ) : (
                          <EmptyPanel
                            icon={Trophy}
                            title="ยังไม่มีแมตช์ที่จบการแข่งขัน"
                            description="ผลการแข่งขันของทีมที่จบแล้วจะแสดงที่นี่โดยอัตโนมัติ"
                          />
                        )}
                      </section>
                    </div>

                    {/* Right Column: Quick Workflow Shortcuts + Sports & Placements */}
                    <div className="grid min-w-0 gap-5">
                      <Card>
                        <CardHeader className="pb-3">
                          <CardTitle className="flex items-center gap-2 text-base">
                            <Zap
                              size={17}
                              aria-hidden="true"
                              className="text-accent-foreground"
                            />
                            ทางลัดจัดการทีม
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-1.5 pt-0">
                          {quickShortcuts.map(({ key, label, hint, icon: Icon, onClick }) => (
                            <ShadcnButton
                              key={key}
                              type="button"
                              variant="ghost"
                              onClick={onClick}
                              className="group h-auto min-h-[54px] w-full justify-between gap-3 rounded-xl px-2.5 py-2 text-left font-normal hover:bg-muted/50"
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-foreground/80 group-hover:bg-card group-hover:text-accent-foreground">
                                  <Icon size={17} aria-hidden="true" />
                                </span>
                                <div className="grid min-w-0">
                                  <strong className="truncate text-sm font-semibold text-foreground">
                                    {label}
                                  </strong>
                                  <small className="truncate text-xs text-muted-foreground">
                                    {hint}
                                  </small>
                                </div>
                              </div>
                              <ArrowRight
                                size={15}
                                aria-hidden="true"
                                className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                              />
                            </ShadcnButton>
                          ))}
                        </CardContent>
                      </Card>

                      {sportsCard}
                      {placementsCard}
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <EmptyPanel
              icon={Users}
              title="ยังไม่มีทีมที่ได้รับมอบหมาย"
              description="ติดต่อผู้ดูแลงานกีฬาเพื่อผูกสิทธิ์ทีมของคุณกับบัญชีนี้"
            />
          ))}

        {isOperationView(view) && (
          <div className="grid min-w-0 gap-4">
            {renderOperations
              ? renderOperations({
                  tab: view,
                  onTabChange: (next) => setView(next),
                  initialDisputeMatchId: disputeMatchId,
                  clearInitialDisputeMatchId: () => setDisputeMatchId(undefined),
                })
              : operations}
          </div>
        )}

        {view === 'matches' &&
          (competitionState || (
            <div className="grid min-w-0 gap-5">
              <Tabs value={filter} onValueChange={setFilter}>
                <TabsList
                  aria-label="กรองการแข่งขัน"
                  className="grid w-full min-w-0 grid-cols-3 rounded-xl border border-border bg-card p-1 sm:inline-grid sm:w-auto"
                >
                  {filters.map(({ value, label }) => (
                    <TabsTrigger
                      key={value}
                      value={value}
                      className="min-h-11 min-w-0 whitespace-normal rounded-lg px-2 text-xs font-semibold sm:px-5 sm:text-sm"
                    >
                      {label} ({filterCounts[value]})
                    </TabsTrigger>
                  ))}
                </TabsList>
                {filters.map(({ value }) => (
                  <TabsContent
                    key={value}
                    value={value}
                    className="mt-4 grid min-w-0 gap-6 data-[state=inactive]:hidden"
                  >
                    {matchGroups
                      .filter((group) => value === 'all' || value === group.value)
                      .map(({ title, rows }) => (
                        <section key={title} className="grid min-w-0 gap-3" aria-label={title}>
                          <div className="flex items-center justify-between gap-2">
                            <h2 className="text-base font-bold text-foreground">{title}</h2>
                            <span className="text-xs font-medium text-muted-foreground">
                              {rows.length} รายการ
                            </span>
                          </div>
                          {rows.length ? (
                            <div className="grid min-w-0 items-start gap-3 md:grid-cols-2 xl:grid-cols-3">
                              {rows.map((item) => (
                                <TeamMatchCard
                                  key={item.id}
                                  data={data}
                                  match={item}
                                  onOpen={() => openMatch(item.id)}
                                />
                              ))}
                            </div>
                          ) : (
                            <EmptyPanel
                              icon={CalendarDays}
                              title={`ยังไม่มีรายการใน${title}`}
                            />
                          )}
                        </section>
                      ))}
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          ))}

        {view === 'match' && (
          <div className="grid max-w-4xl gap-4">
            {competitionState ||
              (match ? (
                <>
                  <TeamMatchCard data={data} match={match} detail />
                  <Card className="flex flex-wrap items-center justify-between gap-3 border-border bg-card p-4">
                    <p className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                      <LockKeyhole size={16} aria-hidden="true" />
                      ข้อมูลผลคะแนนเปิดให้อ่านอย่างเดียว
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {hasOperations &&
                        event.status === 'active' &&
                        match.resultStatus === 'verified' && (
                          <ShadcnButton
                            type="button"
                            variant="outline"
                            onClick={() => openOperation('disputes', match.id)}
                          >
                            <Scale size={15} aria-hidden="true" />
                            ยื่นคำร้องคัดค้านผล
                          </ShadcnButton>
                        )}
                      {isPublic && (
                        <ShadcnButton asChild variant="outline">
                          <Link href={`${publicPath}/matches/${encodeURIComponent(match.id)}`}>
                            ดูผลสาธารณะ <ExternalLink size={15} aria-hidden="true" />
                          </Link>
                        </ShadcnButton>
                      )}
                    </div>
                  </Card>
                </>
              ) : (
                <EmptyPanel
                  icon={CalendarDays}
                  title="ไม่พบแมตช์ของทีม"
                  action={
                    <ShadcnButton
                      type="button"
                      variant="outline"
                      onClick={() => setView('matches')}
                    >
                      กลับรายการแข่งขันของทีม
                    </ShadcnButton>
                  }
                />
              ))}
          </div>
        )}

        {view === 'sports' && (
          <div className="grid max-w-4xl gap-4">{competitionState || sportsCard}</div>
        )}

        {view === 'placements' && (
          <div className="grid max-w-4xl gap-4">{competitionState || placementsCard}</div>
        )}

        {view === 'preview' && (
          <div className="grid max-w-5xl gap-4">
            <Card className="overflow-hidden border-border bg-card">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-4 sm:px-6">
                <p className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Palette size={17} className="text-accent-foreground" aria-hidden="true" />
                  {isPublic ? 'ธีมที่เผยแพร่ของงาน' : 'ธีมที่บันทึกของงาน'}
                </p>
                <StatusDotBadge status="neutral">
                  <LockKeyhole size={12} aria-hidden="true" />
                  อ่านอย่างเดียว
                </StatusDotBadge>
              </div>
              <ThemeScope
                className="rounded-none border-0 bg-background p-4 font-sans text-foreground sm:p-6"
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
                    {isPublic && (
                      <ShadcnButton asChild variant="default">
                        <Link href={`${publicPath}/schedule`}>ดูตารางการแข่งขัน</Link>
                      </ShadcnButton>
                    )}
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
          </div>
        )}
      </ControlPanelFrame>
    </ThemeScope>
  );
}
