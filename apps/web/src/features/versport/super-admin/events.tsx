'use client';

import { ShadcnTextarea as Textarea } from '@/components/ui/textarea';

import { ShadcnButton } from '@/components/ui/button';

import Link from 'next/link';
import {
  Archive,
  ArrowRight,
  Building2,
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  FileDown,
  FileEdit,
  Globe,
  Layers,
  Lock,
  MapPin,
  Palette,
  PauseCircle,
  Plus,
  Settings,
  Sparkles,
  Tag,
  Trophy,
  UserCog,
  Users,
  Wand2,
} from 'lucide-react';
import { useRef, useState, type FormEvent, type ReactElement } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthMode } from '../auth/provider';
import {
  EmptyPanel,
  SearchField,
  StatStrip,
  StatusDotBadge,
  TableCard,
  TableFooter,
  TableToolbar,
} from '../control-ui';
import { Button, FormField, Input, Select } from '../primitives';
import { eventPath as tenantEventPath } from '../routes';
import { Action, dateLabel, ErrorNotice, Notice } from '../ui';
import {
  mockEventTransitions,
  PlatformError,
  realEventTransitions,
  type EventStatus,
  type PlatformEvent,
  type PlatformSnapshot,
  type SuperAdminAdapter,
} from './contracts';
import { ConfirmChange, formText, usePlatformSubmission, useRecordList } from './controls';

const eventsPath = '/super-admin/events';
const eventPath = (id: string) => `${eventsPath}/${encodeURIComponent(id)}`;
const statusLabels: Record<EventStatus, string> = {
  draft: 'Draft',
  pending: 'Pending',
  active: 'Active',
  suspended: 'Suspended',
  archived: 'Archived',
};
const statusThaiLabels: Record<EventStatus, string> = {
  draft: 'ฉบับร่าง',
  pending: 'รออนุมัติ',
  active: 'เปิดใช้งาน',
  suspended: 'ถูกระงับ',
  archived: 'เก็บถาวร',
};
const eventStatusTones: Record<
  EventStatus,
  'neutral' | 'warning' | 'live' | 'danger' | 'finished'
> = {
  draft: 'neutral',
  pending: 'warning',
  active: 'live',
  suspended: 'danger',
  archived: 'finished',
};
const visibilityLabel = (event: PlatformEvent) => (event.isPublic ? 'สาธารณะ' : 'ภายใน');
const quantity = (event: PlatformEvent) =>
  [
    ['สนาม', event.counts.venues],
    ['กีฬา', event.counts.sports],
    ['รุ่นการแข่งขัน', event.counts.divisions],
    ['ทีม', event.counts.teams],
    ['แมตช์', event.counts.matches],
  ] as const;

const teamLabelPresets = ['ทีม', 'คณะสี', 'โรงเรียน', 'สโมสร', 'คณะ'] as const;

function administrators(data: PlatformSnapshot, eventId: string) {
  return data.users.filter((user) =>
    user.memberships.some(
      (member) => member.eventId === eventId && member.role === 'event_admin' && member.isActive,
    ),
  );
}

function dateRangeLabel(start?: string | null, end?: string | null) {
  if (!start && !end) return 'ยังไม่กำหนดวันจัดงาน';
  if (start && end) return `${dateLabel(start)} – ${dateLabel(end)}`;
  if (start) return `เริ่ม ${dateLabel(start)}`;
  return `ถึง ${dateLabel(end ?? null)}`;
}

