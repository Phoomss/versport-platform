'use client';

import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileBadge,
  FileSearch,
  FileSpreadsheet,
  GitBranch,
  History,
  IdCard,
  Images,
  Medal,
  Megaphone,
  Palette,
  Scale,
  ShieldCheck,
  Trophy,
  UserCheck,
  Users,
  Zap,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthMode } from '../auth/provider';
import { EmptyPanel, StatStrip, StatusDotBadge } from '../control-ui';
import type { ManagementData, SportEvent } from '../contracts';
import { eventPath } from '../routes';
import { Action, dateLabel, Notice } from '../ui';

export const eventStatusLabels = {
  draft: 'ฉบับร่าง',
  active: 'Active',
  pending: 'รออนุมัติ',
  suspended: 'ระงับ',
  archived: 'Archived',
} as const;

export const eventStatusTones = {
  draft: 'neutral',
  active: 'live',
  pending: 'warning',
  suspended: 'danger',
  archived: 'finished',
} as const;

export function DashboardHeaderMeta({ event }: { event: SportEvent }) {
  return (
    <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
      <span>{event.institution}</span>
      {event.startsAt && <span>· {dateLabel(event.startsAt, 'long')}</span>}
      <StatusDotBadge status={eventStatusTones[event.status]}>
        {eventStatusLabels[event.status]}
      </StatusDotBadge>
    </div>
  );
}

export function DashboardHeaderActions({ event }: { event: SportEvent }) {
  const manage = eventPath(event.slug, '/manage');
  return (
    <>
      {event.visibility === 'public' && ['active', 'archived'].includes(event.status) && (
        <Action href={eventPath(event.slug)}>
          <ExternalLink size={16} aria-hidden="true" />
          ดูหน้าสาธารณะ
        </Action>
      )}
      <Action href={`${manage}/theme`} primary>
        <Palette size={16} aria-hidden="true" />
        เปิด Theme Studio
      </Action>
    </>
  );
}

const sameDay = (value: string | null, now: Date) => {
  if (!value) return false;
  const formatter = new Intl.DateTimeFormat('en-CA', {
    dateStyle: 'short',
    timeZone: 'Asia/Bangkok',
  });
  return formatter.format(new Date(value)) === formatter.format(now);
};

