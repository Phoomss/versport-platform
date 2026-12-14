import Link from 'next/link';
import {
  Award,
  CalendarClock,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  ExternalLink,
  FileBadge,
  FileSpreadsheet,
  GitBranch,
  History,
  IdCard,
  Images,
  Layers,
  MapPin,
  Medal,
  Newspaper,
  Palette,
  Scale,
  ShieldCheck,
  UserCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthMode } from '../auth/provider';
import type { ManagementData } from '../contracts';
import { Button, StatusChip } from '../primitives';
import { adminSections, eventPath } from '../routes';
import { Action, dateLabel, Empty, Notice } from '../ui';

const statusLabels = {
  draft: 'ฉบับร่าง',
  active: 'Active',
  pending: 'รออนุมัติ',
  suspended: 'ระงับ',
  archived: 'Archived',
} as const;

const statusTones = {
  draft: 'neutral',
  active: 'live',
  pending: 'warning',
  suspended: 'danger',
  archived: 'finished',
} as const;

const availableSetup = new Set([
  'sports',
  'divisions',
  'teams',
  'venues',
  'members',
  'schedule',
  'bracket',
  'results',
  'placements',
]);

const sectionMeta: Record<string, { icon: LucideIcon; hint: string }> = {
  sports: { icon: Medal, hint: 'เพิ่มและตั้งค่าชนิดกีฬา' },
  divisions: { icon: Layers, hint: 'กำหนดรุ่น กติกา และคะแนน' },
  teams: { icon: Users, hint: 'จัดการทีมและรายการสมัคร' },
  venues: { icon: MapPin, hint: 'สนามแข่งขัน แผนที่ และ QR' },
  schedule: { icon: CalendarDays, hint: 'จัดวัน เวลา และสนามแมตช์' },
  bracket: { icon: GitBranch, hint: 'วางสายแพ้คัดออกและ Bye' },
  results: { icon: ClipboardCheck, hint: 'ตรวจรับรองและประกาศผล' },
  placements: { icon: Award, hint: 'บันทึกอันดับและตารางเหรียญ' },
  members: { icon: ShieldCheck, hint: 'เพิ่มผู้บันทึกคะแนนและสิทธิ์' },
};

const sameDay = (value: string | null, now: Date) => {
  if (!value) return false;
  const formatter = new Intl.DateTimeFormat('en-CA', {
    dateStyle: 'short',
    timeZone: 'Asia/Bangkok',
  });
  return formatter.format(new Date(value)) === formatter.format(now);
};

