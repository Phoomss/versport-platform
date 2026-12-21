'use client';

import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BarChart3,
  Building2,
  Calendar,
  Check,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Copy,
  ExternalLink,
  History,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserCog,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { useAdminSwitcherEvents } from '../admin-events-context';
import type { Session, Workspace } from '../contracts';
import {
  EmptyPanel,
  SearchField,
  StatStrip,
  StatusDotBadge,
  TableCard,
  TableToolbar,
} from '../control-ui';
import { AccountControlLayout, AuthLayout } from '../layouts';
import { Button, Select } from '../primitives';
import { eventPath } from '../routes';
import { Action, dateLabel, Notice, timeLabel } from '../ui';
import { AuthError, validPassword } from './contracts';
import { MfaManagementSection, ProfileNameEditor } from './account-security';
import {
  AuthFeedback,
  AuthSpinner,
  NewPasswords,
  PasswordField,
  readPassword,
  useSubmission,
} from './forms';
import { workspacePath } from './membership';
import { useAuth, useAuthMode } from './provider';

function initials(name: string, email: string) {
  const source = (name || email).trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase();
  return source.slice(0, 2).toUpperCase() || 'U';
}

const eventStatusTone: Record<
  NonNullable<Workspace['eventStatus']>,
  'neutral' | 'warning' | 'live' | 'danger' | 'finished'
> = {
  draft: 'neutral',
  pending: 'warning',
  active: 'live',
  suspended: 'danger',
  archived: 'finished',
};

const eventStatusLabel: Record<NonNullable<Workspace['eventStatus']>, string> = {
  draft: 'Draft',
  pending: 'Pending',
  active: 'Active',
  suspended: 'Suspended',
  archived: 'Archived',
};

function roleMeta(audience: Workspace['audience']) {
  switch (audience) {
    case 'super-admin':
      return {
        label: 'Super Admin',
        desc: 'แพลตฟอร์มกลาง',
        cta: 'เปิดศูนย์ควบคุม',
        Icon: ShieldCheck,
        tone: 'finished' as const,
      };
    case 'manage':
      return {
        label: 'Event Admin',
        desc: 'จัดการงานกีฬา',
        cta: 'เข้าจัดการงานกีฬา',
        Icon: Trophy,
        tone: 'live' as const,
      };
    case 'scorekeeper':
      return {
        label: 'Scorekeeper',
        desc: 'บันทึกคะแนน',
        cta: 'เข้าบันทึกคะแนน',
        Icon: ClipboardCheck,
        tone: 'verified' as const,
      };
    case 'team-manager':
      return {
        label: 'Team Manager',
        desc: 'พื้นที่ทีม',
        cta: 'เปิดพื้นที่ทีม',
        Icon: Users,
        tone: 'warning' as const,
      };
  }
}

export function workspaceDisplayTitle(workspace: Workspace): string {
  if (workspace.audience === 'super-admin') return 'จัดการแพลตฟอร์มส่วนกลาง';
  if (workspace.eventName) return workspace.eventName;
  return (
    workspace.label.replace(/\s*·\s*(แอดมินงานกีฬา|ผู้บันทึกคะแนน|ผู้จัดการทีม).*$/, '').trim() ||
    workspace.label
  );
}