export function Dashboard({
  data,
  headerManaged = false,
}: {
  data: ManagementData;
  headerManaged?: boolean;
}) {
  const mode = useAuthMode();
  const { event } = data;
  const manage = eventPath(event.slug, '/manage');
  const now = new Date();
  const today = data.matches.filter(
    (match) => match.matchStatus !== 'cancelled' && sameDay(match.startsAt, now),
  );
  const pending = data.matches.filter((match) => match.resultStatus === 'submitted');
  const teamName = (id: string) => data.teams.find((team) => team.id === id)?.name ?? 'รอคู่แข่งขัน';

  const setupSteps = [
    {
      label: 'อัตลักษณ์งาน',
      description: 'ตั้งค่าโลโก้ สีประจำงาน และแบนเนอร์',
      complete: Boolean(event.title && event.institution && event.teamLabel),
      href: `${manage}/theme`,
    },
    {
      label: 'สนามแข่งขัน',
      description: 'กำหนดสนามและจุดแข่งขัน',
      complete: data.venues.length > 0,
      href: `${manage}/venues`,
    },
    {
      label: 'ชนิดกีฬาและรุ่น',
      description: 'ตั้งค่าชนิดกีฬาและรุ่นการแข่งขัน',
      complete: Boolean(data.sports.length && data.divisions.length),
      href: `${manage}/sports`,
    },
    {
      label: 'ทีมและรายการสมัคร',
      description: 'รับสมัครและตรวจสอบข้อมูลทีม',
      complete: data.teams.length > 0,
      href: `${manage}/teams`,
    },
    {
      label: 'ประกาศข่าว',
      description: 'เผยแพร่ประกาศและข่าวสารสำคัญของงาน',
      complete: data.news.some((item) => item.status === 'published'),
      href: `${manage}/news`,
    },
  ] as const;

  const readyCount = setupSteps.filter((step) => step.complete).length;
  const readyPct = Math.round((readyCount / setupSteps.length) * 100);

  const quickShortcuts = [
    { label: 'จัดการข้อมูลกีฬา', hint: 'ชนิดกีฬาและรุ่น', href: `${manage}/sports`, icon: Trophy },
    { label: 'จัดการทีมแข่งขัน', hint: 'ทีมและผู้สมัคร', href: `${manage}/teams`, icon: Users },
    {
      label: 'จัดตารางการแข่งขัน',
      hint: 'วัน เวลา และสนาม',
      href: `${manage}/schedule`,
      icon: CalendarDays,
    },
    { label: 'สร้างสายการแข่งขัน', hint: 'สายแข่งและจับคู่', href: `${manage}/bracket`, icon: GitBranch },
    {
      label: 'ตรวจรับรองผลการแข่งขัน',
      hint: 'อนุมัติผลคะแนน',
      href: `${manage}/results`,
      icon: ClipboardCheck,
    },
    { label: 'ประกาศข่าวสาร', hint: 'จัดการข่าวและประกาศ', href: `${manage}/news`, icon: Megaphone },
    {
      label: 'อันดับและเหรียญรางวัล',
      hint: `บันทึกแล้ว ${new Set(data.placements.map((p) => p.divisionId)).size} รุ่น`,
      href: `${manage}/placements`,
      icon: Award,
    },
    {
      label: 'สมาชิกและสิทธิ์',
      hint: 'เจ้าหน้าที่และผู้บันทึกคะแนน',
      href: `${manage}/members`,
      icon: ShieldCheck,
    },
  ] as const;

  const advancedShortcuts = [
    ['auto-schedule', 'จัดตารางอัตโนมัติ', 'Preview / Commit และตารางคะแนน', CalendarClock],
    ['athletes', 'นักกีฬาและ E-ID', 'รับรองนักกีฬาและออกบัตร QR', IdCard],
    ['checkin', 'เช็กชื่อข้างสนาม', 'สแกน QR E-ID หรือเช็กชื่อมือ', UserCheck],
    ['disputes', 'คำประท้วงผล', 'ตรวจหลักฐานและบันทึกคำตัดสิน', Scale],
    ['certificates', 'เกียรติบัตร E-Cert', 'ออก ดาวน์โหลด และเพิกถอน PDF', FileBadge],
    ['exports', 'ส่งออกรายงาน', 'สร้างรายงานทางการ XLSX / PDF', FileSpreadsheet],
    ['media', 'คลังสื่อ', 'อัปโหลดและจัดการภาพงานกีฬา', Images],
    ['audit-logs', 'บันทึกเหตุการณ์', 'ตรวจสอบประวัติการแก้ไขทั้งหมด', History],
  ] as const;

  return (
    <>
      {!headerManaged && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <DashboardHeaderMeta event={event} />
          <div className="flex flex-wrap items-center gap-2">
            <DashboardHeaderActions event={event} />
          </div>
        </div>
      )}

      <StatStrip
        label="สรุปข้อมูลภาพรวมงานกีฬา"
        items={[
          {
            key: 'sports',
            label: 'ชนิดกีฬา',
            value: data.sports.filter((sport) => sport.active).length,
            caption: 'ลงทะเบียนแล้ว',
            icon: Medal,
            tone: 'default',
            href: `${manage}/sports`,
          },
          {
            key: 'teams',
            label: 'ทีม',
            value: data.teams.length,
            caption: 'ทีมที่เข้าร่วม',
            icon: Users,
            tone: 'default',
            href: `${manage}/teams`,
          },
          {
            key: 'today',
            label: 'แมตช์วันนี้',
            value: today.length,
            caption: today.length > 0 ? 'กำลังดำเนินการ' : 'รอการแข่งขัน',
            icon: CalendarDays,
            tone: today.length > 0 ? 'live' : 'default',
            href: `${manage}/schedule`,
          },
          {
            key: 'pending',
            label: 'รอตรวจผล',
            value: pending.length,
            caption: pending.length > 0 ? 'รอตรวจสอบ' : 'รออนุมัติ',
            icon: ClipboardCheck,
            tone: pending.length > 0 ? 'warning' : 'default',
            href: `${manage}/results`,
          },
        ]}
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
        {/* Left Main Column */}
        <div className="grid gap-5">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>เตรียมความพร้อมของงาน</CardTitle>
                <span className="text-xs font-semibold text-[var(--color-status-live-fg)]">
                  พร้อมแล้ว {readyCount} จาก {setupSteps.length} ขั้นตอน ({readyPct}%)
                </span>
              </div>
              <div
                className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-accent-foreground transition-all duration-300"
                  style={{ width: `${readyPct}%` }}
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ul className="divide-y divide-border">
                {setupSteps.map(({ label, description, complete, href }) => (
                  <li key={label}>
                    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-muted/25 sm:px-6">
                      <Link
                        href={href}
                        className="flex min-h-[44px] min-w-0 flex-1 items-start gap-3"
                      >
                        {complete ? (
                          <CheckCircle2
                            size={20}
                            aria-hidden="true"
                            className="mt-0.5 shrink-0 text-[var(--color-status-live-fg)]"
                          />
                        ) : (
                          <AlertCircle
                            size={20}
                            aria-hidden="true"
                            className="mt-0.5 shrink-0 text-[var(--color-status-warning-fg)]"
                          />
                        )}
                        <div className="grid min-w-0 gap-0.5">
                          <span className="flex flex-wrap items-center gap-2">
                            <strong className="text-sm font-semibold text-foreground">
                              {label}
                            </strong>
                            <StatusDotBadge status={complete ? 'live' : 'warning'}>
                              {complete ? 'พร้อมแล้ว' : 'รอข้อมูล'}
                            </StatusDotBadge>
                          </span>
                          <span className="text-xs text-muted-foreground">{description}</span>
                        </div>
                      </Link>
                      {!complete ? (
                        <Link
                          href={href}
                          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground shadow-xs transition-colors hover:bg-accent/70"
                        >
                          ตั้งค่า
                          <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      ) : (
                        <Link
                          href={href}
                          aria-label={`จัดการ ${label}`}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                        >
                          <ChevronRight size={16} aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
              <CardTitle>งานที่ต้องตรวจ</CardTitle>
              <span className="text-xs font-medium text-muted-foreground">
                {pending.length} รายการ
              </span>
            </CardHeader>
            <CardContent>
              {pending.length ? (
                <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
                  {pending.map((match) => (
                    <li key={match.id}>
                      <Link
                        href={`${manage}/results/${encodeURIComponent(match.id)}`}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted/35"
                      >
                        <div className="grid gap-0.5">
                          <strong className="text-sm font-semibold text-foreground">
                            {teamName(match.homeId)} — {teamName(match.awayId)}
                          </strong>
                          <small className="text-xs text-muted-foreground">
                            {match.round} · {match.scoreDisplay ?? 'รอคะแนน'}
                          </small>
                        </div>
                        <span className="inline-flex items-center gap-2">
                          <StatusDotBadge status="submitted">รอตรวจผล</StatusDotBadge>
                          <ChevronRight
                            size={16}
                            aria-hidden="true"
                            className="text-muted-foreground"
                          />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyPanel
                  icon={FileSearch}
                  title="ไม่มีผลการแข่งขันที่รอตรวจสอบ"
                  description="เมื่อผู้บันทึกผลบันทึกคะแนน รายการจะปรากฏที่นี่"
                />
              )}
            </CardContent>
          </Card>

          {mode === 'real' && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>เครื่องมือขั้นสูง เอกสาร และประวัติ</CardTitle>
                <p className="text-xs text-muted-foreground">
                  จัดตารางอัตโนมัติ ตรวจนักกีฬา E-ID คำประท้วง เกียรติบัตร และรายงานทางการ
                </p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {advancedShortcuts.map(([key, label, hint, Icon]) => (
                    <Link
                      key={key}
                      href={`${manage}/${key}`}
                      className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-background/50 p-3 transition-all hover:border-foreground/20 hover:bg-card hover:shadow-xs"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-accent-foreground">
                          <Icon size={17} aria-hidden="true" />
                        </span>
                        <div className="grid min-w-0">
                          <strong className="truncate text-sm font-semibold text-foreground">
                            {label}
                          </strong>
                          <small className="truncate text-xs text-muted-foreground">{hint}</small>
                        </div>
                      </div>
                      <ArrowRight
                        size={15}
                        aria-hidden="true"
                        className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                      />
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Side Rail: Quick Actions */}
        <div className="grid gap-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Zap size={17} aria-hidden="true" className="text-accent-foreground" />
                ทางลัดจัดการงาน
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-1.5 pt-0">
              {mode !== 'real' && <Notice>การจัดการการแข่งขันฉบับเต็มอยู่ในชุดถัดไป</Notice>}
              {quickShortcuts.map(({ label, hint, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex min-h-[54px] items-center justify-between gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-muted/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-foreground/80 group-hover:bg-card group-hover:text-accent-foreground">
                      <Icon size={17} aria-hidden="true" />
                    </span>
                    <div className="grid min-w-0">
                      <strong className="truncate text-sm font-semibold text-foreground">
                        {label}
                      </strong>
                      <small className="truncate text-xs text-muted-foreground">{hint}</small>
                    </div>
                  </div>
                  <ArrowRight
                    size={15}
                    aria-hidden="true"
                    className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                  />
                </Link>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