export function Dashboard({ data }: { data: ManagementData }) {
  const mode = useAuthMode();
  const { event } = data;
  const manage = eventPath(event.slug, '/manage');
  const now = new Date();
  const today = data.matches.filter(
    (match) => match.matchStatus !== 'cancelled' && sameDay(match.startsAt, now),
  );
  const pending = data.matches.filter((match) => match.resultStatus === 'submitted');
  const teamName = (id: string) =>
    data.teams.find((team) => team.id === id)?.name ?? 'รอคู่แข่งขัน';

  const metrics: {
    label: string;
    count: number;
    href: string;
    icon: LucideIcon;
    tone: string;
  }[] = [
    {
      label: 'ชนิดกีฬา',
      count: data.sports.filter((sport) => sport.active).length,
      href: `${manage}/sports`,
      icon: Medal,
      tone: 'all',
    },
    {
      label: 'ทีม',
      count: data.teams.length,
      href: `${manage}/teams`,
      icon: Users,
      tone: 'all',
    },
    {
      label: 'แมตช์วันนี้',
      count: today.length,
      href: `${manage}/schedule`,
      icon: CalendarDays,
      tone: today.length > 0 ? 'live' : 'neutral',
    },
    {
      label: 'รอตรวจผล',
      count: pending.length,
      href: `${manage}/results`,
      icon: ClipboardCheck,
      tone: pending.length > 0 ? 'warning' : 'neutral',
    },
  ];

  const setupSteps = [
    {
      label: 'อัตลักษณ์งาน',
      complete: Boolean(event.title && event.institution && event.teamLabel),
      href: `${manage}/theme`,
    },
    {
      label: 'สนามแข่งขัน',
      complete: data.venues.length > 0,
      href: `${manage}/venues`,
    },
    {
      label: 'ชนิดกีฬาและรุ่น',
      complete: Boolean(data.sports.length && data.divisions.length),
      href: `${manage}/sports`,
    },
    {
      label: 'ทีมและรายการสมัคร',
      complete: data.teams.length > 0,
      href: `${manage}/teams`,
    },
    {
      label: 'ประกาศข่าว',
      complete: data.news.some((item) => item.status === 'published'),
      href: `${manage}/news`,
    },
  ] as const;

  const readyCount = setupSteps.filter((step) => step.complete).length;
  const readyPct = Math.round((readyCount / setupSteps.length) * 100);

  return (
    <>
      <div className="vs-ea-identity">
        <span>{event.institution}</span>
        {event.startsAt && <span>{dateLabel(event.startsAt, 'long')}</span>}
        <StatusChip status={statusTones[event.status]}>{statusLabels[event.status]}</StatusChip>
      </div>

      <dl className="vs-ea-metrics">
        {metrics.map(({ label, count, href, icon: Icon, tone }) => (
          <Link key={label} href={href} className="vs-card vs-ea-metric-link" data-tone={tone}>
            <div className="vs-kpi-head">
              <dt>{label}</dt>
              <Icon size={18} aria-hidden="true" />
            </div>
            <dd>{count}</dd>
          </Link>
        ))}
      </dl>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>เตรียมความพร้อมของงาน</CardTitle>
            <CardDescription>
              พร้อมแล้ว {readyCount} จาก {setupSteps.length} ขั้นตอน ({readyPct}%)
            </CardDescription>
          </div>
          <div className="vs-progress-track" aria-hidden="true">
            <div className="vs-progress-fill" style={{ width: `${readyPct}%` }} />
          </div>
        </CardHeader>
        <CardContent className="grid gap-4">
          <ul className="vs-ea-checklist vs-ea-checklist-grid">
            {setupSteps.map(({ label, complete, href }) => (
              <li key={label}>
                <Link href={href} className="vs-checklist-link">
                  <span>{label}</span>
                  <span className="vs-checklist-right">
                    <StatusChip status={complete ? 'live' : 'warning'}>
                      {complete ? 'พร้อมแล้ว' : 'รอข้อมูล'}
                    </StatusChip>
                    <ChevronRight size={16} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-2.5">
            <Action href={manage + '/theme'} primary>
              <Palette size={17} aria-hidden="true" />
              เปิด Theme Studio
            </Action>
            {event.visibility === 'public' && ['active', 'archived'].includes(event.status) ? (
              <Action href={eventPath(event.slug)}>
                <ExternalLink size={17} aria-hidden="true" />
                ดูหน้าสาธารณะ
              </Action>
            ) : (
              <span className="text-sm text-muted-foreground">งานนี้ยังไม่เปิดหน้าสาธารณะ</span>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <CardTitle>งานที่ต้องตรวจ</CardTitle>
          {pending.length > 0 && (
            <Action href={manage + '/results'}>ดูทั้งหมด ({pending.length})</Action>
          )}
        </CardHeader>
        <CardContent>
          {pending.length ? (
            <ul className="vs-ea-pending-list">
              {pending.map((match) => (
                <li key={match.id}>
                  <Link
                    href={`${manage}/results/${encodeURIComponent(match.id)}`}
                    className="vs-pending-row"
                  >
                    <div>
                      <strong>
                        {teamName(match.homeId)} — {teamName(match.awayId)}
                      </strong>
                      <small>
                        {match.round} · {match.scoreDisplay ?? 'รอคะแนน'}
                      </small>
                    </div>
                    <span className="vs-checklist-right">
                      <StatusChip status="submitted">รอตรวจผล</StatusChip>
                      <ChevronRight size={16} aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>ไม่มีผลที่รอตรวจสอบ</Empty>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>จัดการข้อมูลและการแข่งขัน</CardTitle>
            <CardDescription>
              บันทึกอันดับแล้ว {new Set(data.placements.map(({ divisionId }) => divisionId)).size} รุ่น
            </CardDescription>
          </div>
          <Action href={manage + '/news'}>
            <Newspaper size={17} aria-hidden="true" />
            ข่าวสาร
          </Action>
        </CardHeader>
        <CardContent className="grid gap-3">
          {mode !== 'real' && <Notice>การจัดการการแข่งขันฉบับเต็มอยู่ในชุดถัดไป</Notice>}
          <div className="vs-ea-feature-actions">
            {Object.entries(adminSections)
              .filter(([key]) => key !== 'news' && key !== 'theme')
              .map(([key, [, label]]) => {
                const meta = sectionMeta[key];
                const Icon = meta?.icon;
                return availableSetup.has(key) ? (
                  <Link key={key} href={`${manage}/${key}`} className="vs-feature-tile">
                    {Icon && (
                      <span className="vs-feature-tile-icon" aria-hidden="true">
                        <Icon size={18} />
                      </span>
                    )}
                    <span className="vs-feature-tile-body">
                      <strong>{label}</strong>
                      {meta?.hint && <small>{meta.hint}</small>}
                    </span>
                  </Link>
                ) : (
                  <Button key={key} disabled>
                    {label}
                  </Button>
                );
              })}
          </div>
        </CardContent>
      </Card>

      {mode === 'real' && (
        <Card>
          <CardHeader>
            <CardTitle>เครื่องมือขั้นสูง เอกสาร และประวัติ</CardTitle>
            <CardDescription>
              จัดตารางอัตโนมัติ ตรวจนักกีฬา E-ID คำประท้วง เกียรติบัตร และรายงาน
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="vs-ea-feature-actions">
              {(
                [
                  ['auto-schedule', 'จัดตารางอัตโนมัติ', 'Preview / Commit และตารางคะแนน', CalendarClock],
                  ['athletes', 'นักกีฬาและ E-ID', 'รับรองนักกีฬาและออกบัตร QR', IdCard],
                  ['checkin', 'เช็กชื่อข้างสนาม', 'สแกน QR E-ID หรือเช็กชื่อมือ', UserCheck],
                  ['disputes', 'คำประท้วงผล', 'ตรวจหลักฐานและบันทึกคำตัดสิน', Scale],
                  ['certificates', 'เกียรติบัตร E-Cert', 'ออก ดาวน์โหลด และเพิกถอน PDF', FileBadge],
                  ['exports', 'ส่งออกรายงาน', 'สร้างรายงานทางการ XLSX / PDF', FileSpreadsheet],
                  ['media', 'คลังสื่อ', 'อัปโหลดและจัดการภาพงานกีฬา', Images],
                  ['audit-logs', 'บันทึกเหตุการณ์', 'ตรวจสอบประวัติการแก้ไขทั้งหมด', History],
                ] as const
              ).map(([key, label, hint, Icon]) => (
                <Link key={key} href={`${manage}/${key}`} className="vs-feature-tile">
                  <span className="vs-feature-tile-icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <span className="vs-feature-tile-body">
                    <strong>{label}</strong>
                    <small>{hint}</small>
                  </span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