export function SessionGate({ pathname, forbidden }: { pathname: string; forbidden?: boolean }) {
  const { state } = useAuth();
  const expired = state.status === 'expired';
  const GateIcon = forbidden ? ShieldAlert : expired ? Clock : Lock;
  return (
    <AuthLayout
      title={forbidden ? 'ไม่สามารถเปิดพื้นที่นี้' : expired ? 'เซสชันหมดอายุ' : 'กรุณาเข้าสู่ระบบ'}
      subtitle={
        forbidden
          ? 'บัญชีปัจจุบันไม่มีสิทธิ์เข้าถึงเส้นทางนี้ กรุณาเลือกพื้นที่ทำงานที่คุณได้รับมอบหมาย'
          : expired
            ? 'เพื่อความปลอดภัย ระบบยุติเซสชันที่หมดอายุแล้ว กรุณาเข้าสู่ระบบใหม่อีกครั้ง'
            : 'พื้นที่นี้สงวนสิทธิ์เฉพาะเจ้าหน้าที่และผู้จัดการแข่งขันที่เข้าสู่ระบบแล้ว'
      }
    >
      <Card className="vs-auth-card rounded-2xl border border-border bg-card p-0 border-border/90 shadow-md">
        <CardContent className="grid gap-4 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                forbidden
                  ? 'bg-red-50 text-red-700'
                  : expired
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-accent text-accent-foreground'
              }`}
              aria-hidden="true"
            >
              <GateIcon size={20} />
            </span>
            <div className="min-w-0">
              <strong className="block text-sm font-bold text-foreground">
                {forbidden ? 'จำกัดสิทธิ์การเข้าถึง' : expired ? 'ต้องยืนยันตัวตนใหม่' : 'ต้องเข้าสู่ระบบก่อน'}
              </strong>
              <span className="block truncate font-mono text-xs text-muted-foreground">
                {pathname}
              </span>
            </div>
          </div>
          <Notice kind="error">
            {forbidden
              ? 'คุณไม่มีสิทธิ์เปิดพื้นที่นี้'
              : expired
                ? 'กรุณาเข้าสู่ระบบใหม่เพื่อดำเนินการต่อ'
                : 'กรุณาเข้าสู่ระบบก่อนเปิดพื้นที่นี้'}
          </Notice>
          <div className="grid gap-2.5">
            {forbidden ? (
              <Action href="/workspace" primary>
                <ArrowLeftRight size={15} aria-hidden="true" />
                เลือกพื้นที่ทำงาน
              </Action>
            ) : (
              <Action href={`/login?${new URLSearchParams({ returnTo: pathname })}`} primary>
                เข้าสู่ระบบ
                <ArrowRight size={15} aria-hidden="true" />
              </Action>
            )}
            <Action href="/">กลับหน้าสาธารณะ</Action>
          </div>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}

export function LogoutActions({
  allDevices,
  onRequestLogout,
}: {
  allDevices?: boolean;
  onRequestLogout?: (proceed: () => void) => void;
}) {
  const { logout } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState<'current' | 'all' | null>(null);

  function perform(all: boolean) {
    if (pending) return;
    setPending(all ? 'all' : 'current');
    void logout(all).then(
      () => router.replace('/login'),
      () => router.replace('/login?logout=unconfirmed'),
    );
  }
  function end(all: boolean) {
    if (onRequestLogout) onRequestLogout(() => perform(all));
    else perform(all);
  }

  return (
    <>
      <Button disabled={pending !== null} onClick={() => end(false)}>
        <LogOut size={15} aria-hidden="true" />
        {pending === 'current' ? <AuthSpinner label="กำลังออกจากระบบ…" /> : 'ออกจากระบบ'}
      </Button>
      {allDevices && (
        <Button
          disabled={pending !== null}
          onClick={() => end(true)}
          className="border-red-200 text-red-800 hover:bg-red-50"
        >
          {pending === 'all' ? <AuthSpinner label="กำลังออกจากระบบทุกอุปกรณ์…" /> : 'ออกจากระบบทุกอุปกรณ์'}
        </Button>
      )}
    </>
  );
}

function SidebarLogoutButton() {
  const { logout } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (pending) return;
        setPending(true);
        void logout(false).then(
          () => router.replace('/login'),
          () => router.replace('/login?logout=unconfirmed'),
        );
      }}
    >
      {pending ? 'กำลังออกจากระบบ…' : 'ออกจากระบบ'}
    </button>
  );
}

type EnrichedWorkspace = Workspace & {
  viaSuperAdmin?: boolean;
  startDate?: string | null;
  endDate?: string | null;
};

export function WorkspaceScreen({ profile }: { profile: Session }) {
  const mode = useAuthMode();
  const auth = useAuth();
  const queryClient = useQueryClient();
  const platformEvents = useAdminSwitcherEvents();

  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [refreshStatus, setRefreshStatus] = useState<'idle' | 'synced' | 'error'>('idle');

  const hasPlatformControl =
    Boolean(profile.isSuperAdmin) ||
    profile.workspaces.some((item) => item.audience === 'super-admin');

  const eventWorkspaces = useMemo<EnrichedWorkspace[]>(() => {
    const byKey = new Map<string, EnrichedWorkspace>();
    const eventMetaBySlug = new Map(platformEvents.map((ev) => [ev.slug, ev]));

    for (const item of profile.workspaces) {
      if (item.audience === 'super-admin') continue;
      const key = `${item.slug}:${item.audience}`;
      const meta = eventMetaBySlug.get(item.slug);
      byKey.set(key, {
        ...item,
        institutionName: item.institutionName ?? meta?.institutionName,
        eventStatus: item.eventStatus ?? meta?.status,
        startDate: meta?.startDate ?? null,
        endDate: meta?.endDate ?? null,
      });
    }

    if (profile.isSuperAdmin && mode === 'real') {
      for (const ev of platformEvents) {
        const key = `${ev.slug}:manage`;
        if (byKey.has(key)) continue;
        byKey.set(key, {
          slug: ev.slug,
          audience: 'manage',
          label: `${ev.name} · แอดมินงานกีฬา`,
          eventName: ev.name,
          institutionName: ev.institutionName,
          eventStatus: ev.status,
          viaSuperAdmin: true,
          startDate: ev.startDate ?? null,
          endDate: ev.endDate ?? null,
        });
      }
    }

    return [...byKey.values()];
  }, [profile.workspaces, profile.isSuperAdmin, mode, platformEvents]);

  const availableRoles = useMemo(
    () => [...new Set(eventWorkspaces.map((item) => item.audience))],
    [eventWorkspaces],
  );

  const availableStatuses = useMemo(
    () => [
      ...new Set(
        eventWorkspaces
          .map((item) => item.eventStatus)
          .filter((status): status is NonNullable<Workspace['eventStatus']> => Boolean(status)),
      ),
    ],
    [eventWorkspaces],
  );

  const query = search.trim().toLowerCase();
  const filteredEvents = useMemo(() => {
    return eventWorkspaces.filter((item) => {
      if (roleFilter !== 'all' && item.audience !== roleFilter) return false;
      if (statusFilter !== 'all' && item.eventStatus !== statusFilter) return false;
      if (!query) return true;
      const meta = roleMeta(item.audience);
      const statusText = item.eventStatus ? eventStatusLabel[item.eventStatus] : '';
      const haystack = [
        workspaceDisplayTitle(item),
        item.label,
        item.slug,
        item.institutionName ?? '',
        item.teamName ?? '',
        meta.label,
        meta.desc,
        statusText,
        ...(item.assignedSports ?? []),
      ];
      return haystack.some((val) => val.toLowerCase().includes(query));
    });
  }, [eventWorkspaces, roleFilter, statusFilter, query]);

  const activeEventsCount = useMemo(() => {
    const slugs = new Set<string>();
    for (const item of eventWorkspaces) {
      if (item.eventStatus === 'active' || !item.eventStatus) slugs.add(item.slug);
    }
    return slugs.size;
  }, [eventWorkspaces]);

  const totalWorkspacesCount = eventWorkspaces.length + (hasPlatformControl ? 1 : 0);

  const primaryRole = hasPlatformControl
    ? 'Super Admin'
    : eventWorkspaces[0]
      ? roleMeta(eventWorkspaces[0].audience).label
      : 'ผู้ใช้งาน';

  const hasActiveFilters = Boolean(query) || roleFilter !== 'all' || statusFilter !== 'all';

  async function handleRefreshWorkspaces() {
    if (refreshing || !auth.adapter.refreshWorkspaces) return;
    setRefreshing(true);
    setRefreshStatus('idle');
    try {
      const fresh = await auth.adapter.refreshWorkspaces();
      auth.session.updateProfile(fresh);
      if (fresh.isSuperAdmin) {
        await queryClient.invalidateQueries({
          queryKey: ['versport', 'private', 'super-admin', 'switcher-events'],
        });
      }
      setRefreshStatus('synced');
      window.setTimeout(() => setRefreshStatus('idle'), 3000);
    } catch {
      setRefreshStatus('error');
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <AccountControlLayout
      profile={profile}
      section="workspace"
      heading="เลือกพื้นที่ทำงาน"
      subtitle="เลือกศูนย์ควบคุมหรือพื้นที่งานกีฬาที่คุณได้รับสิทธิ์เพื่อเริ่มทำงานได้ทันที"
      headingMeta={
        totalWorkspacesCount > 0 ? (
          <StatusDotBadge status="live">{totalWorkspacesCount} พื้นที่พร้อมใช้งาน</StatusDotBadge>
        ) : undefined
      }
      headerActions={
        <>
          {mode === 'real' && auth.adapter.refreshWorkspaces && (
            <Button
              type="button"
              onClick={() => void handleRefreshWorkspaces()}
              disabled={refreshing}
            >
              <RefreshCw
                size={15}
                aria-hidden="true"
                className={refreshing ? 'animate-spin' : undefined}
              />
              {refreshing ? 'กำลังอัปเดต…' : 'รีเฟรชสิทธิ์'}
            </Button>
          )}
          <Action href="/account">
            <UserCog size={15} aria-hidden="true" />
            บัญชีและ MFA
          </Action>
          {hasPlatformControl && (
            <Action primary href="/super-admin/events/new" className="vs-btn-dark">
              <Plus size={15} aria-hidden="true" />
              สร้างงานใหม่
            </Action>
          )}
        </>
      }
      navigationAction={<SidebarLogoutButton />}
    >
      {refreshStatus === 'synced' && (
        <Notice kind="success">อัปเดตรายการสิทธิ์และพื้นที่ทำงานล่าสุดจากระบบเรียบร้อยแล้ว</Notice>
      )}
      {refreshStatus === 'error' && (
        <Notice kind="error">ไม่สามารถเชื่อมต่อเพื่อรีเฟรชสิทธิ์ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง</Notice>
      )}

      <StatStrip
        label="สรุปบัญชีและสิทธิ์การเข้าถึง"
        items={[
          {
            key: 'workspaces',
            label: 'พื้นที่ทำงานที่เข้าถึงได้',
            value: totalWorkspacesCount,
            caption: totalWorkspacesCount ? 'พร้อมเข้าใช้งานทันที' : 'รอการมอบหมายสิทธิ์',
            icon: Trophy,
            tone: totalWorkspacesCount ? 'live' : 'default',
          },
          {
            key: 'activeEvents',
            label: 'งานกีฬาที่เปิดใช้งาน',
            value: activeEventsCount,
            caption:
              eventWorkspaces.length > activeEventsCount
                ? `จากทั้งหมด ${eventWorkspaces.length} สิทธิ์งานกีฬา`
                : 'งานกีฬาที่พร้อมดำเนินการ',
            icon: Calendar,
            tone: activeEventsCount ? 'live' : 'default',
          },
          {
            key: 'role',
            label: 'บทบาทหลักของคุณ',
            value: primaryRole,
            caption: profile.email,
            icon: ShieldCheck,
            tone: hasPlatformControl ? 'finished' : 'default',
          },
          {
            key: 'mfa',
            label: 'ความปลอดภัย (MFA)',
            value: profile.mfaEnabled ? 'เปิดใช้งาน' : 'ยังไม่เปิด',
            caption: profile.mfaEnabled ? 'ป้องกันด้วย TOTP 2FA' : 'คลิกเพื่อตั้งค่า MFA',
            icon: KeyRound,
            tone: profile.mfaEnabled ? 'live' : 'warning',
            href: '/account',
          },
        ]}
      />

      {hasPlatformControl && (
        <TableCard className="overflow-hidden border-[#111710]/15 bg-card">
          <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-start gap-3.5">
              <span
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#111710] text-[#c6f432] shadow-xs"
                aria-hidden="true"
              >
                <ShieldCheck size={22} />
              </span>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-bold text-foreground">ศูนย์ควบคุมแพลตฟอร์มส่วนกลาง</h2>
                  <StatusDotBadge status="finished">Super Admin</StatusDotBadge>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                  สร้าง โคลน และควบคุมวงจรชีวิตงานกีฬาทุกสถาบัน จัดการบัญชีผู้ใช้ ออกรายงานรวม
                  และตรวจบันทึกเหตุการณ์ระบบ
                </p>
              </div>
            </div>
            <Action primary href="/super-admin/events" className="vs-btn-dark shrink-0">
              เปิดศูนย์ควบคุม
              <ArrowRight size={15} aria-hidden="true" />
            </Action>
          </div>
          <div className="grid grid-cols-2 gap-2 border-t border-border bg-muted/20 px-4 py-3 sm:grid-cols-4 sm:px-5">
            <Link
              href="/super-admin/events"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-[#86b817] hover:bg-accent/25"
            >
              <Trophy size={15} className="shrink-0 text-accent-foreground" aria-hidden="true" />
              <span className="truncate">งานกีฬาทั้งหมด</span>
            </Link>
            <Link
              href="/super-admin/accounts"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-[#86b817] hover:bg-accent/25"
            >
              <Users size={15} className="shrink-0 text-accent-foreground" aria-hidden="true" />
              <span className="truncate">บัญชีผู้ใช้และสิทธิ์</span>
            </Link>
            {mode === 'real' && (
              <>
                <Link
                  href="/super-admin/reports"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-[#86b817] hover:bg-accent/25"
                >
                  <BarChart3
                    size={15}
                    className="shrink-0 text-accent-foreground"
                    aria-hidden="true"
                  />
                  <span className="truncate">รายงานแพลตฟอร์ม</span>
                </Link>
                <Link
                  href="/super-admin/audit-logs"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-[#86b817] hover:bg-accent/25"
                >
                  <History
                    size={15}
                    className="shrink-0 text-accent-foreground"
                    aria-hidden="true"
                  />
                  <span className="truncate">บันทึกเหตุการณ์</span>
                </Link>
              </>
            )}
          </div>
        </TableCard>
      )}

      <TableCard>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-3.5 sm:px-5">
          <div>
            <h2 className="text-base font-bold text-foreground">พื้นที่ทำงานตามงานกีฬา</h2>
            <p className="text-xs text-muted-foreground">
              {hasPlatformControl
                ? 'งานกีฬาที่คุณได้รับมอบหมายและงานกีฬาในแพลตฟอร์มที่สามารถเข้าจัดการได้ทันที'
                : 'งานกีฬาและบทบาทที่บัญชีของคุณได้รับมอบหมายให้เข้าปฏิบัติงาน'}
            </p>
          </div>
        </div>

        <TableToolbar
          countText={`แสดง ${filteredEvents.length} จาก ${eventWorkspaces.length} รายการ`}
        >
          <SearchField
            label="ค้นหาพื้นที่ทำงาน"
            placeholder="ค้นหาชื่องานกีฬา สถาบัน บทบาท ทีม หรือชนิดกีฬา..."
            value={search}
            onChange={setSearch}
          />
          {availableRoles.length > 1 && (
            <Select
              aria-label="กรองตามบทบาท"
              value={roleFilter}
              onChange={(event) => setRoleFilter(event.target.value)}
            >
              <option value="all">บทบาท: ทั้งหมด</option>
              {availableRoles.map((role) => (
                <option key={role} value={role}>
                  {roleMeta(role).label}
                </option>
              ))}
            </Select>
          )}
          {availableStatuses.length > 1 && (
            <Select
              aria-label="กรองตามสถานะงานกีฬา"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">สถานะงาน: ทั้งหมด</option>
              {availableStatuses.map((status) => (
                <option key={status} value={status}>
                  {eventStatusLabel[status]}
                </option>
              ))}
            </Select>
          )}
          {hasActiveFilters && (
            <Button
              type="button"
              onClick={() => {
                setSearch('');
                setRoleFilter('all');
                setStatusFilter('all');
              }}
            >
              ล้างตัวกรอง
            </Button>
          )}
        </TableToolbar>

        <div className="p-4 sm:p-5" aria-label="รายการพื้นที่ทำงาน">
          {filteredEvents.length ? (
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
              {filteredEvents.map((item) => {
                const { label, cta, Icon, tone } = roleMeta(item.audience);
                const href = workspacePath(item);
                const title = workspaceDisplayTitle(item);
                const showPublicLink =
                  Boolean(item.slug) &&
                  (item.eventStatus === 'active' || item.eventStatus === 'archived');
                return (
                  <div
                    key={href}
                    className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-4 transition-all duration-150 hover:border-[#86b817] hover:shadow-xs sm:p-5"
                  >
                    <div className="flex items-start gap-3.5">
                      <span
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground"
                        aria-hidden="true"
                      >
                        <Icon size={20} />
                      </span>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusDotBadge status={tone}>{label}</StatusDotBadge>
                          {item.eventStatus && (
                            <StatusDotBadge status={eventStatusTone[item.eventStatus]}>
                              {eventStatusLabel[item.eventStatus]}
                            </StatusDotBadge>
                          )}
                          {item.viaSuperAdmin && (
                            <span className="rounded-full bg-muted px-2 py-0.5 text-[0.68rem] font-semibold text-muted-foreground">
                              สิทธิ์ส่วนกลาง
                            </span>
                          )}
                        </div>
                        <h3 className="truncate text-base font-bold text-foreground">{title}</h3>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          {item.institutionName && (
                            <span className="inline-flex min-w-0 items-center gap-1">
                              <Building2 size={12} className="shrink-0" aria-hidden="true" />
                              <span className="truncate">{item.institutionName}</span>
                            </span>
                          )}
                          {item.slug && (
                            <span className="rounded bg-muted/60 px-1.5 py-0.5 font-mono text-[0.72rem]">
                              /e/{item.slug}
                            </span>
                          )}
                          {item.teamName && (
                            <span className="inline-flex items-center gap-1 font-medium text-foreground/85">
                              <Users size={12} className="shrink-0" aria-hidden="true" />
                              {item.teamName}
                            </span>
                          )}
                        </div>
                        {(item.startDate || item.endDate) && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Calendar size={12} className="shrink-0" aria-hidden="true" />
                            <span>
                              {item.startDate ? dateLabel(item.startDate) : '—'}
                              {item.endDate ? ` – ${dateLabel(item.endDate)}` : ''}
                            </span>
                          </div>
                        )}
                        {item.assignedSports && item.assignedSports.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {item.assignedSports.map((sport) => (
                              <span
                                key={sport}
                                className="rounded-md bg-muted/70 px-2 py-0.5 text-[0.72rem] font-medium text-foreground/85"
                              >
                                {sport}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
                      <Link
                        href={href}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#c6f432] px-4 text-sm font-bold text-[#111710] transition-colors hover:bg-[#b5e424] sm:flex-initial"
                      >
                        <span>{cta}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                      {showPublicLink && (
                        <Link
                          href={eventPath(item.slug)}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted/60"
                        >
                          <ExternalLink size={14} aria-hidden="true" />
                          <span>หน้าสาธารณะ</span>
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyPanel
              icon={Trophy}
              title={
                eventWorkspaces.length ? 'ไม่พบพื้นที่ทำงานตามเงื่อนไขที่เลือก' : 'ยังไม่มีพื้นที่ทำงานที่ได้รับมอบหมาย'
              }
              description={
                eventWorkspaces.length
                  ? 'ลองล้างคำค้นหาหรือเปลี่ยนตัวกรองบทบาท/สถานะเพื่อดูรายการทั้งหมด'
                  : hasPlatformControl
                    ? 'คุณสามารถสร้างงานกีฬาใหม่จากศูนย์ควบคุม Super Admin เพื่อเริ่มต้นได้ทันที'
                    : 'กรุณาติดต่อ Super Admin หรือ Event Admin เพื่อมอบหมายสิทธิ์เข้าใช้งานงานกีฬา แล้วกดรีเฟรชสิทธิ์'
              }
              action={
                eventWorkspaces.length ? (
                  <Button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setRoleFilter('all');
                      setStatusFilter('all');
                    }}
                  >
                    ล้างตัวกรองทั้งหมด
                  </Button>
                ) : hasPlatformControl ? (
                  <Action primary href="/super-admin/events/new">
                    <Plus size={15} aria-hidden="true" />
                    สร้างงานกีฬาใหม่
                  </Action>
                ) : mode === 'real' && auth.adapter.refreshWorkspaces ? (
                  <Button
                    type="button"
                    onClick={() => void handleRefreshWorkspaces()}
                    disabled={refreshing}
                  >
                    <RefreshCw
                      size={15}
                      aria-hidden="true"
                      className={refreshing ? 'animate-spin' : undefined}
                    />
                    ตรวจสอบสิทธิ์อีกครั้ง
                  </Button>
                ) : undefined
              }
            />
          )}
        </div>
      </TableCard>
    </AccountControlLayout>
  );
}

export function Account({ profile }: { profile: Session }) {
  const params = useSearchParams();
  const change = profile.mustChangePassword || params.get('change') === '1';
  const submission = useSubmission();
  const router = useRouter();
  const auth = useAuth();
  const [copiedEmail, setCopiedEmail] = useState(false);

  function copyEmail() {
    void navigator.clipboard?.writeText(profile.email);
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  }

  if (!change) {
    const primaryRole = profile.isSuperAdmin
      ? 'Super Admin'
      : profile.workspaces[0]
        ? roleMeta(profile.workspaces[0].audience).label
        : 'ผู้ใช้งาน';

    return (
      <AccountControlLayout
        profile={profile}
        section="account"
        heading="บัญชีของฉัน"
        subtitle="จัดการข้อมูลส่วนตัว การยืนยันตัวตนสองชั้น (MFA) รหัสผ่าน และเซสชันการใช้งาน"
        headingMeta={
          <StatusDotBadge status={profile.mfaEnabled ? 'live' : 'warning'}>
            {profile.mfaEnabled ? 'MFA เปิดใช้งาน' : 'MFA ยังไม่เปิด'}
          </StatusDotBadge>
        }
        headerActions={
          <>
            <Action href="/workspace">
              <ArrowLeftRight size={15} aria-hidden="true" />
              เลือกพื้นที่ทำงาน
            </Action>
            <Action href="/account?change=1" primary>
              <KeyRound size={15} aria-hidden="true" />
              เปลี่ยนรหัสผ่าน
            </Action>
          </>
        }
        navigationAction={<SidebarLogoutButton />}
      >
        <StatStrip
          label="ภาพรวมบัญชีและความปลอดภัย"
          items={[
            {
              key: 'role',
              label: 'บทบาทหลัก',
              value: primaryRole,
              caption: `${profile.workspaces.length} พื้นที่ทำงาน`,
              icon: ShieldCheck,
              tone: profile.isSuperAdmin ? 'finished' : 'default',
              href: '/workspace',
            },
            {
              key: 'mfa',
              label: 'การยืนยันตัวตน (MFA)',
              value: profile.mfaEnabled ? 'เปิดใช้งาน' : 'ยังไม่เปิด',
              caption: profile.mfaEnabled ? 'ปลอดภัยด้วย TOTP' : 'แนะนำให้ตั้งค่า',
              icon: ShieldCheck,
              tone: profile.mfaEnabled ? 'live' : 'warning',
            },
            {
              key: 'lastLogin',
              label: 'เข้าสู่ระบบล่าสุด',
              value: profile.lastLoginAt ? dateLabel(profile.lastLoginAt) : 'เซสชันปัจจุบัน',
              caption: profile.lastLoginAt ? `${timeLabel(profile.lastLoginAt)} น.` : 'ใช้งานอยู่ขณะนี้',
              icon: Calendar,
              tone: 'default',
            },
            {
              key: 'passwordChanged',
              label: 'เปลี่ยนรหัสผ่านล่าสุด',
              value: profile.passwordChangedAt
                ? dateLabel(profile.passwordChangedAt)
                : 'ยังไม่เคยเปลี่ยน',
              caption: profile.passwordChangedAt
                ? `${timeLabel(profile.passwordChangedAt)} น.`
                : 'เปลี่ยนได้ทุกเมื่อ',
              icon: KeyRound,
              tone: 'default',
              href: '/account?change=1',
            },
          ]}
        />

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="vs-stack">
            <TableCard className="p-5">
              <div className="vs-stack">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span
                      className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-bold shadow-xs ${
                        profile.isSuperAdmin
                          ? 'bg-[#111710] text-[#c6f432]'
                          : 'bg-[#c6f432] text-[#111710]'
                      }`}
                      aria-hidden="true"
                    >
                      {initials(profile.name, profile.email)}
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-bold text-foreground">
                        {profile.email}
                      </h2>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-semibold text-foreground/90">{profile.name}</span>
                        {profile.username && (
                          <span className="rounded bg-muted/60 px-1.5 py-0.5 font-mono text-[0.73rem]">
                            @{profile.username}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                  >
                    {copiedEmail ? (
                      <>
                        <Check size={13} className="text-emerald-600" aria-hidden="true" />
                        <span className="text-emerald-700">คัดลอกอีเมลแล้ว</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} aria-hidden="true" />
                        <span>คัดลอกอีเมล</span>
                      </>
                    )}
                  </button>
                </div>

                <ProfileNameEditor profile={profile} />
              </div>
            </TableCard>

            <TableCard className="p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-foreground">พื้นที่ทำงานที่ได้รับสิทธิ์</h2>
                  <p className="text-xs text-muted-foreground">
                    งานกีฬาและบทบาทที่บัญชีของคุณสามารถเข้าจัดการได้
                  </p>
                </div>
                <Link
                  href="/workspace"
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted/50"
                >
                  ดูทั้งหมด
                  <ChevronRight size={14} aria-hidden="true" />
                </Link>
              </div>
              {profile.workspaces.length ? (
                <ul className="divide-y divide-border rounded-xl border border-border">
                  {profile.workspaces.map((item) => {
                    const { label, Icon, tone } = roleMeta(item.audience);
                    const href = workspacePath(item);
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          className="flex min-h-[56px] items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-muted/25"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span
                              className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                item.audience === 'super-admin'
                                  ? 'bg-[#111710] text-[#c6f432]'
                                  : 'bg-accent text-accent-foreground'
                              }`}
                            >
                              <Icon size={15} aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                              <strong className="block truncate text-sm font-semibold text-foreground">
                                {workspaceDisplayTitle(item)}
                              </strong>
                              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                                <StatusDotBadge status={tone}>{label}</StatusDotBadge>
                                {item.eventStatus && (
                                  <StatusDotBadge status={eventStatusTone[item.eventStatus]}>
                                    {eventStatusLabel[item.eventStatus]}
                                  </StatusDotBadge>
                                )}
                                {item.institutionName && (
                                  <span className="truncate">{item.institutionName}</span>
                                )}
                                {item.teamName && (
                                  <span className="truncate font-medium text-foreground/80">
                                    · {item.teamName}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <ChevronRight
                            size={16}
                            aria-hidden="true"
                            className="shrink-0 text-muted-foreground"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <EmptyPanel
                  icon={Trophy}
                  title="ยังไม่มีพื้นที่ทำงานที่ได้รับมอบหมาย"
                  description="เมื่อได้รับสิทธิ์ในงานกีฬา รายการจะปรากฏที่นี่โดยอัตโนมัติ"
                />
              )}
            </TableCard>
          </div>

          <div className="vs-stack">
            <MfaManagementSection profile={profile} />

            <TableCard className="p-5">
              <div className="vs-stack" aria-label="รหัสผ่านและเซสชัน">
                <div className="flex items-start gap-2.5">
                  <span
                    className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground"
                    aria-hidden="true"
                  >
                    <KeyRound size={18} />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-foreground">รหัสผ่านและเซสชัน</h2>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      เปลี่ยนรหัสผ่านหรือเพิกถอนการเข้าสู่ระบบในทุกอุปกรณ์ที่เปิดค้างอยู่ทันที
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <LogoutActions allDevices />
                </div>
              </div>
            </TableCard>
          </div>
        </div>
      </AccountControlLayout>
    );
  }

  const passwordForm = (
    <TableCard className="p-5 sm:p-6">
      <form
        method="post"
        className="vs-stack vs-auth-form [&_input]:min-h-12 [&_input]:rounded-xl [&_input]:border-input [&_input]:bg-card [&_input]:px-3.5 [&_input:disabled]:cursor-wait [&_input:disabled]:opacity-[0.65] motion-reduce:[&_input]:transition-none gap-4"
        aria-busy={submission.pending || undefined}
        onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const fields = new FormData(form);
          void submission.run(async () => {
            const password = readPassword(fields, validPassword);
            const current = String(fields.get('currentPassword') ?? '');
            if (password === current) throw new AuthError('PASSWORD_POLICY');
            try {
              await auth.adapter.changePassword(current, password);
            } catch (error) {
              if (error instanceof AuthError && error.code === 'SESSION_EXPIRED') {
                auth.invalidate();
                router.replace('/login');
              }
              throw error;
            }
            form.reset();
            auth.invalidate();
            router.replace('/login?changed=1');
          });
        }}
      >
        <PasswordField
          label="รหัสผ่านปัจจุบัน"
          name="currentPassword"
          autoComplete="current-password"
          placeholder="กรอกรหัสผ่านปัจจุบัน"
          disabled={submission.pending}
        />
        <NewPasswords disabled={submission.pending} />
        <AuthFeedback error={submission.error} />
        <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-4">
          <Button primary type="submit" disabled={submission.pending}>
            {submission.pending ? <AuthSpinner label="กำลังบันทึก…" /> : 'บันทึก'}
          </Button>
          {!profile.mustChangePassword && <Action href="/account">ยกเลิก</Action>}
        </div>
      </form>
    </TableCard>
  );

  if (profile.mustChangePassword) {
    return (
      <AuthLayout title="เปลี่ยนรหัสผ่าน" subtitle="หลังเปลี่ยนรหัสผ่าน กรุณาเข้าสู่ระบบอีกครั้ง">
        <Notice kind="warning">เปลี่ยนรหัสผ่านก่อนเปิดพื้นที่ทำงาน</Notice>
        {passwordForm}
        <LogoutActions />
      </AuthLayout>
    );
  }

  return (
    <AccountControlLayout
      profile={profile}
      section="account"
      heading="เปลี่ยนรหัสผ่าน"
      subtitle="หลังเปลี่ยนรหัสผ่าน ระบบจะออกจากระบบทุกอุปกรณ์เพื่อให้คุณเข้าสู่ระบบใหม่"
      breadcrumbs={[{ label: 'บัญชีของฉัน', href: '/account' }, { label: 'เปลี่ยนรหัสผ่าน' }]}
      headerActions={
        <Action href="/account">
          <ArrowLeft size={15} aria-hidden="true" />
          กลับบัญชีของฉัน
        </Action>
      }
      navigationAction={<SidebarLogoutButton />}
    >
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_320px]">
        {passwordForm}
        <TableCard className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles size={15} className="text-accent-foreground" aria-hidden="true" />
            <h2 className="text-sm font-bold text-foreground">ข้อกำหนดความปลอดภัย</h2>
          </div>
          <ul className="space-y-2.5 text-xs text-muted-foreground">
            <li className="flex items-start gap-2">
              <Check size={14} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>ความยาวอย่างน้อย 10–128 ตัวอักษร (ไม่นับช่องว่างหัวท้าย)</span>
            </li>
            <li className="flex items-start gap-2">
              <Check size={14} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>ต้องไม่ซ้ำกับรหัสผ่านปัจจุบันที่ใช้งานอยู่</span>
            </li>
            <li className="flex items-start gap-2">
              <Check size={14} className="mt-0.5 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>เมื่อบันทึกสำเร็จ เซสชันในทุกอุปกรณ์จะถูกเพิกถอนทันทีเพื่อความปลอดภัยสูงสุด</span>
            </li>
          </ul>
        </TableCard>
      </div>
    </AccountControlLayout>
  );
}
