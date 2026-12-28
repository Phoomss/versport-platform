'use client';

import { ShadcnButton } from '@/components/ui/button';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Ban,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShieldPlus,
  Sparkles,
  Trophy,
  Unlock,
  UserCog,
  UserPlus,
  Users,
  Wand2,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAuth, useAuthMode } from '../auth/provider';
import {
  EmptyPanel,
  SearchField,
  StatStrip,
  StatusDotBadge,
  TableCard,
  TableFooter,
  TableToolbar,
} from '../control-ui';
import { Button, Dialog, FormField, Input, Select } from '../primitives';
import { dateLabel, ErrorNotice, Notice, timeLabel } from '../ui';
import { eventPath as tenantEventPath, type ScreenRoute } from '../routes';
import { ConfirmChange, formText, usePlatformSubmission, useRecordList } from './controls';
import {
  accountStatus,
  PlatformError,
  type Membership,
  type PlatformSnapshot,
  type SuperAdminAdapter,
} from './contracts';
import { PlatformLayout } from './shell';

type User = PlatformSnapshot['users'][number];
type AccountProps = {
  data: PlatformSnapshot;
  adapter: SuperAdminAdapter;
  refresh: () => Promise<void>;
};
const roles: Record<Membership['role'], string> = {
  event_admin: 'Event Admin',
  scorekeeper: 'Scorekeeper',
  team_manager: 'Team Manager',
};
const roleDescriptions: Record<Membership['role'], string> = {
  event_admin: 'จัดการข้อมูล ตาราง ผลการแข่งขัน และทีมงานในงานนี้',
  scorekeeper: 'บันทึกคะแนนในชนิดกีฬาที่ได้รับมอบหมาย',
  team_manager: 'จัดการข้อมูลผู้เข้าแข่งขันและรายการสมัครของทีมที่เลือก',
};
const assignRoleLabel = 'กำหนดบทบาทในงาน';

function selectedRole(value: string): Membership['role'] {
  if (value === 'event_admin' || value === 'scorekeeper' || value === 'team_manager') return value;
  throw new PlatformError('กรุณาเลือกบทบาทในงาน', 'role');
}

function membershipTeam(form: FormData, role: Membership['role']) {
  if (role !== 'team_manager') return undefined;
  const teamId = formText(form, 'teamId');
  if (!teamId) throw new PlatformError('กรุณาเลือกทีมที่รับผิดชอบ', 'teamId');
  return teamId;
}

function MembershipScopeFields({
  adapter,
  slug,
  role,
  teamId = '',
  allowSportAssignment = false,
}: {
  adapter: SuperAdminAdapter;
  slug?: string;
  role: Membership['role'];
  teamId?: string;
  allowSportAssignment?: boolean;
}) {
  const { state } = useAuth();
  const kind =
    role === 'team_manager'
      ? 'teams'
      : role === 'scorekeeper' && allowSportAssignment
        ? 'sports'
        : undefined;
  const query = useQuery({
    queryKey: ['versport', 'private', 'super-admin', 'membership-scope', state.epoch, slug, kind],
    queryFn: () => adapter.listMembershipScope!(slug!, kind!),
    enabled: Boolean(slug && kind && adapter.listMembershipScope),
  });

  if (!slug || !kind || !adapter.listMembershipScope) return null;
  if (query.isPending) return <Notice>กำลังโหลดข้อมูลของงานที่เลือก…</Notice>;
  if (query.isError) {
    return (
      <div className="grid justify-items-start gap-2">
        <ErrorNotice error={query.error} />
        <Button type="button" onClick={() => void query.refetch()}>
          ลองโหลดอีกครั้ง
        </Button>
      </div>
    );
  }
  if (kind === 'teams') {
    return (
      <FormField label="ทีมที่รับผิดชอบ">
        <Select name="teamId" required defaultValue={teamId}>
          <option value="">{query.data.length ? 'เลือกทีม' : 'ยังไม่มีทีมในงานนี้'}</option>
          {query.data.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </Select>
      </FormField>
    );
  }
  return (
    <fieldset className="m-0 grid max-h-48 gap-1 overflow-y-auto rounded-xl border border-border px-3 py-2">
      <legend className="px-1 text-sm font-semibold">กีฬาที่รับผิดชอบ (เลือกภายหลังได้)</legend>
      {query.data.length ? (
        query.data.map(({ id, name }) => (
          <label key={id} className="flex min-h-11 items-center gap-3 text-sm">
            <input
              type="checkbox"
              name="sportIds"
              value={id}
              className="size-4 shrink-0 accent-primary"
            />
            {name}
          </label>
        ))
      ) : (
        <p className="text-sm text-muted-foreground">ยังไม่มีชนิดกีฬาในงานนี้</p>
      )}
    </fieldset>
  );
}

const statuses = ['Active', 'Pending', 'Suspended'] as const;
const statusTones = {
  Active: 'live',
  Pending: 'warning',
  Suspended: 'danger',
} as const;

function initialsOf(user: Pick<User, 'fullName' | 'username' | 'email'>) {
  const source = (user.fullName || user.username || user.email || 'U').trim();
  return source.slice(0, 2).toUpperCase();
}

function suggestUsernameFromEmail(email: string) {
  const prefix = email.split('@')[0] ?? '';
  const cleaned = prefix
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 64);
  return cleaned.length >= 3 ? cleaned : '';
}

function formatDateTime(value?: string | null) {
  if (!value) return 'ยังไม่เคยมีข้อมูล';
  return `${dateLabel(value)} · ${timeLabel(value)} น.`;
}