function suggestSlug(name: string) {
  return name
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

function durationDays(start: string, end: string) {
  if (!start || !end) return null;
  const s = Date.parse(start);
  const e = Date.parse(end);
  if (Number.isNaN(s) || Number.isNaN(e)) return null;
  const diff = Math.round((e - s) / (1000 * 60 * 60 * 24));
  return diff + 1;
}

export function EventList({
  data,
  onClone,
}: {
  data: PlatformSnapshot;
  onClone?: (sourceEventId?: string) => void;
}) {
  const mode = useAuthMode();
  const [sortBy, setSortBy] = useState<'default' | 'name' | 'matches'>('default');
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);
  const visibleStatuses =
    mode === 'real'
      ? Object.entries(statusLabels)
      : (['draft', 'active', 'archived'] as const).map((key) => [key, statusLabels[key]] as const);

  const sortedEvents =
    sortBy === 'name'
      ? [...data.events].sort((a, b) => a.name.localeCompare(b.name, 'th'))
      : sortBy === 'matches'
        ? [...data.events].sort((a, b) => b.counts.matches - a.counts.matches)
        : data.events;

  const list = useRecordList(
    sortedEvents,
    (event, search, [status, visibility]) =>
      (!status || event.status === status) &&
      (!visibility || String(event.isPublic) === visibility) &&
      [event.name, event.slug, event.institutionName].some((value) =>
        value.toLowerCase().includes(search),
      ),
    mode === 'real' ? 10 : 3,
  );
  const activeStatusFilter = list.filters[0] ?? '';
  const hasFilters = Boolean(list.search || list.filters[0] || list.filters[1]);
  const pendingCount = data.events.filter((e) => e.status === 'pending').length;
  const suspendedCount = data.events.filter((e) => e.status === 'suspended').length;

  function copyPublicLink(slug: string) {
    const url =
      typeof window !== 'undefined'
        ? `${window.location.origin}${tenantEventPath(slug)}`
        : tenantEventPath(slug);
    void navigator.clipboard?.writeText(url);
    setCopiedSlug(slug);
    window.setTimeout(() => setCopiedSlug((prev) => (prev === slug ? null : prev)), 2000);
  }

  return (
    <>
      <StatStrip
        label="สรุปจำนวนงานกีฬาตามสถานะ"
        items={[
          {
            key: 'all',
            label: 'งานกีฬาทั้งหมด',
            value: data.events.length,
            caption: 'รายการทั้งหมด',
            icon: Trophy,
            tone: 'default',
            active: activeStatusFilter === '',
            onClick: () => list.changeFilter(0, ''),
          },
          {
            key: 'active',
            label: 'เปิดใช้งานอยู่',
            value: data.events.filter((e) => e.status === 'active').length,
            caption: 'Active',
            icon: CheckCircle2,
            tone: 'live',
            active: activeStatusFilter === 'active',
            onClick: () => list.changeFilter(0, activeStatusFilter === 'active' ? '' : 'active'),
          },
          {
            key: 'draft',
            label: 'ฉบับร่าง',
            value: data.events.filter((e) => e.status === 'draft').length,
            caption: 'Draft',
            icon: FileEdit,
            tone: 'default',
            active: activeStatusFilter === 'draft',
            onClick: () => list.changeFilter(0, activeStatusFilter === 'draft' ? '' : 'draft'),
          },
          {
            key: 'archived',
            label: 'เก็บถาวร',
            value: data.events.filter((e) => e.status === 'archived').length,
            caption: 'Archived',
            icon: Archive,
            tone: 'finished',
            active: activeStatusFilter === 'archived',
            onClick: () =>
              list.changeFilter(0, activeStatusFilter === 'archived' ? '' : 'archived'),
          },
        ]}
      />

      {mode === 'real' && (pendingCount > 0 || suspendedCount > 0) && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-950">
          <span className="font-semibold">รายการที่ควรตรวจสอบ:</span>
          {pendingCount > 0 && (
            <ShadcnButton
              variant="ghost"
              type="button"
              onClick={() =>
                list.changeFilter(0, activeStatusFilter === 'pending' ? '' : 'pending')
              }
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-amber-300 bg-white px-3 font-semibold text-amber-900 transition-colors hover:bg-amber-100"
            >
              <Clock size={13} aria-hidden="true" />
              รออนุมัติ ({pendingCount})
            </ShadcnButton>
          )}
          {suspendedCount > 0 && (
            <ShadcnButton
              variant="ghost"
              type="button"
              onClick={() =>
                list.changeFilter(0, activeStatusFilter === 'suspended' ? '' : 'suspended')
              }
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 font-semibold text-red-800 transition-colors hover:bg-red-50"
            >
              <PauseCircle size={13} aria-hidden="true" />
              ถูกระงับ ({suspendedCount})
            </ShadcnButton>
          )}
        </div>
      )}

      <TableCard>
        <TableToolbar
          countText={
            <span className="flex items-center gap-2.5">
              <span>แสดง {list.total} รายการ</span>
              {hasFilters && (
                <ShadcnButton
                  variant="ghost"
                  type="button"
                  className="text-xs font-semibold text-accent-foreground underline underline-offset-4 hover:opacity-80"
                  onClick={() => {
                    list.changeSearch('');
                    list.changeFilter(0, '');
                    list.changeFilter(1, '');
                  }}
                >
                  ล้างตัวกรอง
                </ShadcnButton>
              )}
            </span>
          }
        >
          <SearchField
            label="ค้นหางานกีฬา"
            placeholder="ค้นหางานกีฬา... (ชื่องาน, slug หรือสถาบัน...)"
            value={list.search}
            onChange={list.changeSearch}
          />
          <Select
            aria-label="สถานะงาน"
            className="w-auto min-w-[144px]"
            value={list.filters[0] ?? ''}
            onChange={(e) => list.changeFilter(0, e.target.value)}
          >
            <option value="">สถานะ: ทั้งหมด</option>
            {visibleStatuses.map(([key, label]) => (
              <option key={key} value={key}>
                สถานะ: {label}
              </option>
            ))}
          </Select>
          <Select
            aria-label="การมองเห็น"
            className="w-auto min-w-[152px]"
            value={list.filters[1] ?? ''}
            onChange={(e) => list.changeFilter(1, e.target.value)}
          >
            <option value="">การมองเห็น: ทั้งหมด</option>
            <option value="true">การมองเห็น: สาธารณะ</option>
            <option value="false">การมองเห็น: ภายใน</option>
          </Select>
          <Select
            aria-label="เรียงลำดับงานกีฬา"
            className="w-auto min-w-[146px]"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'default' | 'name' | 'matches')}
          >
            <option value="default">เรียง: ค่าเริ่มต้น</option>
            <option value="name">เรียง: ชื่องาน ก–ฮ</option>
            <option value="matches">เรียง: แมตช์มากสุด</option>
          </Select>
        </TableToolbar>

        {list.rows.length ? (
          <div className="divide-y divide-border">
            <div
              className="hidden grid-cols-[minmax(0,1.9fr)_minmax(0,1.4fr)_140px_auto] items-center gap-4 bg-muted/30 px-5 py-3 text-xs font-semibold text-muted-foreground lg:grid"
              aria-hidden="true"
            >
              <span>งานกีฬา / Slug & กำหนดการ</span>
              <span>สถาบัน / ผู้ดูแล & ข้อมูลในงาน</span>
              <span>สถานะ</span>
              <span className="text-right">การดำเนินการ</span>
            </div>
            <ul className="divide-y divide-border">
              {list.rows.map((event) => {
                const eventAdmins = administrators(data, event.id);
                const canPreviewPublic =
                  event.isPublic && ['active', 'archived'].includes(event.status);
                return (
                  <li
                    className="grid grid-cols-1 gap-3.5 px-4 py-4 transition-colors hover:bg-muted/20 sm:px-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1.4fr)_140px_auto] lg:items-center lg:gap-4"
                    key={event.id}
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/80 text-accent-foreground"
                        aria-hidden="true"
                      >
                        <Trophy size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={eventPath(event.id)}
                          className="flex min-h-[44px] items-center truncate text-[0.96rem] font-bold text-foreground transition-colors hover:text-accent-foreground hover:underline"
                        >
                          {event.name}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1 rounded-md bg-muted/60 px-1.5 py-0.5 font-mono text-[0.73rem] text-foreground/80">
                            {event.slug}
                          </span>
                          {canPreviewPublic && mode === 'real' && (
                            <ShadcnButton
                              variant="ghost"
                              type="button"
                              onClick={() => copyPublicLink(event.slug)}
                              className="inline-flex items-center gap-1 text-[0.72rem] font-medium text-muted-foreground transition-colors hover:text-foreground"
                              title="คัดลอกลิงก์หน้างานกีฬา"
                            >
                              {copiedSlug === event.slug ? (
                                <>
                                  <Check
                                    size={12}
                                    className="text-emerald-600"
                                    aria-hidden="true"
                                  />
                                  <span className="text-emerald-700">คัดลอกแล้ว</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={12} aria-hidden="true" />
                                  <span>คัดลอกลิงก์</span>
                                </>
                              )}
                            </ShadcnButton>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <Calendar size={12} aria-hidden="true" />
                            {dateRangeLabel(event.startDate, event.endDate)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <div className="truncate text-sm font-medium text-foreground">
                        {event.institutionName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {event.status === 'archived' ? (
                          <span>อ่านอย่างเดียว</span>
                        ) : eventAdmins.length > 0 ? (
                          <span>ผู้ดูแล: {eventAdmins.map((u) => u.username).join(', ')}</span>
                        ) : (
                          <span className="font-medium text-amber-700">ยังไม่มี Event Admin</span>
                        )}
                      </div>
                      {mode === 'real' && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          <span className="rounded-md bg-muted/50 px-2 py-0.5 text-[0.7rem] font-medium text-muted-foreground">
                            กีฬา {event.counts.sports}
                          </span>
                          <span className="rounded-md bg-muted/50 px-2 py-0.5 text-[0.7rem] font-medium text-muted-foreground">
                            ทีม {event.counts.teams}
                          </span>
                          <span className="rounded-md bg-muted/50 px-2 py-0.5 text-[0.7rem] font-medium text-muted-foreground">
                            แมตช์ {event.counts.matches}
                          </span>
                          <span className="rounded-md bg-muted/50 px-2 py-0.5 text-[0.7rem] font-medium text-muted-foreground">
                            สนาม {event.counts.venues}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-start lg:gap-1">
                      <StatusDotBadge status={eventStatusTones[event.status]}>
                        {statusLabels[event.status]}
                      </StatusDotBadge>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        {event.isPublic ? (
                          <Globe size={12} aria-hidden="true" />
                        ) : (
                          <Lock size={12} aria-hidden="true" />
                        )}
                        {visibilityLabel(event)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <Link
                        className="inline-flex min-h-[44px] items-center rounded-xl border border-transparent px-3 text-xs font-semibold text-foreground/85 transition-colors hover:border-border hover:bg-muted/50 hover:text-foreground"
                        href={eventPath(event.id)}
                        aria-label={`ดูรายละเอียด ${event.name}`}
                      >
                        ดูรายละเอียด
                      </Link>
                      {onClone && (
                        <ShadcnButton
                          variant="ghost"
                          type="button"
                          onClick={() => onClone(event.id)}
                          aria-label={`โคลนงาน ${event.name}`}
                          title="โคลนโครงสร้างจากงานนี้"
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground/85 transition-colors hover:bg-muted/50 hover:text-foreground"
                        >
                          <Copy size={13} aria-hidden="true" />
                          <span>โคลน</span>
                        </ShadcnButton>
                      )}
                      {canPreviewPublic && mode === 'real' && (
                        <Link
                          href={tenantEventPath(event.slug)}
                          aria-label={`ดูหน้าสาธารณะ ${event.name}`}
                          title="เปิดหน้าสาธารณะของงานกีฬา"
                          className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                        >
                          <ExternalLink size={14} aria-hidden="true" />
                        </Link>
                      )}
                      {mode === 'real' && (
                        <Link
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-accent-foreground/30 bg-accent px-3.5 text-xs font-bold text-accent-foreground transition-colors hover:bg-accent"
                          href={tenantEventPath(event.slug, '/manage')}
                          aria-label={`จัดการงาน ${event.name}`}
                        >
                          <Settings size={14} aria-hidden="true" />
                          จัดการ
                        </Link>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="p-5">
            <EmptyPanel
              icon={Trophy}
              title={data.events.length ? 'ไม่พบงานกีฬาตามตัวกรอง' : 'ยังไม่มีงานกีฬาในแพลตฟอร์ม'}
              description={
                data.events.length
                  ? 'ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองสถานะเพื่อดูรายการทั้งหมด'
                  : 'เริ่มต้นสร้างงานกีฬาใหม่เพื่อตั้งค่าสนาม ชนิดกีฬา และมอบหมายผู้ดูแลงาน'
              }
              action={
                data.events.length ? (
                  <Button
                    onClick={() => {
                      list.changeSearch('');
                      list.changeFilter(0, '');
                      list.changeFilter(1, '');
                    }}
                  >
                    ล้างตัวกรองทั้งหมด
                  </Button>
                ) : (
                  <ShadcnButton
                    asChild
                    variant="default"
                    className="border-[#111710] bg-[#111710] text-white hover:bg-[#232e21] hover:brightness-100"
                  >
                    <Link href={`${eventsPath}/new`}>
                      <Plus size={16} aria-hidden="true" />
                      สร้างงานใหม่
                    </Link>
                  </ShadcnButton>
                )
              }
            />
          </div>
        )}

        <TableFooter
          page={list.page}
          totalPages={list.totalPages}
          totalItems={list.total}
          onPrev={() => list.setPage(Math.max(1, list.page - 1))}
          onNext={() => list.setPage(Math.min(list.totalPages, list.page + 1))}
        />
      </TableCard>
    </>
  );
}

type EventProps = {
  data: PlatformSnapshot;
  adapter: SuperAdminAdapter;
  refresh: () => Promise<void>;
};

export function EventForm({
  data,
  adapter,
  refresh,
  clone,
  initialSourceId,
  onCancel,
}: EventProps & {
  clone: boolean;
  initialSourceId?: string;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const mode = useAuthMode();
  const submission = usePlatformSubmission();
  const defaultSourceId =
    (initialSourceId && data.events.some((e) => e.id === initialSourceId)
      ? initialSourceId
      : data.events[0]?.id) ?? '';
  const [sourceId, setSourceId] = useState(defaultSourceId);
  const source = clone ? data.events.find((event) => event.id === sourceId) : undefined;

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [institutionName, setInstitutionName] = useState(source?.institutionName ?? '');
  const [teamLabel, setTeamLabel] = useState(source?.teamLabel ?? 'ทีม');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [visibility, setVisibility] = useState<'private' | 'public'>(
    source?.isPublic ? 'public' : 'private',
  );
  const [adminUserId, setAdminUserId] = useState('');

  const handleSourceChange = (nextId: string) => {
    setSourceId(nextId);
    const picked = data.events.find((e) => e.id === nextId);
    if (picked) {
      setInstitutionName(picked.institutionName);
      setTeamLabel(picked.teamLabel || 'ทีม');
      setVisibility(picked.isPublic ? 'public' : 'private');
    }
  };

  const fields = (fieldName: string, label: string, child: ReactElement) => (
    <FormField
      label={label}
      error={submission.error?.field === fieldName ? submission.error.message : undefined}
    >
      {child}
    </FormField>
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const input = {
      name: formText(form, 'name'),
      slug: formText(form, 'slug'),
      institutionName: formText(form, 'institutionName'),
      ...(mode === 'real' ? { description: formText(form, 'description') || null } : {}),
      teamLabel: formText(form, 'teamLabel'),
      isPublic: form.get('visibility') === 'public',
      startDate: formText(form, 'startDate') || null,
      endDate: formText(form, 'endDate') || null,
      initialEventAdminUserId: formText(form, 'initialEventAdminUserId') || undefined,
    };
    void submission.run(
      async () => {
        for (const field of ['startDate', 'endDate']) {
          const date = element.elements.namedItem(field);
          if (date instanceof HTMLInputElement && date.validity.badInput) {
            throw new PlatformError('วันที่ไม่ถูกต้อง', field);
          }
        }
        if (!clone && !input.initialEventAdminUserId)
          throw new PlatformError('เลือก Event Admin เริ่มต้น', 'initialEventAdminUserId');
        if (clone && !source) throw new PlatformError('เลือกงานต้นแบบ', 'eventId');
        const created = source
          ? (
              await adapter.cloneEvent(source.id, {
                ...input,
                includeVenues: form.has('includeVenues'),
                includeSportsAndDivisions: form.has('includeSportsAndDivisions'),
                includeTheme: form.has('includeTheme'),
              })
            ).event
          : await adapter.createEvent(input);
        await refresh();
        return created;
      },
      (created) => router.push(eventPath(created.id) + '?created=1'),
    );
  }

  const days = durationDays(startDate, endDate);
  const suggested = suggestSlug(name);
  const activeUsers = data.users.filter((user) => user.isActive);
  const selectedAdmin = activeUsers.find((u) => u.id === adminUserId);

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <form className="grid content-start gap-3" onSubmit={submit} noValidate>
        {submission.error && <ErrorNotice error={submission.error} />}
        <fieldset
          className="m-0 grid min-w-0 content-start gap-3 border-0 p-0"
          disabled={submission.pending}
        >
          {clone && (
            <TableCard className="p-5">
              <div className="grid content-start gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <Copy size={16} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-foreground">
                      1. เลือกงานต้นแบบและโครงสร้างที่ต้องการคัดลอก
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      ระบบจะคัดลอกเฉพาะโครงสร้างที่คุณเลือก โดยไม่คัดลอกนักกีฬา คะแนน หรือสมาชิกเดิม
                    </p>
                  </div>
                </div>

                {fields(
                  'eventId',
                  'งานต้นแบบ',
                  <Select
                    value={sourceId}
                    onChange={(event) => handleSourceChange(event.target.value)}
                    required
                  >
                    <option value="" disabled>
                      เลือกงานต้นแบบ
                    </option>
                    {data.events.map((event) => (
                      <option key={event.id} value={event.id}>
                        {event.name}
                      </option>
                    ))}
                  </Select>,
                )}

                {source && (
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-muted/25 px-3.5 py-2.5 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">ข้อมูลในต้นแบบ:</span>
                    <span>สนาม {source.counts.venues}</span>
                    <span>·</span>
                    <span>กีฬา {source.counts.sports}</span>
                    <span>·</span>
                    <span>รุ่นการแข่งขัน {source.counts.divisions}</span>
                  </div>
                )}

                <fieldset className="m-0 min-w-0 space-y-2.5 border-0 p-0 pt-1">
                  <legend className="text-xs font-semibold text-foreground">
                    โครงสร้างที่ต้องการคัดลอก
                  </legend>
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-card p-3 transition-colors hover:bg-muted/30">
                      <Input
                        type="checkbox"
                        name="includeVenues"
                        defaultChecked
                        className="mt-0.5 h-4 w-4 accent-accent-foreground"
                      />
                      <span className="text-xs font-semibold text-foreground">สนาม</span>
                    </label>
                    <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-card p-3 transition-colors hover:bg-muted/30">
                      <Input
                        type="checkbox"
                        name="includeSportsAndDivisions"
                        defaultChecked
                        className="mt-0.5 h-4 w-4 accent-accent-foreground"
                      />
                      <span className="text-xs font-semibold text-foreground">กีฬา รุ่น และกติกา</span>
                    </label>
                    <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-card p-3 transition-colors hover:bg-muted/30">
                      <Input
                        type="checkbox"
                        name="includeTheme"
                        defaultChecked
                        className="mt-0.5 h-4 w-4 accent-accent-foreground"
                      />
                      <span className="text-xs font-semibold text-foreground">ธีมงาน</span>
                    </label>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    งานใหม่จะเริ่มโดยไม่มีนักกีฬา ผลการแข่งขัน คะแนน หรือสมาชิกจากงานต้นแบบ
                  </p>
                </fieldset>
              </div>
            </TableCard>
          )}

          <TableCard className="p-5">
            <div className="grid content-start gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <Trophy size={16} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    {clone ? '2. ข้อมูลพื้นฐานของงานใหม่' : '1. ข้อมูลพื้นฐานของงานกีฬา'}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    กำหนดชื่องาน ลิงก์ URL (Slug) สถาบันเจ้าภาพ และคำเรียกผู้เข้าแข่งขัน
                  </p>
                </div>
              </div>

              <div className="grid max-w-[690px] grid-cols-1 items-start gap-4 min-[601px]:grid-cols-2">
                {fields(
                  'name',
                  'ชื่องาน',
                  <Input
                    name="name"
                    required
                    maxLength={255}
                    placeholder="เช่น กีฬามหาวิทยาลัยประจำปี 2569"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />,
                )}
                <div className="space-y-1.5">
                  {fields(
                    'slug',
                    'Slug',
                    <Input
                      name="slug"
                      required
                      maxLength={64}
                      placeholder="เช่น npru-games-2569"
                      autoCapitalize="none"
                      spellCheck={false}
                      value={slug}
                      onChange={(e) => setSlug(e.target.value)}
                    />,
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[0.75rem]">
                    <span className="truncate font-mono text-muted-foreground">
                      ลิงก์: /e/{slug.trim() || 'your-event-slug'}
                    </span>
                    {suggested && suggested !== slug && (
                      <ShadcnButton
                        variant="ghost"
                        type="button"
                        onClick={() => setSlug(suggested)}
                        className="inline-flex items-center gap-1 font-semibold text-accent-foreground hover:underline"
                      >
                        <Wand2 size={12} aria-hidden="true" />
                        ใช้ &quot;{suggested}&quot;
                      </ShadcnButton>
                    )}
                  </div>
                </div>
                {fields(
                  'institutionName',
                  'ชื่อสถาบัน',
                  <Input
                    name="institutionName"
                    value={institutionName}
                    onChange={(e) => setInstitutionName(e.target.value)}
                    required
                    maxLength={255}
                    placeholder="เช่น มหาวิทยาลัยราชภัฏนครปฐม"
                  />,
                )}
                <div className="space-y-1.5">
                  {fields(
                    'teamLabel',
                    'คำเรียกทีม',
                    <Input
                      name="teamLabel"
                      value={teamLabel}
                      onChange={(e) => setTeamLabel(e.target.value)}
                      required
                      maxLength={100}
                    />,
                  )}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {teamLabelPresets.map((preset) => (
                      <ShadcnButton
                        variant="ghost"
                        key={preset}
                        type="button"
                        onClick={() => setTeamLabel(preset)}
                        className={`min-w-[44px] rounded-full border px-2.5 py-0.5 text-[0.72rem] font-medium transition-colors ${
                          teamLabel === preset
                            ? 'border-accent-foreground/40 bg-accent text-accent-foreground'
                            : 'border-border bg-muted/30 text-muted-foreground hover:bg-muted/70'
                        }`}
                      >
                        {preset}
                      </ShadcnButton>
                    ))}
                  </div>
                </div>
              </div>

              {mode === 'real' && (
                <FormField label="คำอธิบายงานกีฬา (ไม่บังคับ)">
                  <Textarea
                    name="description"
                    rows={2}
                    maxLength={5000}
                    placeholder="รายละเอียดเพิ่มเติมเกี่ยวกับการแข่งขัน สถานที่ หรือข้อมูลติดต่อ"
                    className="flex w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground transition-colors placeholder:text-muted-foreground/80 focus-visible:border-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  />
                </FormField>
              )}
            </div>
          </TableCard>

          <TableCard className="p-5">
            <div className="grid content-start gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <CalendarDays size={16} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    {clone ? '3. กำหนดการ การมองเห็น และผู้ดูแล' : '2. กำหนดการ การมองเห็น และผู้ดูแล'}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    ตั้งช่วงวันจัดงาน การเข้าชมสาธารณะ และมอบหมาย Event Admin เริ่มต้น
                  </p>
                </div>
              </div>

              <div className="grid max-w-[690px] grid-cols-1 items-start gap-4 min-[601px]:grid-cols-2">
                {fields(
                  'startDate',
                  'วันเริ่มต้น',
                  <Input
                    name="startDate"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />,
                )}
                {fields(
                  'endDate',
                  'วันสิ้นสุด',
                  <Input
                    name="endDate"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />,
                )}
              </div>

              {days !== null && (
                <div
                  className={`rounded-xl px-3.5 py-2 text-xs font-medium ${
                    days < 1
                      ? 'border border-amber-200 bg-amber-50 text-amber-900'
                      : 'border border-border bg-muted/30 text-muted-foreground'
                  }`}
                >
                  {days < 1
                    ? 'คำแนะนำ: วันสิ้นสุดควรอยู่หลังหรือตรงกับวันเริ่มต้น'
                    : `ระยะเวลาจัดงานรวม ${days} วัน (${dateRangeLabel(startDate, endDate)})`}
                </div>
              )}

              <div className="grid max-w-[690px] grid-cols-1 items-start gap-4 min-[601px]:grid-cols-2">
                <div className="space-y-1.5">
                  <FormField label="การมองเห็น">
                    <Select
                      name="visibility"
                      value={visibility}
                      onChange={(e) => setVisibility(e.target.value as 'private' | 'public')}
                    >
                      <option value="private">ภายใน</option>
                      <option value="public">สาธารณะ</option>
                    </Select>
                  </FormField>
                  <p className="text-xs text-muted-foreground">
                    {visibility === 'public'
                      ? 'สาธารณะ: ผู้ชมทั่วไปเข้าดูได้เมื่อเปิดใช้งาน (Active)'
                      : 'ภายใน: เฉพาะเจ้าหน้าที่และผู้มีสิทธิ์ในงานเข้าชมได้'}
                  </p>
                </div>

                <div className="space-y-1.5">
                  {fields(
                    'initialEventAdminUserId',
                    'Event Admin เริ่มต้น',
                    <Select
                      name="initialEventAdminUserId"
                      required={!clone}
                      value={adminUserId}
                      onChange={(e) => setAdminUserId(e.target.value)}
                    >
                      <option value="">{clone ? 'ยังไม่แต่งตั้ง' : 'เลือกบัญชีที่เปิดใช้งานแล้ว'}</option>
                      {activeUsers.map((user) => (
                        <option value={user.id} key={user.id}>
                          {user.email}
                        </option>
                      ))}
                    </Select>,
                  )}
                  <Link
                    href="/super-admin/accounts"
                    className="inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-accent-foreground hover:underline"
                  >
                    <UserCog size={12} aria-hidden="true" />
                    ต้องการสร้างบัญชีผู้ใช้ใหม่? ไปที่บัญชีผู้ใช้
                  </Link>
                </div>
              </div>
            </div>
          </TableCard>

          <div className="flex flex-wrap items-center justify-end gap-2.5 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
            {onCancel ? (
              <Button onClick={onCancel}>ยกเลิก</Button>
            ) : (
              <Action href={eventsPath}>ยกเลิก</Action>
            )}
            <ShadcnButton
              variant="default"
              type="submit"
              className="border-[#111710] bg-[#111710] text-white hover:bg-[#232e21] hover:brightness-100"
            >
              {submission.pending
                ? 'กำลังบันทึก…'
                : mode === 'real'
                  ? clone
                    ? 'โคลนงาน'
                    : 'สร้างงาน'
                  : clone
                    ? 'โคลนงาน (จำลอง)'
                    : 'สร้างงาน (จำลอง)'}
            </ShadcnButton>
          </div>
        </fieldset>
      </form>

      <aside className="space-y-4 lg:sticky lg:top-20" aria-label="ตัวอย่างและขั้นตอนถัดไป">
        <TableCard className="p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              ตัวอย่างการ์ดงานกีฬา
            </span>
            <StatusDotBadge status="neutral">Draft</StatusDotBadge>
          </div>
          <div className="rounded-xl border border-border bg-muted/20 p-4">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Trophy size={18} aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <strong className="block truncate text-sm font-bold text-foreground">
                  {name.trim() || 'ชื่องานกีฬาของคุณ'}
                </strong>
                <span className="mt-0.5 block truncate font-mono text-xs text-muted-foreground">
                  /e/{slug.trim() || 'event-slug'}
                </span>
              </div>
            </div>
            <div className="mt-3 space-y-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Building2 size={13} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{institutionName.trim() || 'ยังไม่ระบุสถาบัน'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={13} className="shrink-0" aria-hidden="true" />
                <span>{dateRangeLabel(startDate || null, endDate || null)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Tag size={13} className="shrink-0" aria-hidden="true" />
                <span>คำเรียกทีม: {teamLabel.trim() || 'ทีม'}</span>
              </div>
              <div className="flex items-center gap-2">
                {visibility === 'public' ? (
                  <Globe size={13} className="shrink-0" aria-hidden="true" />
                ) : (
                  <Lock size={13} className="shrink-0" aria-hidden="true" />
                )}
                <span>การมองเห็น: {visibility === 'public' ? 'สาธารณะ' : 'ภายใน'}</span>
              </div>
              {selectedAdmin && (
                <div className="flex items-center gap-2">
                  <UserCog size={13} className="shrink-0" aria-hidden="true" />
                  <span className="truncate">ผู้ดูแล: {selectedAdmin.email}</span>
                </div>
              )}
            </div>
          </div>
        </TableCard>

        <TableCard className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles size={15} className="text-accent-foreground" aria-hidden="true" />
            <h3 className="text-sm font-bold text-foreground">ขั้นตอนเปิดใช้งานงานกีฬา</h3>
          </div>
          <ol className="space-y-3 text-xs">
            <li className="flex items-start gap-2.5">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[0.7rem] font-bold text-white">
                1
              </span>
              <div>
                <strong className="block text-foreground">สร้างงานกีฬา (Draft)</strong>
                <span className="text-muted-foreground">กำหนดข้อมูลหลักและผู้ดูแลเริ่มต้น</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-[0.7rem] font-bold text-muted-foreground">
                2
              </span>
              <div>
                <strong className="block text-foreground">ตั้งค่าในพื้นที่ Event Admin</strong>
                <span className="text-muted-foreground">กำหนดธีม สนาม ชนิดกีฬา รุ่น และลงทะเบียนทีม</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-[0.7rem] font-bold text-muted-foreground">
                3
              </span>
              <div>
                <strong className="block text-foreground">เปิดใช้งานจริง (Active)</strong>
                <span className="text-muted-foreground">
                  เปลี่ยนสถานะงานกีฬาเพื่อให้ผู้ชมและเจ้าหน้าที่ใช้งานได้เต็มรูปแบบ
                </span>
              </div>
            </li>
          </ol>
        </TableCard>
      </aside>
    </div>
  );
}

const changeLabels: Record<EventStatus, string> = {
  draft: 'ส่งกลับเป็นฉบับร่าง',
  pending: 'ส่งรออนุมัติ',
  active: 'เปิดใช้งานงานกีฬา',
  suspended: 'ระงับงานชั่วคราว',
  archived: 'เก็บถาวรงานกีฬา',
};
const changeSuccessLabels: Record<EventStatus, string> = {
  draft: 'ส่งกลับเป็นฉบับร่างแล้ว',
  pending: 'เปลี่ยนสถานะเป็นรออนุมัติแล้ว',
  active: 'เปิดใช้งานงานกีฬาแล้ว',
  suspended: 'ระงับงานกีฬาชั่วคราวแล้ว',
  archived: 'เก็บถาวรงานกีฬาแล้ว',
};
const changeWarnings: Record<Exclude<EventStatus, 'active'>, string> = {
  draft: 'งานจะกลับเป็นฉบับร่าง ผู้ชมทั่วไปยังเข้าชมไม่ได้',
  pending: 'งานจะอยู่ในรายการรออนุมัติ ผู้ชมทั่วไปยังเข้าชมไม่ได้',
  suspended: 'ผู้ชมทั่วไปจะเข้าชมไม่ได้ และผู้ดูแลงานจะยังแก้ไขข้อมูลไม่ได้จนกว่าจะเปิดใช้งานอีกครั้ง',
  archived: 'งานจะเก็บถาวรและอ่านได้อย่างเดียว',
};

type PublicationChange = { status: EventStatus } | { isPublic: boolean };
type PublicationResult = Pick<PlatformEvent, 'id' | 'status' | 'isPublic'>;

function EventPublication({
  event,
  adapter,
  onChange,
}: {
  event: PlatformEvent;
  adapter: SuperAdminAdapter;
  onChange: (updated: PublicationResult) => Promise<void>;
}) {
  const mode = useAuthMode();
  const [next, setNext] = useState<PublicationChange>();
  const [success, setSuccess] = useState('');
  const [copyResult, setCopyResult] = useState<'copied' | 'failed'>();
  const heading = useRef<HTMLHeadingElement>(null);
  const transitions = (mode === 'real' ? realEventTransitions : mockEventTransitions)[event.status];
  const isPublished = event.isPublic && ['active', 'archived'].includes(event.status);
  const canSetVisibility =
    Boolean(adapter.updateEventVisibility) && !['archived', 'suspended'].includes(event.status);
  const activationLabel =
    event.status === 'suspended'
      ? event.isPublic
        ? 'เปิดใช้งานและเผยแพร่อีกครั้ง'
        : 'เปิดใช้งานอีกครั้ง'
      : event.isPublic
        ? 'อนุมัติและเผยแพร่งานกีฬา'
        : canSetVisibility
          ? 'เปิดใช้งานเฉพาะภายใน'
          : changeLabels.active;
  const visibilityLabel = (isPublic: boolean) =>
    isPublic
      ? event.status === 'active'
        ? 'เผยแพร่งานกีฬา'
        : 'เตรียมเผยแพร่งานกีฬา'
      : 'เปลี่ยนเป็นงานภายใน';
  const selectedStatus = next && 'status' in next ? next.status : undefined;
  const selectedVisibility = next && 'isPublic' in next ? next.isPublic : undefined;
  const actionLabel = selectedStatus
    ? selectedStatus === 'active'
      ? activationLabel
      : changeLabels[selectedStatus]
    : selectedVisibility !== undefined
      ? visibilityLabel(selectedVisibility)
      : '';
  const publicOutcome = 'เมื่อยืนยัน ผู้ชมทั่วไปจะเข้าชมหน้าสาธารณะและพบงานในรายการงานกีฬาได้ทันที';
  let outcome = '';
  if (selectedStatus === 'active') {
    outcome = event.isPublic
      ? publicOutcome
      : 'งานจะเปิดใช้งานสำหรับผู้มีสิทธิ์ ผู้ชมทั่วไปยังเข้าชมไม่ได้จนกว่าจะเผยแพร่';
  } else if (selectedStatus) {
    outcome = changeWarnings[selectedStatus];
    if (selectedStatus === 'archived') {
      outcome += event.isPublic ? ' ผู้ชมทั่วไปจะเข้าชมงานที่เก็บถาวรได้' : ' ผู้ชมทั่วไปจะเข้าชมไม่ได้';
    }
  } else if (selectedVisibility) {
    outcome =
      event.status === 'active'
        ? publicOutcome
        : 'ระบบจะตั้งการมองเห็นเป็นสาธารณะ เมื่ออนุมัติเปิดใช้งานแล้วผู้ชมจึงจะเข้าชมได้';
  } else if (selectedVisibility === false) {
    outcome = 'ผู้ชมทั่วไปจะเข้าชมงานไม่ได้ ผู้ดูแลงานยังเข้าถึงได้ตามสิทธิ์';
  }
  const guidance =
    event.status === 'archived'
      ? 'อ่านอย่างเดียว · งานนี้เก็บถาวรแล้ว'
      : event.status === 'suspended'
        ? 'เปิดใช้งานอีกครั้งเพื่อให้ผู้ดูแลกลับมาจัดการงานได้'
        : isPublished
          ? 'ผู้ชมทั่วไปเข้าชมหน้าสาธารณะของงานนี้ได้'
          : event.status === 'active'
            ? 'งานเปิดใช้งานแล้ว หากพร้อมให้ผู้ชมเข้าชม ให้กดเผยแพร่งานกีฬา'
            : event.isPublic
              ? 'งานพร้อมเผยแพร่ เมื่ออนุมัติแล้วผู้ชมทั่วไปจะเข้าชมได้ทันที'
              : 'งานตั้งเป็นภายใน หากต้องการเปิดให้ผู้ชมเข้าชม ให้เตรียมเผยแพร่ก่อนอนุมัติ';
  const offerPrepare =
    canSetVisibility &&
    !event.isPublic &&
    (event.status === 'active' || transitions.includes('active'));

  function openChange(change: PublicationChange) {
    setSuccess('');
    setCopyResult(undefined);
    setNext(change);
  }

  return (
    <TableCard className="grid gap-4 p-4 sm:p-5">
      <div className="grid gap-2">
        <h2 ref={heading} tabIndex={-1} className="text-lg font-bold text-foreground">
          อนุมัติและเผยแพร่งานกีฬา
        </h2>
        <div className="flex flex-wrap gap-2">
          <StatusDotBadge status={eventStatusTones[event.status]}>
            {statusThaiLabels[event.status]}
          </StatusDotBadge>
          <StatusDotBadge status={isPublished ? 'live' : 'neutral'}>
            {isPublished ? 'เผยแพร่แล้ว' : 'ผู้ชมยังเข้าชมไม่ได้'}
          </StatusDotBadge>
        </div>
        <p className="text-sm text-muted-foreground">{guidance}</p>
      </div>
      {success && <Notice kind="success">{success}</Notice>}
      <div className="flex flex-wrap gap-2">
        {offerPrepare && (
          <Button primary onClick={() => openChange({ isPublic: true })}>
            <Globe size={16} aria-hidden="true" />
            {visibilityLabel(true)}
          </Button>
        )}
        {transitions.includes('active') && (
          <Button primary={!offerPrepare} onClick={() => openChange({ status: 'active' })}>
            {activationLabel}
          </Button>
        )}
        {isPublished && mode === 'real' && (
          <>
            <Action primary href={tenantEventPath(event.slug)}>
              <ExternalLink size={16} aria-hidden="true" />
              เปิดหน้าสาธารณะ
            </Action>
            <Button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(
                    new URL(tenantEventPath(event.slug), window.location.origin).href,
                  );
                  setCopyResult('copied');
                } catch {
                  setCopyResult('failed');
                }
              }}
            >
              <Copy size={16} aria-hidden="true" />
              คัดลอกลิงก์งาน
            </Button>
          </>
        )}
      </div>
      {copyResult === 'copied' && <Notice kind="success">คัดลอกลิงก์แล้ว</Notice>}
      {copyResult === 'failed' && (
        <Notice kind="warning">คัดลอกลิงก์ไม่สำเร็จ คุณสามารถคัดลอกจากแถบที่อยู่ของหน้าสาธารณะได้</Notice>
      )}
      {(transitions.some((status) => status !== 'active') ||
        (canSetVisibility && event.isPublic)) && (
        <div className="flex flex-wrap gap-2 border-t border-border pt-3">
          {canSetVisibility && event.isPublic && (
            <Button onClick={() => openChange({ isPublic: false })}>
              {visibilityLabel(false)}
            </Button>
          )}
          {transitions
            .filter((status) => status !== 'active')
            .map((status) => (
              <Button key={status} onClick={() => openChange({ status })}>
                {changeLabels[status]}
              </Button>
            ))}
        </div>
      )}
      {next && (
        <ConfirmChange
          title={actionLabel}
          confirmLabel={`ยืนยัน${actionLabel}`}
          reasonMax={'status' in next ? 1000 : undefined}
          onClose={() => setNext(undefined)}
          onConfirm={async (reason) => {
            const updated =
              'status' in next
                ? await adapter.updateEventStatus(event.id, { status: next.status, reason })
                : await adapter.updateEventVisibility?.(event.slug, next.isPublic);
            if (!updated) throw new PlatformError('ไม่สามารถบันทึกการมองเห็นของงานกีฬาได้');
            await onChange(updated);
          }}
          onSuccess={() => {
            setSuccess(
              selectedStatus === 'active' && event.isPublic
                ? 'อนุมัติและเผยแพร่งานกีฬาแล้ว'
                : selectedStatus
                  ? changeSuccessLabels[selectedStatus]
                  : selectedVisibility
                    ? event.status === 'active'
                      ? 'เผยแพร่งานกีฬาแล้ว'
                      : 'ตั้งการมองเห็นเป็นสาธารณะแล้ว พร้อมสำหรับการอนุมัติ'
                    : 'เปลี่ยนเป็นงานภายในแล้ว',
            );
            setNext(undefined);
            requestAnimationFrame(() => heading.current?.focus());
          }}
        >
          <p className="text-sm font-semibold">{event.name}</p>
          {selectedStatus && (
            <p className="text-sm text-muted-foreground">
              {statusThaiLabels[event.status]} → {statusThaiLabels[selectedStatus]}
            </p>
          )}
          <Notice>{outcome}</Notice>
        </ConfirmChange>
      )}
    </TableCard>
  );
}

export function EventDetail({
  data,
  adapter,
  event,
  created,
  onPublicationChange,
}: Omit<EventProps, 'refresh'> & {
  event: PlatformEvent;
  created: boolean;
  onPublicationChange: (updated: PublicationResult) => Promise<void>;
}) {
  const mode = useAuthMode();
  const summary = data.cloneSummaries[event.id];
  const admins = administrators(data, event.id);

  return (
    <div className="grid content-start gap-3">
      {created && event.status === 'draft' && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-emerald-950">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                size={18}
                className="mt-0.5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <div>
                <strong className="block text-sm font-bold">
                  {summary ? 'โคลนงานสำเร็จ' : 'สร้างงานสำเร็จ'}
                  {mode !== 'real' && ' (จำลอง)'}
                </strong>
                {created && (
                  <p className="mt-0.5 text-xs text-emerald-900/80">
                    ตั้งค่าธีม สนาม และรายการแข่งขันก่อนเปิดให้ผู้ชมเข้าชม
                  </p>
                )}
              </div>
            </div>
            {created && mode === 'real' && (
              <div className="flex flex-wrap items-center gap-2">
                <Action primary href={tenantEventPath(event.slug, '/manage')}>
                  <Settings size={15} aria-hidden="true" />
                  เริ่มตั้งค่างานกีฬา
                </Action>
              </div>
            )}
          </div>
        </div>
      )}

      <EventPublication event={event} adapter={adapter} onChange={onPublicationChange} />

      {mode === 'real' && (
        <StatStrip
          label="สถิติข้อมูลในงาน"
          items={[
            {
              key: 'venues',
              label: 'สนามแข่งขัน',
              value: event.counts.venues,
              caption: 'จัดการสนาม',
              icon: MapPin,
              href: tenantEventPath(event.slug, '/manage/venues'),
            },
            {
              key: 'sports',
              label: 'ชนิดกีฬา',
              value: event.counts.sports,
              caption: 'จัดการกีฬา',
              icon: Trophy,
              href: tenantEventPath(event.slug, '/manage/sports'),
            },
            {
              key: 'divisions',
              label: 'รุ่นการแข่งขัน',
              value: event.counts.divisions,
              caption: 'จัดการรุ่น',
              icon: Layers,
              href: tenantEventPath(event.slug, '/manage/divisions'),
            },
            {
              key: 'teams',
              label: event.teamLabel || 'ทีม',
              value: event.counts.teams,
              caption: 'จัดการทีม',
              icon: Users,
              href: tenantEventPath(event.slug, '/manage/teams'),
            },
            {
              key: 'matches',
              label: 'แมตช์ทั้งหมด',
              value: event.counts.matches,
              caption: 'ตารางแข่งขัน',
              icon: CalendarDays,
              tone: event.counts.matches > 0 ? 'live' : 'default',
              href: tenantEventPath(event.slug, '/manage/schedule'),
            },
          ]}
        />
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-3">
          <TableCard className="p-5">
            <h2 className="mb-4 text-base font-bold text-foreground">ข้อมูลงานกีฬา</h2>
            <dl className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                <dt className="text-xs font-medium text-muted-foreground">Slug</dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-foreground">
                  {event.slug}
                </dd>
              </div>
              <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                <dt className="text-xs font-medium text-muted-foreground">สถาบัน</dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {event.institutionName}
                </dd>
              </div>
              <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                <dt className="text-xs font-medium text-muted-foreground">คำเรียกทีม</dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">{event.teamLabel}</dd>
              </div>
              <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                <dt className="text-xs font-medium text-muted-foreground">การมองเห็น</dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {visibilityLabel(event)}
                </dd>
              </div>
              <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                <dt className="text-xs font-medium text-muted-foreground">วันเริ่มต้น</dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {dateLabel(event.startDate)}
                </dd>
              </div>
              <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                <dt className="text-xs font-medium text-muted-foreground">วันสิ้นสุด</dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">
                  {dateLabel(event.endDate)}
                </dd>
              </div>
              {event.description && (
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3 sm:col-span-2">
                  <dt className="text-xs font-medium text-muted-foreground">คำอธิบาย</dt>
                  <dd className="mt-1 text-sm text-foreground">{event.description}</dd>
                </div>
              )}
            </dl>
          </TableCard>

          <TableCard className="p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-foreground">ผู้ดูแลงานกีฬา (Event Admin)</h2>
                <p className="text-xs text-muted-foreground">บัญชีที่มีสิทธิ์จัดการข้อมูลการแข่งขันภายในงานนี้</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {mode === 'real' && (
                  <Link
                    href={tenantEventPath(event.slug, '/manage/members')}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted/50"
                  >
                    จัดการสมาชิกในงาน
                  </Link>
                )}
                <Link
                  href={`/super-admin/accounts?assignEvent=${encodeURIComponent(event.id)}`}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted/50"
                >
                  แต่งตั้งผู้ดูแลเพิ่ม
                </Link>
              </div>
            </div>
            {admins.length > 0 ? (
              <ul className="divide-y divide-border rounded-xl border border-border">
                {admins.map((admin) => (
                  <li
                    key={admin.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-accent-foreground">
                        {(admin.fullName || admin.username).slice(0, 2).toUpperCase()}
                      </span>
                      <div className="min-w-0">
                        <strong className="block truncate text-sm font-semibold text-foreground">
                          {admin.fullName || admin.username}
                        </strong>
                        <span className="block truncate text-xs text-muted-foreground">
                          {admin.email}
                        </span>
                      </div>
                    </div>
                    <StatusDotBadge status="live">Event Admin</StatusDotBadge>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyPanel
                icon={UserCog}
                title="ยังไม่มีผู้ดูแลงานกีฬา (Event Admin)"
                description="แต่งตั้ง Event Admin จากหน้าบัญชีผู้ใช้เพื่อให้ผู้ดูแลเริ่มตั้งค่างานกีฬาได้"
                action={<Action href="/super-admin/accounts">ไปที่บัญชีผู้ใช้เพื่อแต่งตั้ง</Action>}
              />
            )}
          </TableCard>

          {summary && (
            <section
              className="overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm"
              aria-label="สรุปการโคลน"
            >
              <div className="grid content-start gap-3">
                <h2 className="text-base font-bold text-foreground">สรุปการโคลน</h2>
                <p className="text-sm text-foreground">
                  งานต้นแบบ{' '}
                  <strong>
                    {data.events.find((item) => item.id === summary.sourceEventId)?.name}
                  </strong>
                </p>
                <ul className="flex flex-wrap gap-2">
                  {quantity(event).map(([label, count]) => (
                    <li
                      key={label}
                      className="rounded-lg border border-border bg-muted/30 px-3 py-1.5 text-xs font-semibold text-foreground"
                    >
                      {label} {count}
                    </li>
                  ))}
                  <li className="rounded-lg border border-border bg-muted/30 px-3 py-1.5 text-xs font-semibold text-foreground">
                    ธีมงาน: {summary.themeCopied ? 'คัดลอกแล้ว' : 'ใช้ธีมเริ่มต้น'}
                  </li>
                </ul>
                <p className="text-xs text-muted-foreground">
                  นักกีฬา ผลการแข่งขัน คะแนน และสมาชิกจากงานต้นแบบไม่ถูกคัดลอก
                </p>
              </div>
            </section>
          )}
        </div>

        <div className="grid content-start gap-3">
          {mode === 'real' && (
            <TableCard className="p-5">
              <h2 className="mb-3 text-base font-bold text-foreground">ทางลัดเข้าจัดการงาน</h2>
              <div className="divide-y divide-border rounded-xl border border-border">
                {[
                  {
                    href: tenantEventPath(event.slug, '/manage'),
                    icon: Settings,
                    title: 'ภาพรวมงานกีฬา',
                    desc: 'เช็กลิสต์ความพร้อมและแดชบอร์ด',
                  },
                  {
                    href: tenantEventPath(event.slug, '/manage/theme'),
                    icon: Palette,
                    title: 'อัตลักษณ์และธีม',
                    desc: 'โลโก้ สีประจำงาน แบนเนอร์ และฟอนต์',
                  },
                  {
                    href: tenantEventPath(event.slug, '/manage/sports'),
                    icon: Trophy,
                    title: 'ชนิดกีฬาและรุ่น',
                    desc: 'ตั้งค่าชนิดกีฬา กติกา และทีมสมัคร',
                  },
                  {
                    href: tenantEventPath(event.slug, '/manage/schedule'),
                    icon: CalendarDays,
                    title: 'ตารางแข่งขัน',
                    desc: 'จัดวัน เวลา สนาม และสายแข่งขัน',
                  },
                  {
                    href: tenantEventPath(event.slug, '/manage/exports'),
                    icon: FileDown,
                    title: 'ส่งออกรายงานทางการ',
                    desc: 'ไฟล์สรุปผล Excel / PDF',
                  },
                  {
                    href: `/super-admin/audit-logs?eventId=${encodeURIComponent(event.id)}`,
                    icon: Clock,
                    title: 'บันทึกเหตุการณ์ของงานนี้',
                    desc: 'ตรวจสอบประวัติการแก้ไขทั้งหมด',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="flex items-center justify-between gap-3 px-3.5 py-3 transition-colors hover:bg-muted/35"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground/80">
                          <Icon size={15} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                          <strong className="block truncate text-xs font-bold text-foreground">
                            {item.title}
                          </strong>
                          <span className="block truncate text-[0.72rem] text-muted-foreground">
                            {item.desc}
                          </span>
                        </div>
                      </div>
                      <ArrowRight
                        size={14}
                        className="shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    </Link>
                  );
                })}
              </div>
            </TableCard>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {mode === 'real' && (
          <Action primary href={tenantEventPath(event.slug, '/manage')}>
            <Settings size={15} aria-hidden="true" />
            เปิดพื้นที่จัดการงาน
          </Action>
        )}
        <Action href={eventsPath}>กลับรายการงาน</Action>
      </div>
    </div>
  );
}
