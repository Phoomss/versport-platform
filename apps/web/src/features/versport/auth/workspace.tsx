'use client';

import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  BarChart3,
  Building2,
  Calendar,
  Compass,
  ExternalLink,
  History,
  KeyRound,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserRound,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ShadcnSelect } from '@/components/ui/select';
import { useAdminEventDirectory } from '../admin-events-context';
import type { Session, Workspace } from '../contracts';
import {
  EmptyPanel,
  SearchField,
  StatStrip,
  StatusDotBadge,
  TableCard,
  TableToolbar,
} from '../control-ui';
import { eventPath } from '../routes';
import { dateLabel } from '../ui';
import { AuthAlert } from './forms';
import { ConfirmedLogoutActions } from './logout-actions';
import { workspacePath } from './membership';
import { PlatformLayout } from './platform-layout';
import { useAuth, useAuthMode } from './provider';
import {
  eventStatusLabel,
  eventStatusTone,
  roleMeta,
  workspaceDisplayTitle,
} from './workspace-display';

type EventAccess = {
  role: Workspace['audience'];
  href: string;
  membership?: Workspace;
};

type EventWorkspaces = {
  slug: string;
  title: string;
  institution?: string;
  status?: Workspace['eventStatus'];
  startDate?: string | null;
  endDate?: string | null;
  publicLink?: boolean;
  access: EventAccess[];
};