export function AccountWorkspace({
  route,
  data,
  adapter,
  refresh,
}: AccountProps & { route: ScreenRoute }) {
  const mode = useAuthMode();
  const searchParams = useSearchParams();
  const preselectedEventId = searchParams.get('assignEvent') ?? '';
  const [view, setView] = useState<'list' | 'create' | 'detail' | 'assign'>(() =>
    preselectedEventId ? 'assign' : 'list',
  );
  const [selected, setSelected] = useState<string>();
  const [feedback, setFeedback] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'name' | 'lastLogin'>('default');
  const [securityFilter, setSecurityFilter] = useState<'' | 'locked' | 'mustChangePassword'>('');

  const user = data.users.find(({ id }) => id === selected);

  const sortedUsers =
    sortBy === 'name'
      ? [...data.users].sort((a, b) =>
          (a.fullName || a.username).localeCompare(b.fullName || b.username, 'th'),
        )
      : sortBy === 'lastLogin'
        ? [...data.users].sort((a, b) => {
            const ta = a.lastLoginAt ? Date.parse(a.lastLoginAt) : 0;
            const tb = b.lastLoginAt ? Date.parse(b.lastLoginAt) : 0;
            return tb - ta;
          })
        : data.users;

  const list = useRecordList(
    sortedUsers,
    (item, search, [status, role]) => {
      if (status && status !== accountStatus(item)) return false;
      if (role && item.isSuperAdmin !== (role === 'platform')) return false;
      if (securityFilter === 'locked' && !item.isLocked) return false;
      if (securityFilter === 'mustChangePassword' && !(item.isActive && item.mustChangePassword))
        return false;
      return [item.username, item.email, item.fullName].some((value) =>
        value.toLowerCase().includes(search),
      );
    },
    mode === 'real' ? 10 : 3,
  );

  function navigate(next: typeof view, id?: string, message = '') {
    setSelected(id);
    setView(next);
    setFeedback(message);
  }

  if (view === 'create')
    return (
      <PlatformLayout
        route={route}
        heading="สร้างบัญชีผู้ใช้"
        subtitle="สร้างบัญชีใหม่พร้อมส่งลิงก์เปิดใช้งาน 24 ชม. หรือกำหนดรหัสผ่านเริ่มต้นทันที"
        headerActions={
          <Button onClick={() => navigate('list')}>
            <ArrowLeft size={15} aria-hidden="true" />
            กลับรายการบัญชี
          </Button>
        }
      >
        <CreateAccount
          adapter={adapter}
          refresh={refresh}
          onCancel={() => navigate('list')}
          onCreated={(id, queued) =>
            navigate(
              'detail',
              id,
              queued
                ? mode === 'real'
                  ? 'สร้างบัญชีแล้ว · ส่งอีเมลคำขอเปิดใช้งานแล้ว (หมดอายุภายใน 24 ชม.)'
                  : 'สร้างบัญชีแล้ว · เข้าคิวส่งคำขอเปิดใช้งาน (จำลอง)'
                : 'สร้างบัญชีและเปิดใช้งานพร้อมใช้งานแล้ว',
            )
          }
        />
      </PlatformLayout>
    );

  if (view === 'assign')
    return (
      <PlatformLayout
        route={route}
        heading={assignRoleLabel}
        subtitle="เลือกบัญชี งานกีฬา และบทบาทที่จะมอบให้"
        headerActions={
          <Button onClick={() => navigate(user ? 'detail' : 'list', user?.id)}>
            <ArrowLeft size={15} aria-hidden="true" />
            กลับรายการบัญชี
          </Button>
        }
      >
        <AssignEventRole
          data={data}
          adapter={adapter}
          refresh={refresh}
          selected={selected}
          initialEventId={preselectedEventId}
          onCancel={() => navigate(user ? 'detail' : 'list', user?.id)}
          onAssigned={(id, role) => navigate('detail', id, `แต่งตั้ง ${roles[role]} แล้ว`)}
        />
      </PlatformLayout>
    );

  if (view === 'detail' && user)
    return (
      <PlatformLayout
        route={route}
        heading="จัดการบัญชี"
        subtitle={`${user.email} · ${accountStatus(user)}`}
        headingMeta={
          <StatusDotBadge status={statusTones[accountStatus(user)]}>
            {accountStatus(user)}
          </StatusDotBadge>
        }
        headerActions={
          <Button onClick={() => navigate('list')}>
            <ArrowLeft size={15} aria-hidden="true" />
            กลับรายการบัญชี
          </Button>
        }
      >
        <AccountDetail
          key={user.id}
          user={user}
          data={data}
          adapter={adapter}
          refresh={refresh}
          feedback={feedback}
          onFeedback={setFeedback}
          onAssign={() => navigate('assign', user.id)}
        />
      </PlatformLayout>
    );

  const activeStatusFilter = list.filters[0] ?? '';
  const hasFilters = Boolean(list.search || list.filters[0] || list.filters[1] || securityFilter);
  const lockedCount = data.users.filter((u) => u.isLocked).length;
  const mustChangeCount = data.users.filter((u) => u.isActive && u.mustChangePassword).length;
  const hasAssignableEvents = data.events.some(({ status }) => status !== 'archived');

  return (
    <PlatformLayout
      route={route}
      heading="บัญชีผู้ใช้"
      subtitle="จัดการบัญชีระดับแพลตฟอร์ม ความปลอดภัย และสิทธิ์การเข้าถึงแต่ละงานกีฬา"
      headerActions={
        <>
          <Button
            onClick={() => navigate('assign')}
            disabled={!data.users.length || !hasAssignableEvents}
          >
            <ShieldPlus size={16} aria-hidden="true" />
            {assignRoleLabel}
          </Button>
          <ShadcnButton
            type="button"
            variant="default"
            className="border-[#111710] bg-[#111710] text-white hover:bg-[#232e21] hover:brightness-100"
            onClick={() => navigate('create')}
          >
            <UserPlus size={16} aria-hidden="true" />
            สร้างบัญชี
          </ShadcnButton>
        </>
      }
    >
      <StatStrip
        label="สรุปจำนวนบัญชีตามสถานะ"
        items={[
          {
            key: 'all',
            label: 'บัญชีทั้งหมด',
            value: data.users.length,
            caption: 'ผู้ใช้งานในระบบ',
            icon: Users,
            tone: 'default',
            active: activeStatusFilter === '' && securityFilter === '',
            onClick: () => {
              list.changeFilter(0, '');
              setSecurityFilter('');
            },
          },
          {
            key: 'Active',
            label: 'ใช้งานอยู่',
            value: data.users.filter((u) => accountStatus(u) === 'Active').length,
            caption: 'Active',
            icon: CheckCircle2,
            tone: 'live',
            active: activeStatusFilter === 'Active',
            onClick: () => {
              setSecurityFilter('');
              list.changeFilter(0, activeStatusFilter === 'Active' ? '' : 'Active');
            },
          },
          {
            key: 'Pending',
            label: 'รอเปิดใช้งาน',
            value: data.users.filter((u) => accountStatus(u) === 'Pending').length,
            caption: 'Pending',
            icon: Clock,
            tone: 'warning',
            active: activeStatusFilter === 'Pending',
            onClick: () => {
              setSecurityFilter('');
              list.changeFilter(0, activeStatusFilter === 'Pending' ? '' : 'Pending');
            },
          },
          {
            key: 'Suspended',
            label: 'ถูกระงับ',
            value: data.users.filter((u) => accountStatus(u) === 'Suspended').length,
            caption: 'Suspended',
            icon: Ban,
            tone: 'danger',
            active: activeStatusFilter === 'Suspended',
            onClick: () => {
              setSecurityFilter('');
              list.changeFilter(0, activeStatusFilter === 'Suspended' ? '' : 'Suspended');
            },
          },
        ]}
      />

      {mode === 'real' && (lockedCount > 0 || mustChangeCount > 0) && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-950">
          <span className="font-semibold">รายการด้านความปลอดภัย:</span>
          {lockedCount > 0 && (
            <ShadcnButton
              variant="ghost"
              type="button"
              onClick={() => setSecurityFilter(securityFilter === 'locked' ? '' : 'locked')}
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 font-semibold transition-colors ${
                securityFilter === 'locked'
                  ? 'border-red-500 bg-red-600 text-white'
                  : 'border-red-200 bg-white text-red-800 hover:bg-red-50'
              }`}
            >
              <Lock size={13} aria-hidden="true" />
              ถูกล็อกชั่วคราว ({lockedCount})
            </ShadcnButton>
          )}
          {mustChangeCount > 0 && (
            <ShadcnButton
              variant="ghost"
              type="button"
              onClick={() =>
                setSecurityFilter(
                  securityFilter === 'mustChangePassword' ? '' : 'mustChangePassword',
                )
              }
              className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 font-semibold transition-colors ${
                securityFilter === 'mustChangePassword'
                  ? 'border-amber-600 bg-amber-600 text-white'
                  : 'border-amber-300 bg-white text-amber-900 hover:bg-amber-100'
              }`}
            >
              <KeyRound size={13} aria-hidden="true" />
              ต้องเปลี่ยนรหัสผ่าน ({mustChangeCount})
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
                  className="inline-flex min-h-[44px] items-center text-xs font-semibold text-accent-foreground underline underline-offset-4 hover:opacity-80"
                  onClick={() => {
                    list.changeSearch('');
                    list.changeFilter(0, '');
                    list.changeFilter(1, '');
                    setSecurityFilter('');
                  }}
                >
                  ล้างตัวกรอง
                </ShadcnButton>
              )}
            </span>
          }
        >
          <SearchField
            label="ค้นหาบัญชี"
            placeholder="ค้นหาบัญชี... (อีเมล, ชื่อผู้ใช้ หรือชื่อที่แสดง)"
            value={list.search}
            onChange={list.changeSearch}
          />
          <Select
            aria-label="สถานะบัญชี"
            className="w-auto min-w-[144px]"
            value={list.filters[0] ?? ''}
            onChange={(e) => list.changeFilter(0, e.target.value)}
          >
            <option value="">สถานะ: ทั้งหมด</option>
            {statuses.map((status) => (
              <option key={status} value={status}>
                สถานะ: {status}
              </option>
            ))}
          </Select>
          <Select
            aria-label="ประเภทบัญชี"
            className="w-auto min-w-[152px]"
            value={list.filters[1] ?? ''}
            onChange={(e) => list.changeFilter(1, e.target.value)}
          >
            <option value="">ประเภท: ทั้งหมด</option>
            <option value="platform">ประเภท: Super Admin</option>
            <option value="standard">ประเภท: บัญชีทั่วไป</option>
          </Select>
          <Select
            aria-label="เรียงลำดับบัญชี"
            className="w-auto min-w-[146px]"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'default' | 'name' | 'lastLogin')}
          >
            <option value="default">เรียง: ค่าเริ่มต้น</option>
            <option value="name">เรียง: ชื่อ ก–ฮ</option>
            <option value="lastLogin">เรียง: เข้าใช้ล่าสุด</option>
          </Select>
        </TableToolbar>

        {list.rows.length ? (
          <div className="divide-y divide-border">
            <div
              className="hidden grid-cols-[minmax(0,1.9fr)_minmax(0,1.35fr)_165px_auto] items-center gap-4 bg-muted/30 px-5 py-3 text-xs font-semibold text-muted-foreground lg:grid"
              aria-hidden="true"
            >
              <span>บัญชีผู้ใช้</span>
              <span>งานกีฬา / บทบาท</span>
              <span>สถานะ & ความปลอดภัย</span>
              <span className="text-right">การดำเนินการ</span>
            </div>
            <ul className="divide-y divide-border">
              {list.rows.map((item) => {
                const activeMemberships = item.memberships.filter((member) => member.isActive);
                const primaryMembership = activeMemberships[0];
                const extraCount = Math.max(0, activeMemberships.length - 1);
                const userState = accountStatus(item);
                const primaryEventName = primaryMembership
                  ? data.events.find(({ id }) => id === primaryMembership.eventId)?.name
                  : undefined;

                return (
                  <li
                    className="grid grid-cols-1 gap-3.5 px-4 py-4 transition-colors hover:bg-muted/20 sm:px-5 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1.35fr)_165px_auto] lg:items-center lg:gap-4"
                    key={item.id}
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        className={`mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          item.isSuperAdmin
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-accent text-accent-foreground'
                        }`}
                        aria-hidden="true"
                      >
                        {initialsOf(item)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="truncate text-[0.95rem] font-bold text-foreground">
                            {item.email}
                          </strong>
                          {item.isSuperAdmin && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[0.68rem] font-semibold text-primary-foreground">
                              <ShieldCheck size={11} aria-hidden="true" />
                              Super Admin
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                          <span className="font-medium text-foreground/85">{item.fullName}</span>
                          <span className="rounded bg-muted/60 px-1.5 py-0.5 font-mono text-[0.72rem]">
                            @{item.username}
                          </span>
                          {mode === 'real' && (
                            <span className="inline-flex items-center gap-1">
                              <Clock size={11} aria-hidden="true" />
                              {item.lastLoginAt
                                ? `เข้าใช้ล่าสุด ${dateLabel(item.lastLoginAt)}`
                                : 'ยังไม่เคยเข้าสู่ระบบ'}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="truncate text-sm font-medium text-foreground">
                        {primaryEventName ??
                          (item.isSuperAdmin ? 'แพลตฟอร์มส่วนกลาง' : 'ยังไม่มีสิทธิ์ในงาน')}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                        {primaryMembership ? (
                          <>
                            <span className="rounded-md bg-muted/60 px-2 py-0.5 text-[0.72rem] font-medium text-foreground/80">
                              {roles[primaryMembership.role]}
                            </span>
                            {extraCount > 0 && (
                              <span className="rounded-md bg-accent/80 px-2 py-0.5 text-[0.72rem] font-semibold text-accent-foreground">
                                +{extraCount} งานอื่น
                              </span>
                            )}
                          </>
                        ) : item.isSuperAdmin ? (
                          <span>เข้าถึงและจัดการได้ทุกงานกีฬา</span>
                        ) : (
                          <span className="text-amber-700">ยังไม่ได้มอบหมายงานกีฬา</span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 lg:flex-col lg:items-start">
                      <StatusDotBadge status={statusTones[userState]}>{userState}</StatusDotBadge>
                      {mode === 'real' && (
                        <div className="flex flex-wrap items-center gap-1">
                          {item.mfaEnabled && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[0.68rem] font-semibold text-emerald-800">
                              <ShieldCheck size={11} aria-hidden="true" />
                              MFA
                            </span>
                          )}
                          {item.isLocked && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[0.68rem] font-semibold text-red-700">
                              <Lock size={11} aria-hidden="true" />
                              ล็อก
                            </span>
                          )}
                          {item.isActive && item.mustChangePassword && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[0.68rem] font-semibold text-amber-800">
                              <KeyRound size={11} aria-hidden="true" />
                              เปลี่ยนรหัส
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      {hasAssignableEvents && userState !== 'Suspended' && (
                        <ShadcnButton
                          variant="ghost"
                          type="button"
                          onClick={() => navigate('assign', item.id)}
                          aria-label={`${assignRoleLabel}ให้ ${item.email}`}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground/85 transition-colors hover:bg-muted/50 hover:text-foreground"
                        >
                          <ShieldPlus size={14} aria-hidden="true" />
                          <span>{assignRoleLabel}</span>
                        </ShadcnButton>
                      )}
                      <ShadcnButton
                        variant="ghost"
                        type="button"
                        onClick={() => navigate('detail', item.id)}
                        aria-label={`จัดการ ${item.email}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-accent-foreground/30 bg-accent px-3.5 text-xs font-bold text-accent-foreground transition-colors hover:bg-accent"
                      >
                        <Settings size={14} aria-hidden="true" />
                        จัดการ
                      </ShadcnButton>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <div className="p-5">
            <EmptyPanel
              icon={Users}
              title={data.users.length ? 'ไม่พบบัญชีตามตัวกรอง' : 'ยังไม่มีบัญชีผู้ใช้ในระบบ'}
              description={
                data.users.length
                  ? 'ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองสถานะเพื่อดูรายชื่อบัญชีทั้งหมด'
                  : 'สร้างบัญชีผู้ใช้ใหม่เพื่อมอบหมายเป็น Event Admin หรือเจ้าหน้าที่งานกีฬา'
              }
              action={
                data.users.length ? (
                  <Button
                    onClick={() => {
                      list.changeSearch('');
                      list.changeFilter(0, '');
                      list.changeFilter(1, '');
                      setSecurityFilter('');
                    }}
                  >
                    ล้างตัวกรองทั้งหมด
                  </Button>
                ) : (
                  <ShadcnButton
                    type="button"
                    variant="default"
                    className="border-[#111710] bg-[#111710] text-white hover:bg-[#232e21] hover:brightness-100"
                    onClick={() => navigate('create')}
                  >
                    <UserPlus size={16} aria-hidden="true" />
                    สร้างบัญชี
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

      <Notice kind="warning">
        Event Admin จัดการสิทธิ์สมาชิกได้เฉพาะในงานของตน การระงับบัญชีระดับแพลตฟอร์มเป็นสิทธิ์ของ Super Admin
      </Notice>
    </PlatformLayout>
  );
}

function CreateAccount({
  adapter,
  refresh,
  onCancel,
  onCreated,
}: Omit<AccountProps, 'data'> & {
  onCancel: () => void;
  onCreated: (id: string, queued: boolean) => void;
}) {
  const mode = useAuthMode();
  const submission = usePlatformSubmission();
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [activationMode, setActivationMode] = useState<'invite' | 'password'>('invite');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [mustChangePassword, setMustChangePassword] = useState(true);

  const suggestedUsername = suggestUsernameFromEmail(email);
  const effectivePassword = mode === 'real' && activationMode === 'password' ? password : '';

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const submittedPassword =
      mode === 'real' && activationMode === 'password' ? formText(values, 'password') : '';
    const submittedSuperAdmin = values.get('isSuperAdmin') === 'true';
    void submission.run(
      async () => {
        if (mode === 'real' && activationMode === 'password' && submittedPassword.length < 10) {
          throw new PlatformError('รหัสผ่านเริ่มต้นต้องมีอย่างน้อย 10 ตัวอักษร', 'password');
        }
        const result = await adapter.createUser({
          username: formText(values, 'username'),
          fullName: formText(values, 'fullName'),
          email: formText(values, 'email'),
          sendActivationEmail: !submittedPassword,
          ...(mode === 'real' ? { isSuperAdmin: submittedSuperAdmin } : {}),
          ...(mode === 'real' && submittedPassword
            ? { password: submittedPassword, isActive: true, mustChangePassword }
            : {}),
        });
        await refresh();
        return result;
      },
      ({ user, activationEmailQueued }) => onCreated(user.id, activationEmailQueued),
    );
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <form className="grid content-start gap-3" onSubmit={submit} noValidate>
        {submission.error && <ErrorNotice error={submission.error} />}
        <fieldset
          className="m-0 grid min-w-0 content-start gap-3 border-0 p-0"
          disabled={submission.pending}
        >
          <TableCard className="p-5">
            <div className="grid content-start gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                  <UserPlus size={16} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-foreground">1. ข้อมูลบัญชีผู้ใช้</h2>
                  <p className="text-xs text-muted-foreground">
                    ระบุอีเมล ชื่อที่แสดง และชื่อผู้ใช้สำหรับเข้าสู่ระบบ
                  </p>
                </div>
              </div>

              <div className="grid max-w-[690px] grid-cols-1 items-start gap-4 min-[601px]:grid-cols-2">
                <FormField
                  label="อีเมลบัญชี"
                  error={submission.error?.field === 'email' ? submission.error.message : undefined}
                >
                  <Input
                    name="email"
                    type="email"
                    autoComplete="off"
                    required
                    maxLength={254}
                    placeholder="เช่น staff@university.ac.th"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </FormField>
                <FormField
                  label="ชื่อที่แสดง"
                  error={
                    submission.error?.field === 'fullName' ? submission.error.message : undefined
                  }
                >
                  <Input
                    name="fullName"
                    required
                    maxLength={255}
                    placeholder="เช่น อาจารย์สมหมาย ใจดี"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </FormField>
                <div className="space-y-1.5">
                  <FormField
                    label="ชื่อผู้ใช้"
                    error={
                      submission.error?.field === 'username' ? submission.error.message : undefined
                    }
                  >
                    <Input
                      name="username"
                      required
                      maxLength={64}
                      autoCapitalize="none"
                      spellCheck={false}
                      placeholder="เช่น staff.sommai"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                    />
                  </FormField>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span>a–z, 0–9, จุด, ขีดกลาง หรือขีดล่าง (3–64 ตัว)</span>
                    {suggestedUsername && suggestedUsername !== username && (
                      <ShadcnButton
                        variant="ghost"
                        type="button"
                        onClick={() => setUsername(suggestedUsername)}
                        className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-accent-foreground hover:underline"
                      >
                        <Wand2 size={12} aria-hidden="true" />
                        ใช้ &quot;{suggestedUsername}&quot;
                      </ShadcnButton>
                    )}
                  </div>
                </div>
                {mode === 'real' && (
                  <div className="space-y-1.5">
                    <FormField label="ประเภทบัญชี">
                      <Select
                        name="isSuperAdmin"
                        value={String(isSuperAdmin)}
                        onChange={(e) => setIsSuperAdmin(e.target.value === 'true')}
                      >
                        <option value="false">บัญชีทั่วไป (กำหนดสิทธิ์รายงานกีฬา)</option>
                        <option value="true">Super Admin (ดูแลทั้งแพลตฟอร์ม)</option>
                      </Select>
                    </FormField>
                    {isSuperAdmin && (
                      <p className="text-xs font-medium text-amber-800">
                        Super Admin สามารถสร้าง/ควบคุมทุกงานกีฬาและบัญชีผู้ใช้ทั้งหมดในระบบได้
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </TableCard>

          {mode === 'real' ? (
            <TableCard className="p-5">
              <div className="grid content-start gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <KeyRound size={16} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-foreground">2. วิธีการเปิดใช้งานบัญชี</h2>
                    <p className="text-xs text-muted-foreground">
                      เลือกว่าจะส่งลิงก์เชิญให้ผู้ใช้ตั้งรหัสผ่านเอง หรือกำหนดรหัสผ่านเริ่มต้นให้ทันที
                    </p>
                  </div>
                </div>

                <div
                  className="grid gap-3 sm:grid-cols-2"
                  role="radiogroup"
                  aria-label="วิธีเปิดใช้งานบัญชี"
                >
                  <ShadcnButton
                    variant="ghost"
                    type="button"
                    role="radio"
                    aria-checked={activationMode === 'invite'}
                    onClick={() => setActivationMode('invite')}
                    className={`flex min-h-[44px] flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-colors ${
                      activationMode === 'invite'
                        ? 'border-accent-foreground bg-accent/65'
                        : 'border-border bg-card hover:bg-muted/30'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                      <Mail size={15} aria-hidden="true" />
                      ส่งอีเมลเปิดใช้งาน (แนะนำ)
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ส่งลิงก์ใช้ครั้งเดียวภายใน 24 ชม. ให้ผู้ใช้ตั้งรหัสผ่านเองอย่างปลอดภัย
                    </span>
                  </ShadcnButton>
                  <ShadcnButton
                    variant="ghost"
                    type="button"
                    role="radio"
                    aria-checked={activationMode === 'password'}
                    onClick={() => setActivationMode('password')}
                    className={`flex min-h-[44px] flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-colors ${
                      activationMode === 'password'
                        ? 'border-accent-foreground bg-accent/65'
                        : 'border-border bg-card hover:bg-muted/30'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 text-sm font-bold text-foreground">
                      <KeyRound size={15} aria-hidden="true" />
                      ตั้งรหัสผ่านเริ่มต้นทันที
                    </span>
                    <span className="text-xs text-muted-foreground">
                      เปิดใช้งานบัญชีทันที (Active) พร้อมส่งมอบรหัสผ่านให้ผู้ใช้เข้าสู่ระบบได้เลย
                    </span>
                  </ShadcnButton>
                </div>

                {activationMode === 'password' ? (
                  <div className="grid content-start gap-3 rounded-xl border border-border bg-muted/20 p-4">
                    <FormField
                      label="รหัสผ่านเริ่มต้น (อย่างน้อย 10 ตัวอักษร)"
                      error={
                        submission.error?.field === 'password'
                          ? submission.error.message
                          : undefined
                      }
                    >
                      <Input
                        name="password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        placeholder="อย่างน้อย 10 ตัวอักษร"
                        maxLength={128}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                    </FormField>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span
                        className={
                          password.trim().length >= 10
                            ? 'font-semibold text-emerald-700'
                            : 'text-muted-foreground'
                        }
                      >
                        {password.trim().length >= 10
                          ? `✓ ครบตามเกณฑ์ความยาวขั้นต่ำ (${password.trim().length} ตัวอักษร)`
                          : `ความยาวปัจจุบัน ${password.trim().length}/10 ตัวอักษร (ไม่นับช่องว่าง)`}
                      </span>
                      <ShadcnButton
                        variant="ghost"
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-foreground/80 hover:text-foreground"
                      >
                        {showPassword ? (
                          <>
                            <EyeOff size={14} aria-hidden="true" />
                            ซ่อนรหัสผ่าน
                          </>
                        ) : (
                          <>
                            <Eye size={14} aria-hidden="true" />
                            แสดงรหัสผ่าน
                          </>
                        )}
                      </ShadcnButton>
                    </div>
                    <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs font-medium text-foreground">
                      <Input
                        type="checkbox"
                        checked={mustChangePassword}
                        onChange={(e) => setMustChangePassword(e.target.checked)}
                        className="mt-0.5 h-4 w-4 accent-accent-foreground"
                      />
                      <span>บังคับเปลี่ยนรหัสผ่านเมื่อเข้าสู่ระบบครั้งแรก (แนะนำเพื่อความปลอดภัย)</span>
                    </label>
                  </div>
                ) : (
                  <Notice kind="warning">
                    ระบบจะสร้างบัญชีสถานะ Pending และส่งลิงก์เปิดใช้งานแบบใช้ครั้งเดียว (หมดอายุภายใน 24 ชั่วโมง)
                    ไปยังอีเมลที่ระบุ
                  </Notice>
                )}
              </div>
            </TableCard>
          ) : (
            <Notice kind="warning">
              คำขอเปิดใช้งานใช้ได้ครั้งเดียวภายใน 24 ชั่วโมง การส่งอีเมลในรุ่นนี้เป็นการจำลอง
            </Notice>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm">
            <Button onClick={onCancel}>ยกเลิก</Button>
            <ShadcnButton
              variant="default"
              type="submit"
              className="border-[#111710] bg-[#111710] text-white hover:bg-[#232e21] hover:brightness-100"
            >
              {submission.pending ? 'กำลังบันทึก…' : mode === 'real' ? 'สร้างบัญชี' : 'สร้างบัญชี (จำลอง)'}
            </ShadcnButton>
          </div>
        </fieldset>
      </form>

      <aside className="space-y-4 lg:sticky lg:top-20" aria-label="ตัวอย่างบัญชีและขั้นตอนถัดไป">
        <TableCard className="p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              ตัวอย่างบัญชีผู้ใช้
            </span>
            <StatusDotBadge status={effectivePassword ? 'live' : 'warning'}>
              {effectivePassword ? 'Active' : 'Pending'}
            </StatusDotBadge>
          </div>
          <div className="rounded-xl border border-border bg-muted/20 p-4">
            <div className="flex items-start gap-3">
              <span
                className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  isSuperAdmin
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-accent text-accent-foreground'
                }`}
              >
                {initialsOf({
                  fullName: fullName.trim(),
                  username: username.trim(),
                  email: email.trim(),
                })}
              </span>
              <div className="min-w-0 flex-1">
                <strong className="block truncate text-sm font-bold text-foreground">
                  {fullName.trim() || 'ชื่อที่แสดงของผู้ใช้'}
                </strong>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {email.trim() || 'email@example.com'}
                </span>
              </div>
            </div>
            <div className="mt-3 space-y-1.5 border-t border-border pt-3 text-xs text-muted-foreground">
              <div>ชื่อผู้ใช้: @{username.trim() || 'username'}</div>
              <div>ประเภท: {isSuperAdmin ? 'Super Admin (ทั้งแพลตฟอร์ม)' : 'บัญชีทั่วไป'}</div>
              <div>
                การเปิดใช้งาน:{' '}
                {effectivePassword
                  ? mustChangePassword
                    ? 'พร้อมใช้งานทันที (บังคับเปลี่ยนรหัสครั้งแรก)'
                    : 'พร้อมใช้งานทันที'
                  : 'ส่งอีเมลเปิดใช้งาน (24 ชม.)'}
              </div>
            </div>
          </div>
        </TableCard>

        <TableCard className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles size={15} className="text-accent-foreground" aria-hidden="true" />
            <h3 className="text-sm font-bold text-foreground">ขั้นตอนหลังสร้างบัญชี</h3>
          </div>
          <ol className="space-y-3 text-xs">
            <li className="flex items-start gap-2.5">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[0.7rem] font-bold text-white">
                1
              </span>
              <div>
                <strong className="block text-foreground">สร้างบัญชีผู้ใช้กลาง</strong>
                <span className="text-muted-foreground">บันทึกข้อมูลบัญชีและวิธีเปิดใช้งาน</span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-[0.7rem] font-bold text-muted-foreground">
                2
              </span>
              <div>
                <strong className="block text-foreground">แต่งตั้งสิทธิ์ในงานกีฬา</strong>
                <span className="text-muted-foreground">
                  มอบหมายเป็น Event Admin, Scorekeeper หรือ Team Manager
                </span>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-[0.7rem] font-bold text-muted-foreground">
                3
              </span>
              <div>
                <strong className="block text-foreground">เข้าสู่ระบบและทำงานได้ทันที</strong>
                <span className="text-muted-foreground">ผู้ใช้เห็นพื้นที่งานที่ได้รับมอบหมายทันทีหลังล็อกอิน</span>
              </div>
            </li>
          </ol>
        </TableCard>
      </aside>
    </div>
  );
}

function AssignEventRole({
  data,
  adapter,
  refresh,
  selected,
  initialEventId,
  onCancel,
  onAssigned,
}: AccountProps & {
  selected?: string;
  initialEventId?: string;
  onCancel: () => void;
  onAssigned: (id: string, role: Membership['role']) => void;
}) {
  const submission = usePlatformSubmission();
  const events = data.events.filter(({ status }) => status !== 'archived');
  const defaultEventId =
    initialEventId && events.some((e) => e.id === initialEventId) ? initialEventId : '';
  const [userId, setUserId] = useState(selected ?? '');
  const [eventId, setEventId] = useState(defaultEventId);
  const [role, setRole] = useState<Membership['role'] | ''>(
    adapter.listMembershipScope && !defaultEventId ? '' : 'event_admin',
  );

  const pickedUser = data.users.find((u) => u.id === userId);
  const pickedEvent = events.find((e) => e.id === eventId);
  const alreadyMember = Boolean(
    pickedUser &&
    pickedEvent &&
    pickedUser.memberships.some((m) => m.eventId === pickedEvent.id && m.isActive),
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const chosenUser = formText(values, 'userId');
    const chosenEvent = formText(values, 'eventId');
    if (!role) return;
    void submission.run(
      async () => {
        const targetRole = selectedRole(formText(values, 'role'));
        const teamId = membershipTeam(values, targetRole);
        const sportIds = targetRole === 'scorekeeper' ? values.getAll('sportIds').map(String) : [];
        if (sportIds.length > 50) throw new PlatformError('เลือกกีฬาได้สูงสุด 50 รายการ', 'sportIds');
        await adapter.appointMember(chosenEvent, {
          userId: chosenUser,
          role: targetRole,
          ...(teamId ? { teamId } : {}),
          ...(sportIds.length ? { sportIds } : {}),
        });
        await refresh();
      },
      () => onAssigned(chosenUser, role),
    );
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <TableCard className="p-5">
        <form className="grid content-start gap-3" onSubmit={submit}>
          {submission.error && <ErrorNotice error={submission.error} />}
          <fieldset
            className="m-0 grid min-w-0 content-start gap-3 border-0 p-0"
            disabled={submission.pending}
          >
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                <ShieldPlus size={16} aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-bold text-foreground">เลือกบัญชี งานกีฬา และบทบาท</h2>
                <p className="text-xs text-muted-foreground">การแต่งตั้งมีผลเฉพาะงานกีฬาที่เลือก</p>
              </div>
            </div>

            <div className="grid max-w-[690px] grid-cols-1 items-start gap-4 min-[601px]:grid-cols-2">
              <FormField label="บัญชีผู้ใช้">
                <Select
                  name="userId"
                  required
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                >
                  <option value="" disabled>
                    เลือกบัญชี
                  </option>
                  {data.users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.email}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField
                label="งานกีฬา"
                error={submission.error?.field === 'eventId' ? submission.error.message : undefined}
              >
                <Select
                  name="eventId"
                  required
                  value={eventId}
                  onChange={(e) => setEventId(e.target.value)}
                >
                  <option value="" disabled>
                    เลือกงาน
                  </option>
                  {events.map((event) => (
                    <option key={event.id} value={event.id}>
                      {event.name}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>

            <div className="grid max-w-[690px] gap-3">
              <FormField label="บทบาทในงาน">
                <Select
                  name="role"
                  required
                  value={role}
                  onChange={(event) =>
                    setRole(event.target.value ? selectedRole(event.target.value) : '')
                  }
                >
                  <option value="" disabled>
                    เลือกบทบาท
                  </option>
                  <option value="event_admin">Event Admin — ผู้ดูแลงาน</option>
                  {adapter.listMembershipScope && (
                    <>
                      <option value="scorekeeper">Scorekeeper — ผู้บันทึกคะแนน</option>
                      <option value="team_manager">Team Manager — ผู้จัดการทีม</option>
                    </>
                  )}
                </Select>
              </FormField>
              {role && <p className="text-xs text-muted-foreground">{roleDescriptions[role]}</p>}
              {role && role !== 'event_admin' && !pickedEvent && (
                <p className="text-sm text-muted-foreground">เลือกงานกีฬาก่อนกำหนดขอบเขตของบทบาท</p>
              )}
              {role && (
                <MembershipScopeFields
                  key={eventId}
                  adapter={adapter}
                  slug={pickedEvent?.slug}
                  role={role}
                  allowSportAssignment
                />
              )}
            </div>

            {alreadyMember && (
              <Notice kind="warning">
                บัญชี {pickedUser?.email} มีสิทธิ์ในงาน {pickedEvent?.name} อยู่แล้ว สามารถเพิ่มบทบาทอื่น
                หรือแก้ไขสิทธิ์เดิมจากหน้าจัดการบัญชี
              </Notice>
            )}

            {!events.length && (
              <EmptyPanel
                icon={Trophy}
                title="ยังไม่มีงานที่เปิดให้กำหนดบทบาท"
                description="สร้างงานกีฬาใหม่ก่อนเพื่อกำหนดบทบาทในงาน"
              />
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border pt-4">
              <Button onClick={onCancel}>ยกเลิก</Button>
              <ShadcnButton
                variant="default"
                type="submit"
                disabled={!pickedEvent || !pickedUser || !role}
                className="border-[#111710] bg-[#111710] text-white hover:bg-[#232e21] hover:brightness-100"
              >
                {submission.pending ? 'กำลังบันทึก…' : 'ยืนยันการแต่งตั้ง'}
              </ShadcnButton>
            </div>
          </fieldset>
        </form>
      </TableCard>

      <aside aria-label="สรุปการแต่งตั้ง">
        <TableCard className="p-5">
          <span className="mb-3 block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            สรุปการมอบสิทธิ์
          </span>
          <div className="space-y-3 rounded-xl border border-border bg-muted/20 p-4 text-xs">
            <div>
              <span className="text-muted-foreground">บัญชีที่เลือก</span>
              <strong className="mt-0.5 block text-sm text-foreground">
                {pickedUser ? pickedUser.fullName : 'ยังไม่ได้เลือกบัญชี'}
              </strong>
              {pickedUser && (
                <span className="text-muted-foreground">
                  {pickedUser.email} · {accountStatus(pickedUser)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-accent-foreground">
              <ArrowRight size={14} aria-hidden="true" />
              <span className="rounded-full bg-accent px-2.5 py-0.5 font-bold text-accent-foreground">
                {role ? roles[role] : 'ยังไม่ได้เลือกบทบาท'}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">งานกีฬาปลายทาง</span>
              <strong className="mt-0.5 block text-sm text-foreground">
                {pickedEvent ? pickedEvent.name : 'ยังไม่ได้เลือกงานกีฬา'}
              </strong>
              {pickedEvent && (
                <span className="text-muted-foreground">
                  {pickedEvent.institutionName} · {pickedEvent.slug}
                </span>
              )}
            </div>
          </div>
        </TableCard>
      </aside>
    </div>
  );
}

function AccountDetail({
  data,
  user,
  adapter,
  refresh,
  feedback,
  onFeedback,
  onAssign,
}: AccountProps & {
  user: User;
  feedback: string;
  onFeedback: (message: string) => void;
  onAssign: () => void;
}) {
  const mode = useAuthMode();
  const [confirm, setConfirm] = useState<
    | 'suspend'
    | 'reactivate'
    | 'activation'
    | 'resend-activation'
    | 'unlock'
    | 'reset-password'
    | 'revoke-sessions'
  >();
  const [removeMember, setRemoveMember] = useState<Membership>();
  const [editingUser, setEditingUser] = useState(false);
  const [editingMember, setEditingMember] = useState<Membership>();
  const [editingRole, setEditingRole] = useState<Membership['role']>('event_admin');
  const [copiedUser, setCopiedUser] = useState(false);
  const editSubmission = usePlatformSubmission();
  const memberSubmission = usePlatformSubmission();
  const status = accountStatus(user);
  const nextAction = user.isActive ? 'ระงับบัญชี' : 'เปิดใช้งานบัญชีอีกครั้ง';
  const canAssign = data.events.some(({ status }) => status !== 'archived');
  const activeMembershipsCount = user.memberships.filter((m) => m.isActive).length;

  function copyEmail() {
    void navigator.clipboard?.writeText(user.email);
    setCopiedUser(true);
    window.setTimeout(() => setCopiedUser(false), 2000);
  }

  return (
    <div className="grid content-start gap-3">
      {feedback && <Notice kind="success">{feedback}</Notice>}
      {status === 'Pending' && (
        <Notice kind="warning">รอเปิดใช้งาน · คำขอใช้ได้ครั้งเดียวภายใน 24 ชั่วโมง</Notice>
      )}
      {user.isLocked && (
        <Notice kind="warning">
          บัญชีนี้ถูกล็อกชั่วคราวจากการกรอกรหัสผ่านผิดหลายครั้ง
          {user.lockedUntil ? ` (จนถึง ${formatDateTime(user.lockedUntil)})` : ''}
        </Notice>
      )}

      {mode === 'real' && (
        <StatStrip
          label="ภาพรวมสถานะและความปลอดภัยบัญชี"
          items={[
            {
              key: 'status',
              label: 'สถานะบัญชี',
              value: status,
              caption: user.isSuperAdmin ? 'Super Admin' : 'บัญชีทั่วไป',
              icon: status === 'Active' ? CheckCircle2 : status === 'Pending' ? Clock : Ban,
              tone: statusTones[status],
            },
            {
              key: 'memberships',
              label: 'สิทธิ์งานกีฬา',
              value: activeMembershipsCount,
              caption: `ทั้งหมด ${user.memberships.length} รายการ`,
              icon: Trophy,
              tone: 'default',
            },
            {
              key: 'mfa',
              label: 'การยืนยันตัวตน (MFA)',
              value: user.mfaEnabled ? 'เปิดใช้งาน' : 'ยังไม่เปิด',
              caption: user.mustChangePassword ? 'ต้องเปลี่ยนรหัสผ่าน' : 'รหัสผ่านปกติ',
              icon: ShieldCheck,
              tone: user.mfaEnabled ? 'live' : 'warning',
            },
            {
              key: 'lastLogin',
              label: 'เข้าสู่ระบบล่าสุด',
              value: user.lastLoginAt ? dateLabel(user.lastLoginAt) : 'ยังไม่เคย',
              caption: user.lastLoginAt ? `${timeLabel(user.lastLoginAt)} น.` : 'รอการใช้งานครั้งแรก',
              icon: Calendar,
              tone: 'default',
            },
          ]}
        />
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-3">
          <TableCard className="p-5">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-foreground">ข้อมูลบัญชีผู้ใช้</h2>
              <ShadcnButton
                variant="ghost"
                type="button"
                onClick={copyEmail}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
              >
                {copiedUser ? (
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
              </ShadcnButton>
            </div>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                <dt className="text-xs font-medium text-muted-foreground">ชื่อผู้ใช้</dt>
                <dd className="mt-1 font-mono text-sm font-semibold text-foreground">
                  {user.username}
                </dd>
              </div>
              <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                <dt className="text-xs font-medium text-muted-foreground">ชื่อที่แสดง</dt>
                <dd className="mt-1 text-sm font-semibold text-foreground">{user.fullName}</dd>
              </div>
              <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                <dt className="text-xs font-medium text-muted-foreground">สถานะระดับแพลตฟอร์ม</dt>
                <dd className="mt-1">
                  <StatusDotBadge status={statusTones[status]}>{status}</StatusDotBadge>
                </dd>
              </div>
              {mode === 'real' && (
                <>
                  <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                    <dt className="text-xs font-medium text-muted-foreground">
                      การยืนยันตัวตนสองชั้น (MFA)
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-foreground">
                      {user.mfaEnabled ? 'เปิดใช้งานแล้ว' : 'ยังไม่เปิดใช้งาน'}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                    <dt className="text-xs font-medium text-muted-foreground">สร้างบัญชีเมื่อ</dt>
                    <dd className="mt-1 text-xs font-semibold text-foreground">
                      {formatDateTime(user.createdAt)}
                    </dd>
                  </div>
                  <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                    <dt className="text-xs font-medium text-muted-foreground">เปลี่ยนรหัสผ่านล่าสุด</dt>
                    <dd className="mt-1 text-xs font-semibold text-foreground">
                      {formatDateTime(user.passwordChangedAt)}
                    </dd>
                  </div>
                </>
              )}
            </dl>
          </TableCard>

          <TableCard className="p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-foreground">สิทธิ์สมาชิกงานกีฬา</h2>
                <p className="text-xs text-muted-foreground">
                  บทบาท ขอบเขตทีม และชนิดกีฬาที่บัญชีนี้ดูแลในแต่ละงาน
                </p>
              </div>
              <Button onClick={onAssign} disabled={!canAssign}>
                <ShieldPlus size={15} aria-hidden="true" />
                {assignRoleLabel}
              </Button>
            </div>
            {user.memberships.length ? (
              <ul className="divide-y divide-border rounded-xl border border-border">
                {user.memberships.map((member) => {
                  const targetEvent = data.events.find(({ id }) => id === member.eventId);
                  return (
                    <li
                      key={member.membershipId}
                      className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-1">
                        {targetEvent ? (
                          <Link
                            href={`/super-admin/events/${encodeURIComponent(targetEvent.id)}`}
                            className="block truncate text-sm font-semibold text-foreground hover:text-accent-foreground hover:underline"
                          >
                            {targetEvent.name} · {roles[member.role]}
                          </Link>
                        ) : (
                          <strong className="block truncate text-sm font-semibold text-foreground">
                            {member.eventId} · {roles[member.role]}
                          </strong>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <StatusDotBadge status={member.isActive ? 'live' : 'neutral'}>
                            {member.isActive ? 'สมาชิกเปิดใช้งาน' : 'สมาชิกปิดใช้งาน'}
                          </StatusDotBadge>
                          {member.teamName && (
                            <span className="rounded-md bg-muted/60 px-2 py-0.5 text-[0.72rem] font-medium text-foreground/80">
                              ทีม: {member.teamName}
                            </span>
                          )}
                          {member.assignedSports && member.assignedSports.length > 0 && (
                            <span className="rounded-md bg-muted/60 px-2 py-0.5 text-[0.72rem] font-medium text-foreground/80">
                              กีฬา: {member.assignedSports.map((s) => s.sportName).join(', ')}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {mode === 'real' && targetEvent && (
                          <Link
                            href={tenantEventPath(targetEvent.slug, '/manage')}
                            className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted/50"
                          >
                            <Settings size={13} aria-hidden="true" />
                            จัดการงาน
                          </Link>
                        )}
                        {mode === 'real' && adapter.updateMembership && (
                          <Button
                            onClick={() => {
                              setEditingMember(member);
                              setEditingRole(member.role);
                            }}
                          >
                            แก้ไขสิทธิ์
                          </Button>
                        )}
                        {mode === 'real' && member.isActive && adapter.deactivateMembership && (
                          <Button onClick={() => setRemoveMember(member)}>ปิดสิทธิ์</Button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <EmptyPanel
                icon={Trophy}
                title="ยังไม่มีสิทธิ์สมาชิกในงานกีฬา"
                description="กำหนดบทบาทให้บัญชีนี้ในงานกีฬาจากปุ่มด้านบน"
              />
            )}
          </TableCard>
        </div>

        <TableCard className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <ShieldAlert size={16} className="text-accent-foreground" aria-hidden="true" />
            <h2 className="text-base font-bold text-foreground">การจัดการบัญชีและความปลอดภัย</h2>
          </div>
          <Notice kind="warning">
            การระงับบัญชีมีผลต่อการเข้าสู่ระบบและการเข้าถึงทุกงาน สถานะสิทธิ์สมาชิกแต่ละงานยังคงเดิม
          </Notice>

          <div className="mt-4 space-y-2.5">
            {mode === 'real' && adapter.updateUser && (
              <Button onClick={() => setEditingUser(true)} className="w-full justify-center">
                <UserCog size={15} aria-hidden="true" />
                แก้ไขข้อมูลบัญชี
              </Button>
            )}
            {status === 'Pending' &&
              (mode === 'real' && adapter.resendActivation ? (
                <Button
                  primary
                  onClick={() => setConfirm('resend-activation')}
                  className="w-full justify-center"
                >
                  <Mail size={15} aria-hidden="true" />
                  ส่งอีเมลเปิดใช้งานอีกครั้ง
                </Button>
              ) : (
                <Button
                  primary
                  onClick={() => setConfirm('activation')}
                  className="w-full justify-center"
                >
                  จำลองการใช้คำขอเปิดใช้งาน
                </Button>
              ))}
            {mode === 'real' && user.isLocked && adapter.unlockUser && (
              <Button
                primary
                onClick={() => setConfirm('unlock')}
                className="w-full justify-center"
              >
                <Unlock size={15} aria-hidden="true" />
                ปลดล็อกบัญชี
              </Button>
            )}
            {mode === 'real' && user.isActive && adapter.sendPasswordReset && (
              <Button
                onClick={() => setConfirm('reset-password')}
                className="w-full justify-center"
              >
                <KeyRound size={15} aria-hidden="true" />
                ส่งลิงก์รีเซ็ตรหัสผ่าน
              </Button>
            )}
            {mode === 'real' && user.isActive && adapter.revokeSessions && (
              <Button
                onClick={() => setConfirm('revoke-sessions')}
                className="w-full justify-center"
              >
                <LogOut size={15} aria-hidden="true" />
                เพิกถอนทุกเซสชัน
              </Button>
            )}
            {mode === 'real' && (
              <Link
                href={`/super-admin/audit-logs?userId=${encodeURIComponent(user.id)}`}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted/50"
              >
                <Clock size={15} aria-hidden="true" />
                ดูประวัติเหตุการณ์บัญชีนี้
              </Link>
            )}
            {status !== 'Pending' && !user.isSuperAdmin && (
              <div className="border-t border-border pt-2.5">
                <Button
                  onClick={() => setConfirm(user.isActive ? 'suspend' : 'reactivate')}
                  className={
                    user.isActive
                      ? 'w-full justify-center border-red-200 text-red-800 hover:bg-red-50'
                      : 'w-full justify-center border-emerald-200 text-emerald-800 hover:bg-emerald-50'
                  }
                >
                  {nextAction}
                </Button>
              </div>
            )}
          </div>
        </TableCard>
      </div>

      {(confirm === 'suspend' || confirm === 'reactivate') && (
        <ConfirmChange
          title={confirm === 'suspend' ? 'ยืนยันระงับบัญชี' : 'ยืนยันเปิดใช้งานบัญชีอีกครั้ง'}
          reasonMin={3}
          reasonMax={500}
          onClose={() => setConfirm(undefined)}
          onConfirm={async (reason) => {
            await adapter.updateUserStatus(user.id, { isActive: confirm === 'reactivate', reason });
            await refresh();
          }}
          onSuccess={() => {
            onFeedback(confirm === 'reactivate' ? 'เปิดใช้งานบัญชีอีกครั้งแล้ว' : 'ระงับบัญชีแล้ว');
            setConfirm(undefined);
          }}
        >
          <p>{user.email}</p>
          <Notice kind="warning">
            {confirm === 'suspend'
              ? 'ระงับการเข้าถึงทุกงานและเพิกถอนเซสชันของบัญชี'
              : 'อนุญาตให้เข้าสู่ระบบตามสิทธิ์สมาชิกที่เปิดใช้งานอยู่'}
          </Notice>
        </ConfirmChange>
      )}
      {confirm === 'activation' && (
        <ConfirmChange
          title="ยืนยันการเปิดใช้งานแบบจำลอง"
          onClose={() => setConfirm(undefined)}
          onConfirm={async () => {
            await adapter.simulateActivation(user.id);
            await refresh();
          }}
          onSuccess={() => {
            onFeedback('เปิดใช้งานบัญชีแล้ว · ใช้คำขอครั้งเดียวเรียบร้อย');
            setConfirm(undefined);
          }}
        >
          <p>{user.email}</p>
          <Notice kind="warning">
            คำขอเปิดใช้งานจะถูกใช้และหมดอายุทันที ผู้ใช้จะเข้าสู่ระบบได้ในฐานะบัญชีที่เปิดใช้งาน
          </Notice>
        </ConfirmChange>
      )}
      {confirm === 'resend-activation' && adapter.resendActivation && (
        <ConfirmChange
          title="ส่งอีเมลเปิดใช้งานบัญชีอีกครั้ง"
          onClose={() => setConfirm(undefined)}
          onConfirm={async () => {
            await adapter.resendActivation!(user.id);
            await refresh();
          }}
          onSuccess={() => {
            onFeedback('ส่งอีเมลคำขอเปิดใช้งานใหม่แล้ว (หมดอายุภายใน 24 ชั่วโมง)');
            setConfirm(undefined);
          }}
        >
          <p>{user.email}</p>
          <Notice kind="warning">
            คำขอเปิดใช้งานก่อนหน้าจะถูกยกเลิก และระบบจะส่งลิงก์ใหม่ที่มีอายุไม่เกิน 24 ชั่วโมง
          </Notice>
        </ConfirmChange>
      )}
      {confirm === 'unlock' && adapter.unlockUser && (
        <ConfirmChange
          title="ยืนยันปลดล็อกบัญชี"
          onClose={() => setConfirm(undefined)}
          onConfirm={async () => {
            await adapter.unlockUser!(user.id);
            await refresh();
          }}
          onSuccess={() => {
            onFeedback('ปลดล็อกบัญชีเรียบร้อยแล้ว');
            setConfirm(undefined);
          }}
        >
          <p>{user.email}</p>
          <Notice kind="warning">รีเซ็ตตัวนับการเข้าสู่ระบบผิดพลาดและอนุญาตให้เข้าสู่ระบบได้ทันที</Notice>
        </ConfirmChange>
      )}
      {confirm === 'reset-password' && adapter.sendPasswordReset && (
        <ConfirmChange
          title="ส่งลิงก์รีเซ็ตรหัสผ่าน"
          onClose={() => setConfirm(undefined)}
          onConfirm={async () => {
            await adapter.sendPasswordReset!(user.id);
          }}
          onSuccess={() => {
            onFeedback('ส่งลิงก์รีเซ็ตรหัสผ่านไปยังอีเมลผู้ใช้แล้ว');
            setConfirm(undefined);
          }}
        >
          <p>{user.email}</p>
          <Notice kind="warning">ระบบจะส่งลิงก์รีเซ็ตรหัสผ่านแบบใช้ครั้งเดียว (หมดอายุภายใน 24 ชม.)</Notice>
        </ConfirmChange>
      )}
      {confirm === 'revoke-sessions' && adapter.revokeSessions && (
        <ConfirmChange
          title="ยืนยันเพิกถอนทุกเซสชัน"
          onClose={() => setConfirm(undefined)}
          onConfirm={async () => {
            const res = await adapter.revokeSessions!(user.id);
            onFeedback(`เพิกถอนทุกเซสชันของบัญชีแล้ว (${res.revokedSessions} เซสชัน)`);
          }}
          onSuccess={() => {
            setConfirm(undefined);
          }}
        >
          <p>{user.email}</p>
          <Notice kind="warning">ผู้ใช้จะต้องเข้าสู่ระบบใหม่ในทุกอุปกรณ์ทันที</Notice>
        </ConfirmChange>
      )}
      {removeMember && adapter.deactivateMembership && (
        <ConfirmChange
          title="ยืนยันปิดสิทธิ์สมาชิกในงานกีฬา"
          onClose={() => setRemoveMember(undefined)}
          onConfirm={async () => {
            await adapter.deactivateMembership!(removeMember.eventId, removeMember.membershipId);
            await refresh();
          }}
          onSuccess={() => {
            onFeedback('ปิดสิทธิ์สมาชิกในงานกีฬาแล้ว');
            setRemoveMember(undefined);
          }}
        >
          <p>
            {user.email} · {data.events.find(({ id }) => id === removeMember.eventId)?.name} (
            {roles[removeMember.role]})
          </p>
          <Notice kind="warning">ผู้ใช้จะไม่สามารถเข้าพื้นที่จัดการของงานกีฬานี้ได้อีก</Notice>
        </ConfirmChange>
      )}
      {editingUser && adapter.updateUser && (
        <Dialog
          title="แก้ไขข้อมูลบัญชีผู้ใช้"
          closeDisabled={editSubmission.pending}
          onClose={() => setEditingUser(false)}
        >
          <form
            className="grid content-start gap-3"
            onSubmit={(ev) => {
              ev.preventDefault();
              const form = new FormData(ev.currentTarget);
              void editSubmission.run(
                async () => {
                  await adapter.updateUser!(user.id, {
                    fullName: formText(form, 'fullName'),
                    username: formText(form, 'username'),
                    email: formText(form, 'email'),
                    isSuperAdmin: form.get('isSuperAdmin') === 'true',
                    mustChangePassword: form.get('mustChangePassword') === 'true',
                  });
                  await refresh();
                },
                () => {
                  onFeedback('อัปเดตข้อมูลบัญชีผู้ใช้เรียบร้อยแล้ว');
                  setEditingUser(false);
                },
              );
            }}
          >
            {editSubmission.error && <ErrorNotice error={editSubmission.error} />}
            <fieldset
              className="m-0 grid min-w-0 content-start gap-3 border-0 p-0"
              disabled={editSubmission.pending}
            >
              <FormField label="ชื่อที่แสดง">
                <Input name="fullName" defaultValue={user.fullName} required maxLength={255} />
              </FormField>
              <FormField label="ชื่อผู้ใช้">
                <Input
                  name="username"
                  defaultValue={user.username}
                  required
                  maxLength={64}
                  autoCapitalize="none"
                  spellCheck={false}
                />
              </FormField>
              <FormField label="อีเมลบัญชี">
                <Input
                  name="email"
                  type="email"
                  defaultValue={user.email}
                  required
                  maxLength={254}
                />
              </FormField>
              <FormField label="ประเภทบัญชี">
                <Select name="isSuperAdmin" defaultValue={String(user.isSuperAdmin)}>
                  <option value="false">บัญชีทั่วไป</option>
                  <option value="true">Super Admin</option>
                </Select>
              </FormField>
              <FormField label="บังคับเปลี่ยนรหัสผ่านเมื่อเข้าสู่ระบบครั้งถัดไป">
                <Select name="mustChangePassword" defaultValue={String(user.mustChangePassword)}>
                  <option value="false">ไม่บังคับ</option>
                  <option value="true">บังคับเปลี่ยนรหัสผ่าน</option>
                </Select>
              </FormField>
              <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
                <Button primary type="submit">
                  {editSubmission.pending ? 'กำลังบันทึก…' : 'บันทึกการแก้ไข'}
                </Button>
                <Button onClick={() => setEditingUser(false)}>ยกเลิก</Button>
              </div>
            </fieldset>
          </form>
        </Dialog>
      )}
      {editingMember && adapter.updateMembership && (
        <Dialog
          title="แก้ไขสิทธิ์สมาชิกในงานกีฬา"
          closeDisabled={memberSubmission.pending}
          onClose={() => setEditingMember(undefined)}
        >
          <form
            className="grid content-start gap-3"
            onSubmit={(ev) => {
              ev.preventDefault();
              const form = new FormData(ev.currentTarget);
              const nextActive = form.get('isActive') === 'true';
              const reason = formText(form, 'reason');
              void memberSubmission.run(
                async () => {
                  if (reason && reason.length < 3) {
                    throw new PlatformError('กรอกเหตุผลอย่างน้อย 3 ตัวอักษร', 'reason');
                  }
                  const nextRole = selectedRole(formText(form, 'role'));
                  const teamId = membershipTeam(form, nextRole);
                  await adapter.updateMembership!(
                    editingMember.eventId,
                    editingMember.membershipId,
                    {
                      role: nextRole,
                      ...(teamId ? { teamId } : {}),
                      isActive: nextActive,
                      ...(reason ? { reason } : {}),
                    },
                  );
                  await refresh();
                },
                () => {
                  onFeedback('อัปเดตสิทธิ์สมาชิกในงานกีฬาเรียบร้อยแล้ว');
                  setEditingMember(undefined);
                },
              );
            }}
          >
            <p className="text-xs text-muted-foreground">
              {user.email} · {data.events.find(({ id }) => id === editingMember.eventId)?.name}
            </p>
            {memberSubmission.error && <ErrorNotice error={memberSubmission.error} />}
            <fieldset
              className="m-0 grid min-w-0 content-start gap-3 border-0 p-0"
              disabled={memberSubmission.pending}
            >
              <FormField label="บทบาทในงาน">
                <Select
                  name="role"
                  value={editingRole}
                  onChange={(event) => setEditingRole(selectedRole(event.target.value))}
                >
                  <option value="event_admin">Event Admin</option>
                  <option value="scorekeeper">Scorekeeper</option>
                  <option value="team_manager">Team Manager</option>
                </Select>
              </FormField>
              <MembershipScopeFields
                adapter={adapter}
                slug={data.events.find(({ id }) => id === editingMember.eventId)?.slug}
                role={editingRole}
                teamId={editingMember.teamId ?? ''}
              />
              {editingRole === 'scorekeeper' && (
                <p className="text-xs text-muted-foreground">
                  กำหนดกีฬาที่รับผิดชอบได้ในหน้าสมาชิกและสิทธิ์ของงาน
                </p>
              )}
              <FormField label="สถานะสมาชิก">
                <Select name="isActive" defaultValue={String(editingMember.isActive)}>
                  <option value="true">เปิดใช้งาน</option>
                  <option value="false">ปิดใช้งาน</option>
                </Select>
              </FormField>
              <FormField
                label="เหตุผล (ไม่บังคับ)"
                error={
                  memberSubmission.error?.field === 'reason'
                    ? memberSubmission.error.message
                    : undefined
                }
              >
                <Input name="reason" maxLength={500} placeholder="เช่น ปรับบทบาทหลังเริ่มงาน" />
              </FormField>
              <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
                <Button primary type="submit">
                  {memberSubmission.pending ? 'กำลังบันทึก…' : 'บันทึกสิทธิ์'}
                </Button>
                <Button onClick={() => setEditingMember(undefined)}>ยกเลิก</Button>
              </div>
            </fieldset>
          </form>
        </Dialog>
      )}
    </div>
  );
}