function EventWorkspaceCard({ event }: { event: EventWorkspaces }) {
  const eventDates = [event.startDate, event.endDate].flatMap((date) =>
    date ? [dateLabel(date)] : [],
  );
  return (
    <Card className="flex min-w-0 flex-col overflow-hidden border-border bg-card shadow-xs transition-[border-color,box-shadow] duration-150 hover:border-accent-foreground/40 hover:shadow-md focus-within:border-accent-foreground/50 focus-within:shadow-md motion-reduce:transition-none">
      <div className="flex items-start gap-3.5 p-4 sm:p-5">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-accent text-accent-foreground">
          <Trophy size={20} aria-hidden="true" />
        </span>
        <div className="grid min-w-0 flex-1 gap-1.5 [overflow-wrap:anywhere]">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3 className="text-base font-bold leading-snug text-foreground sm:text-lg">
              {event.title}
            </h3>
            {event.status && (
              <StatusDotBadge status={eventStatusTone[event.status]}>
                {eventStatusLabel[event.status]}
              </StatusDotBadge>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {event.institution && (
              <span className="inline-flex items-center gap-1.5">
                <Building2 size={13} className="shrink-0" aria-hidden="true" />
                {event.institution}
              </span>
            )}
            {eventDates.length > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar size={13} className="shrink-0" aria-hidden="true" />
                {eventDates.join(' – ')}
              </span>
            )}
          </div>
        </div>
      </div>

      <ul className="mt-auto divide-y divide-border border-t border-border bg-background/40">
        {event.access.map(({ role, href, membership }) => {
          const { label, thaiLabel, desc, cta, Icon, tone } = roleMeta(role);
          const teamNames = membership?.teamNames?.join(' · ') ?? membership?.teamName;
          const sportsNames = membership?.assignedSports?.join(' · ');
          return (
            <li
              key={href}
              className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5"
            >
              <div className="grid min-w-0 gap-1 [overflow-wrap:anywhere]">
                <div className="flex flex-wrap items-center gap-2">
                  <Icon size={16} className="shrink-0 text-accent-foreground" aria-hidden="true" />
                  <StatusDotBadge status={tone}>
                    {thaiLabel} · {label}
                  </StatusDotBadge>
                  {!membership && (
                    <Badge variant="outline" className="text-[0.7rem] font-normal">
                      สิทธิ์ส่วนกลาง
                    </Badge>
                  )}
                </div>
                {teamNames ? (
                  <p className="text-xs font-medium text-foreground">ทีมที่ดูแล: {teamNames}</p>
                ) : sportsNames ? (
                  <p className="text-xs font-medium text-foreground">กีฬาที่รับผิดชอบ: {sportsNames}</p>
                ) : (
                  <p className="text-xs text-muted-foreground">{desc}</p>
                )}
              </div>
              <ShadcnButton asChild variant="default" size="sm" className="shrink-0 sm:ml-auto">
                <Link href={href}>
                  {membership ? cta : 'เข้าจัดการงานกีฬา'}
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </ShadcnButton>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-card px-4 py-2.5 sm:px-5">
        <span className="font-mono text-[0.7rem] text-muted-foreground">
          เส้นทางงาน: /e/{event.slug}
        </span>
        {event.publicLink && (
          <ShadcnButton asChild variant="ghost" size="sm" className="h-auto min-h-11 px-2.5 text-xs text-accent-foreground">
            <Link href={eventPath(event.slug)}>
              <ExternalLink size={14} aria-hidden="true" />
              ดูหน้าสาธารณะ
            </Link>
          </ShadcnButton>
        )}
      </div>
    </Card>
  );
}

export function WorkspaceScreen({ profile }: { profile: Session }) {
  const mode = useAuthMode();
  const auth = useAuth();
  const queryClient = useQueryClient();
  const directory = useAdminEventDirectory();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);
  const [refreshStatus, setRefreshStatus] = useState<'idle' | 'synced' | 'error'>('idle');
  const canRefresh = mode === 'real' && Boolean(auth.adapter.refreshWorkspaces);
  const hasPlatformControl =
    Boolean(profile.isSuperAdmin) ||
    profile.workspaces.some((item) => item.audience === 'super-admin');

  const bySlug = new Map<string, EventWorkspaces>();
  const eventMeta = new Map(directory.events.map((item) => [item.slug, item]));
  for (const item of profile.workspaces) {
    if (item.audience === 'super-admin') continue;
    const meta = eventMeta.get(item.slug);
    const status = item.eventStatus ?? (meta?.visibility ? meta.status : undefined);
    const event = bySlug.get(item.slug) ?? {
      slug: item.slug,
      title: workspaceDisplayTitle(item),
      institution: item.institutionName ?? meta?.institutionName,
      status,
      startDate: meta?.startDate,
      endDate: meta?.endDate,
      publicLink:
        mode === 'real' &&
        meta?.visibility !== 'private' &&
        (status === 'active' || status === 'archived'),
      access: [],
    };
    const href = workspacePath(item);
    if (!event.access.some((access) => access.href === href)) {
      event.access.push({ role: item.audience, href, membership: item });
    }
    bySlug.set(item.slug, event);
  }

  if (profile.isSuperAdmin && mode === 'real') {
    for (const item of directory.events) {
      if (!item.visibility) continue;
      const event = bySlug.get(item.slug) ?? {
        slug: item.slug,
        title: item.name,
        institution: item.institutionName,
        status: item.status,
        startDate: item.startDate,
        endDate: item.endDate,
        publicLink:
          item.visibility === 'public' &&
          (item.status === 'active' || item.status === 'archived'),
        access: [],
      };
      const href = eventPath(item.slug, '/manage');
      if (!event.access.some((access) => access.href === href)) {
        event.access.push({ role: 'super-admin', href });
      }
      bySlug.set(item.slug, event);
    }
  }

  const events = [...bySlug.values()];
  const activeCount = events.filter((event) => event.status === 'active').length;
  const totalAccessCount =
    events.reduce((sum, event) => sum + event.access.length, 0) + (hasPlatformControl ? 1 : 0);
  const roles = [...new Set(events.flatMap((event) => event.access.map(({ role }) => role)))];
  const statuses = [...new Set(events.flatMap(({ status }) => (status ? [status] : [])))];

  const query = search.trim().toLowerCase();
  const selectedRole = roles.some((role) => role === roleFilter) ? roleFilter : 'all';
  const selectedStatus = statuses.some((status) => status === statusFilter) ? statusFilter : 'all';
  const filteredEvents = events.flatMap((event) => {
    if (selectedStatus !== 'all' && selectedStatus !== event.status) return [];
    const eventMatches = [
      event.title,
      event.slug,
      event.institution,
      event.status && eventStatusLabel[event.status],
    ].some((value) => value?.toLowerCase().includes(query));
    const access = event.access.filter(
      ({ role, membership }) =>
        (selectedRole === 'all' || selectedRole === role) &&
        (eventMatches ||
          [
            roleMeta(role).label,
            roleMeta(role).thaiLabel,
            roleMeta(role).desc,
            membership?.label,
            membership?.teamName,
            ...(membership?.teamNames ?? []),
            ...(membership?.assignedSports ?? []),
          ].some((value) => value?.toLowerCase().includes(query))),
    );
    return access.length ? [{ ...event, access }] : [];
  });

  // Identify a single obvious primary quick-launch target for effortless 1-click entry.
  const firstActiveEvent = events.find((e) => e.status === 'active') ?? events[0];
  const primaryAccess = firstActiveEvent?.access[0];
  const quickLaunch = hasPlatformControl
    ? {
        label: 'เปิดศูนย์ควบคุมแพลตฟอร์ม',
        hint: 'จัดการงานกีฬาและบัญชีทั้งหมดในระบบ',
        href: '/super-admin/events',
      }
    : firstActiveEvent && primaryAccess
      ? {
          label: `${roleMeta(primaryAccess.role).cta} · ${firstActiveEvent.title}`,
          hint: primaryAccess.membership?.teamName
            ? `ทีม: ${primaryAccess.membership.teamNames?.join(' · ') ?? primaryAccess.membership.teamName}`
            : roleMeta(primaryAccess.role).desc,
          href: primaryAccess.href,
        }
      : undefined;

  const displayName = profile.name.trim() || profile.email;
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0] ?? '')
    .join('')
    .toUpperCase();

  function resetFilters() {
    setSearch('');
    setRoleFilter('all');
    setStatusFilter('all');
  }

  async function refreshWorkspaces() {
    if (refreshing || !auth.adapter.refreshWorkspaces) return;
    setRefreshing(true);
    setRefreshStatus('idle');
    try {
      const fresh = await auth.adapter.refreshWorkspaces();
      auth.session.updateProfile(fresh);
      if (fresh.isSuperAdmin) {
        await queryClient.invalidateQueries(
          {
            queryKey: ['versport', 'private', 'super-admin', 'switcher-events'],
          },
          { throwOnError: true },
        );
      }
      setRefreshStatus('synced');
    } catch {
      setRefreshStatus('error');
    } finally {
      setRefreshing(false);
    }
  }

  const platformShortcuts = [
    {
      href: '/super-admin/events',
      label: 'จัดการงานกีฬาทั้งหมด',
      hint: 'อนุมัติ ดูสถานะ และสลับเข้าจัดการงาน',
      icon: Trophy,
    },
    {
      href: '/super-admin/events/new',
      label: 'สร้างงานกีฬาใหม่',
      hint: 'ตั้งค่างานกีฬาและกำหนดสิทธิ์ผู้ดูแล',
      icon: Plus,
    },
    {
      href: '/super-admin/accounts',
      label: 'บัญชีผู้ใช้และสิทธิ์',
      hint: 'สร้างบัญชี ค้นหา และจัดการบทบาทกลาง',
      icon: Users,
    },
    ...(mode === 'real'
      ? [
          {
            href: '/super-admin/reports',
            label: 'รายงานและบันทึกเหตุการณ์',
            hint: 'ติดตามภาพรวมแพลตฟอร์มและประวัติระบบ',
            icon: BarChart3,
          },
        ]
      : []),
  ];

  return (
    <PlatformLayout
      heading="ศูนย์รวมพื้นที่ทำงาน"
      sectionLabel="พื้นที่ทำงานทั้งหมด"
      subtitle="เลือกงานกีฬาและบทบาทที่ต้องการเข้าจัดการ หรือสลับไปตั้งค่าบัญชีของคุณ"
      headingMeta={
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <StatusDotBadge status="live">
            <Compass size={12} aria-hidden="true" />
            หน้าหลักผู้ใช้งาน · /me/workspaces
          </StatusDotBadge>
        </div>
      }
      actions={
        <>
          {canRefresh && (
            <ShadcnButton
              type="button"
              variant="outline"
              onClick={() => void refreshWorkspaces()}
              disabled={refreshing}
            >
              <RefreshCw
                size={15}
                aria-hidden="true"
                className={refreshing ? 'motion-safe:animate-spin' : undefined}
              />
              {refreshing ? 'กำลังอัปเดต…' : 'รีเฟรชสิทธิ์'}
            </ShadcnButton>
          )}
          {quickLaunch && (
            <ShadcnButton asChild variant="default">
              <Link href={quickLaunch.href}>
                {hasPlatformControl ? 'เปิดศูนย์ควบคุม' : 'เข้าทำงานทันที'}
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </ShadcnButton>
          )}
        </>
      }
    >
      {/* 1. Welcome & Instant Quick-Launch Banner */}
      <Card className="border-border bg-card shadow-xs">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-6">
          <div className="flex min-w-0 items-center gap-3.5">
            <span
              className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary font-numeric text-base font-bold text-primary-foreground shadow-xs"
              aria-hidden="true"
            >
              {initials || <UserRound size={20} />}
            </span>
            <div className="min-w-0 [overflow-wrap:anywhere]">
              <p className="text-xs font-semibold text-accent-foreground">
                ยินดีต้อนรับกลับสู่ระบบ Versport
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-foreground sm:text-xl">
                สวัสดี {displayName}
              </h2>
              <p className="text-xs text-muted-foreground">{profile.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {quickLaunch && (
              <ShadcnButton asChild variant="default">
                <Link href={quickLaunch.href}>
                  <Sparkles size={15} aria-hidden="true" />
                  <span className="max-w-[260px] truncate">{quickLaunch.label}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </ShadcnButton>
            )}
            <ShadcnButton asChild variant="outline">
              <Link href="/me/account">
                <KeyRound size={15} aria-hidden="true" />
                บัญชีและความปลอดภัย
              </Link>
            </ShadcnButton>
            <ConfirmedLogoutActions />
          </div>
        </CardContent>
      </Card>

      {/* 2. Unified 4-Column KPI StatStrip */}
      <StatStrip
        label="สรุปพื้นที่ทำงานและสิทธิ์ของคุณ"
        items={[
          {
            key: 'events',
            label: 'งานกีฬาที่เข้าถึงได้',
            value: events.length,
            caption: 'ทั้งหมดในบัญชีนี้',
            icon: Trophy,
            tone: 'default',
            active: selectedStatus === 'all' && selectedRole === 'all',
            onClick: resetFilters,
          },
          {
            key: 'active',
            label: 'งานที่กำลังเปิดใช้งาน',
            value: activeCount,
            caption: activeCount > 0 ? 'คลิกเพื่อกรองเฉพาะงานเปิดอยู่' : 'ไม่มีงานเปิดอยู่ขณะนี้',
            icon: Calendar,
            tone: activeCount > 0 ? 'live' : 'default',
            active: selectedStatus === 'active',
            onClick: () =>
              setStatusFilter((current) => (current === 'active' ? 'all' : 'active')),
          },
          {
            key: 'roles',
            label: 'บทบาทที่ได้รับมอบหมาย',
            value: totalAccessCount,
            caption: hasPlatformControl ? 'รวมสิทธิ์ Super Admin' : 'แยกตามงานกีฬา',
            icon: Users,
            tone: 'finished',
          },
          hasPlatformControl
            ? {
                key: 'platform',
                label: 'ศูนย์ควบคุมส่วนกลาง',
                value: 'Super Admin',
                caption: 'จัดการระบบทั้งหมด',
                icon: ShieldCheck,
                tone: 'finished',
                href: '/super-admin/events',
              }
            : {
                key: 'account',
                label: 'บัญชีและความปลอดภัย',
                value: profile.isActive === false ? 'ปิดใช้งาน' : 'พร้อมใช้งาน',
                caption: 'แก้ไขชื่อ รหัสผ่าน และ MFA',
                icon: UserRound,
                tone: profile.isActive === false ? 'warning' : 'live',
                href: '/me/account',
              },
        ]}
      />

      {/* 3. Super Admin Platform Hub (only when user has platform control) */}
      {hasPlatformControl && (
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 pb-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-accent text-accent-foreground">
                <ShieldCheck size={20} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-base">ศูนย์ควบคุมแพลตฟอร์มส่วนกลาง</CardTitle>
                  <StatusDotBadge status="finished">Super Admin</StatusDotBadge>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  จัดการงานกีฬาทั้งหมด บัญชีกลาง รายงานแพลตฟอร์ม และประวัติเหตุการณ์
                </p>
              </div>
            </div>
            {mode === 'real' && (
              <ShadcnButton asChild variant="outline" size="sm">
                <Link href="/super-admin/audit-logs">
                  <History size={15} aria-hidden="true" />
                  บันทึกเหตุการณ์ระบบ
                </Link>
              </ShadcnButton>
            )}
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
              {platformShortcuts.map(({ href, label, hint, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5 transition-all hover:border-foreground/20 hover:bg-card hover:shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-accent-foreground">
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

      {/* 4. Event Workspaces Discovery & Selection */}
      <section aria-labelledby="event-workspaces" className="grid min-w-0 gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="event-workspaces" className="text-base font-bold text-foreground">
              เลือกงานกีฬาที่ต้องการเข้าทำงาน
            </h2>
            <p className="text-xs text-muted-foreground">
              กดปุ่มบทบาทภายใต้งานกีฬาเพื่อเข้าสู่พื้นที่ทำงานของงานนั้นได้ทันที
            </p>
          </div>
        </div>

        {refreshStatus === 'synced' && (
          <AuthAlert kind="success">อัปเดตสิทธิ์และรายการพื้นที่ทำงานเรียบร้อยแล้ว</AuthAlert>
        )}
        {refreshStatus === 'error' ? (
          <AuthAlert kind="error">ไม่สามารถรีเฟรชสิทธิ์ได้ กรุณาลองอีกครั้ง</AuthAlert>
        ) : (
          directory.error && (
            <AuthAlert kind="error">
              โหลดรายการงานกีฬาของแพลตฟอร์มไม่สำเร็จ กรุณากดรีเฟรชสิทธิ์
            </AuthAlert>
          )
        )}
        {directory.loading && (
          <p
            role="status"
            className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground"
          >
            กำลังโหลดงานกีฬาของแพลตฟอร์ม…
          </p>
        )}

        {events.length > 0 && (
          <TableCard>
            <TableToolbar
              className={roles.length > 1 ? 'border-b border-border' : 'border-b-0'}
              countText={`แสดง ${filteredEvents.length} จาก ${events.length} งาน`}
            >
              <SearchField
                label="ค้นหาพื้นที่ทำงาน"
                placeholder="ค้นหาชื่องานกีฬา สถาบัน ทีม หรือบทบาท..."
                value={search}
                onChange={setSearch}
              />
              {statuses.length > 1 && (
                <ShadcnSelect
                  aria-label="กรองตามสถานะงานกีฬา"
                  className="w-full sm:w-auto"
                  value={selectedStatus}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <option value="all">ทุกสถานะงาน</option>
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {eventStatusLabel[status]}
                    </option>
                  ))}
                </ShadcnSelect>
              )}
              {(query || selectedRole !== 'all' || selectedStatus !== 'all') && (
                <ShadcnButton type="button" variant="outline" onClick={resetFilters}>
                  ล้างตัวกรอง
                </ShadcnButton>
              )}
            </TableToolbar>

            {/* Quick 1-click Role Filter Pills */}
            {roles.length > 1 && (
              <div
                role="group"
                aria-label="กรองตามบทบาท"
                className="flex flex-wrap items-center gap-2 bg-muted/20 px-4 py-3 sm:px-5"
              >
                <span className="text-xs font-semibold text-muted-foreground">กรองบทบาท:</span>
                <ShadcnButton
                  type="button"
                  size="sm"
                  variant={selectedRole === 'all' ? 'default' : 'outline'}
                  aria-pressed={selectedRole === 'all'}
                  onClick={() => setRoleFilter('all')}
                  className="h-auto min-h-11 px-3 text-xs"
                >
                  ทุกบทบาท ({events.length})
                </ShadcnButton>
                {roles.map((role) => {
                  const meta = roleMeta(role);
                  const active = selectedRole === role;
                  return (
                    <ShadcnButton
                      key={role}
                      type="button"
                      size="sm"
                      variant={active ? 'default' : 'outline'}
                      aria-pressed={active}
                      onClick={() => setRoleFilter(active ? 'all' : role)}
                      className="h-auto min-h-11 px-3 text-xs"
                    >
                      <meta.Icon size={14} aria-hidden="true" />
                      {meta.thaiLabel}
                    </ShadcnButton>
                  );
                })}
              </div>
            )}
          </TableCard>
        )}

        {filteredEvents.length ? (
          <div className={`grid min-w-0 gap-4 ${events.length > 1 ? 'md:grid-cols-2' : ''}`}>
            {filteredEvents.map((event) => (
              <EventWorkspaceCard key={event.slug} event={event} />
            ))}
          </div>
        ) : (
          (events.length > 0 || (!directory.loading && !directory.error)) && (
            <Card className="p-4 sm:p-6">
              <EmptyPanel
                icon={Trophy}
                title={
                  events.length
                    ? 'ไม่พบพื้นที่ทำงานตามเงื่อนไขที่เลือก'
                    : 'ยังไม่มีพื้นที่ทำงานที่ได้รับมอบหมาย'
                }
                description={
                  events.length
                    ? 'ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองเพื่อดูงานกีฬาทั้งหมด'
                    : hasPlatformControl
                      ? 'คุณสามารถสร้างงานกีฬาใหม่จากศูนย์ควบคุมแพลตฟอร์มด้านบนได้ทันที'
                      : 'ติดต่อผู้ดูแลงานกีฬาเพื่อขอรับมอบหมายสิทธิ์เข้าร่วมงาน'
                }
                action={
                  events.length ? (
                    <ShadcnButton type="button" variant="outline" onClick={resetFilters}>
                      ล้างตัวกรองทั้งหมด
                    </ShadcnButton>
                  ) : hasPlatformControl ? (
                    <ShadcnButton asChild variant="default">
                      <Link href="/super-admin/events/new">
                        <Plus size={15} aria-hidden="true" />
                        สร้างงานกีฬาใหม่
                      </Link>
                    </ShadcnButton>
                  ) : undefined
                }
              />
            </Card>
          )
        )}
      </section>
    </PlatformLayout>
  );
}
