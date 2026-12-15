'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  Clock,
  Settings,
  ShieldAlert,
  ShieldPlus,
  Trophy,
  UserPlus,
  Users,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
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
import { Button, Dialog, FormField, Input, Select } from '../primitives';
import { ErrorNotice, Notice } from '../ui';
import { eventPath as tenantEventPath, type ScreenRoute } from '../routes';
import {
  ConfirmChange,
  formText,
  usePlatformSubmission,
  useRecordList,
} from './controls';
import {
  accountStatus,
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
const statuses = ['Active', 'Pending', 'Suspended'] as const;
const statusTones = {
  Active: 'live',
  Pending: 'warning',
  Suspended: 'danger',
} as const;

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
  const user = data.users.find(({ id }) => id === selected);
  const list = useRecordList(
    data.users,
    (item, search, [status, role]) =>
      (!status || status === accountStatus(item)) &&
      (!role || item.isSuperAdmin === (role === 'platform')) &&
      [item.username, item.email, item.fullName].some((value) =>
        value.toLowerCase().includes(search),
      ),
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
        subtitle="สร้างบัญชีใหม่หรือส่งคำขอเปิดใช้งานแบบใช้ครั้งเดียว"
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
                  ? 'สร้างบัญชีแล้ว · ส่งอีเมลคำขอเปิดใช้งานแล้ว'
                  : 'สร้างบัญชีแล้ว · เข้าคิวส่งคำขอเปิดใช้งาน (จำลอง)'
                : 'สร้างบัญชีแล้ว',
            )
          }
        />
      </PlatformLayout>
    );
  if (view === 'assign')
    return (
      <PlatformLayout
        route={route}
        heading="แต่งตั้ง Event Admin"
        subtitle="มอบสิทธิ์ผู้ดูแลงานกีฬาเฉพาะงานที่เลือก"
        headerActions={
          <Button onClick={() => navigate(user ? 'detail' : 'list', user?.id)}>
            <ArrowLeft size={15} aria-hidden="true" />
            กลับรายการบัญชี
          </Button>
        }
      >
        <AssignAdmin
          data={data}
          adapter={adapter}
          refresh={refresh}
          selected={selected}
          initialEventId={preselectedEventId}
          onCancel={() => navigate(user ? 'detail' : 'list', user?.id)}
          onAssigned={(id) => navigate('detail', id, 'แต่งตั้ง Event Admin แล้ว')}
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
          onBack={() => navigate('list')}
          onAssign={() => navigate('assign', user.id)}
        />
      </PlatformLayout>
    );
  const activeStatusFilter = list.filters[0] ?? '';
  const hasFilters = Boolean(list.search || list.filters[0] || list.filters[1]);
  return (
    <PlatformLayout
      route={route}
      subtitle="บัญชีผู้ใช้ระดับแพลตฟอร์มและสิทธิ์การเข้าถึง"
      headerActions={
        <>
          <Button
            onClick={() => navigate('assign')}
            disabled={!data.users.length || !data.events.some(({ status }) => status !== 'archived')}
          >
            <ShieldPlus size={16} aria-hidden="true" />
            แต่งตั้ง Event Admin
          </Button>
          <Button primary className="vs-btn-dark" onClick={() => navigate('create')}>
            <UserPlus size={16} aria-hidden="true" />
            สร้างบัญชี
          </Button>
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
            active: activeStatusFilter === '',
            onClick: () => list.changeFilter(0, ''),
          },
          {
            key: 'Active',
            label: 'ใช้งานอยู่',
            value: data.users.filter((u) => accountStatus(u) === 'Active').length,
            caption: 'Active',
            icon: CheckCircle2,
            tone: 'live',
            active: activeStatusFilter === 'Active',
            onClick: () => list.changeFilter(0, activeStatusFilter === 'Active' ? '' : 'Active'),
          },
          {
            key: 'Pending',
            label: 'รอเปิดใช้งาน',
            value: data.users.filter((u) => accountStatus(u) === 'Pending').length,
            caption: 'Pending',
            icon: Clock,
            tone: 'warning',
            active: activeStatusFilter === 'Pending',
            onClick: () => list.changeFilter(0, activeStatusFilter === 'Pending' ? '' : 'Pending'),
          },
          {
            key: 'Suspended',
            label: 'ถูกระงับ',
            value: data.users.filter((u) => accountStatus(u) === 'Suspended').length,
            caption: 'Suspended',
            icon: Ban,
            tone: 'danger',
            active: activeStatusFilter === 'Suspended',
            onClick: () =>
              list.changeFilter(0, activeStatusFilter === 'Suspended' ? '' : 'Suspended'),
          },
        ]}
      />

      <TableCard>
        <TableToolbar
          countText={
            <span className="flex items-center gap-2.5">
              <span>แสดง {list.total} รายการ</span>
              {hasFilters && (
                <button
                  type="button"
                  className="text-xs font-semibold text-accent-foreground underline underline-offset-4 hover:opacity-80"
                  onClick={() => {
                    list.changeSearch('');
                    list.changeFilter(0, '');
                    list.changeFilter(1, '');
                  }}
                >
                  ล้างตัวกรอง
                </button>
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
            className="w-auto min-w-[148px]"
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
            className="w-auto min-w-[158px]"
            value={list.filters[1] ?? ''}
            onChange={(e) => list.changeFilter(1, e.target.value)}
          >
            <option value="">ประเภท: ทั้งหมด</option>
            <option value="platform">ประเภท: Super Admin</option>
            <option value="standard">ประเภท: บัญชีทั่วไป</option>
          </Select>
        </TableToolbar>

        {list.rows.length ? (
          <div className="vs-sa-records">
            <div
              className="vs-sa-record vs-sa-columns border-b border-border bg-muted/30 px-5 py-3 text-xs font-semibold text-muted-foreground"
              aria-hidden="true"
            >
              <span>บัญชีผู้ใช้</span>
              <span>งานกีฬา / บทบาท</span>
              <span>สถานะ</span>
              <span className="text-right">การดำเนินการ</span>
            </div>
            <ul className="divide-y divide-border">
              {list.rows.map((item) => {
                const membership = item.memberships.find((member) => member.isActive);
                const userState = accountStatus(item);
                return (
                  <li
                    className="vs-sa-record px-5 py-4 transition-colors hover:bg-muted/20"
                    key={item.id}
                  >
                    <div>
                      <strong className="text-[0.94rem] font-semibold text-foreground">
                        {item.email}
                      </strong>
                      <small className="text-xs text-muted-foreground">
                        {item.fullName} · {item.username}
                      </small>
                    </div>
                    <div>
                      <span className="text-sm text-foreground">
                        {data.events.find(({ id }) => id === membership?.eventId)?.name ??
                          (item.isSuperAdmin ? 'แพลตฟอร์ม' : 'ยังไม่มีสิทธิ์ในงาน')}
                      </span>
                      {membership && (
                        <small className="text-xs text-muted-foreground">
                          {roles[membership.role]}
                        </small>
                      )}
                    </div>
                    <div>
                      <StatusDotBadge status={statusTones[userState]}>{userState}</StatusDotBadge>
                    </div>
                    <div className="vs-sa-row-actions sm:justify-end">
                      <button
                        type="button"
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-accent/70 cursor-pointer"
                        aria-label={`จัดการ ${item.email}`}
                        onClick={() => navigate('detail', item.id)}
                      >
                        <Settings size={14} aria-hidden="true" />
                        จัดการ
                      </button>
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
              title="ไม่พบบัญชีตามตัวกรอง"
              description="ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองสถานะเพื่อดูรายชื่อบัญชีทั้งหมด"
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
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const password = formText(values, 'password');
    const isSuperAdmin = values.get('isSuperAdmin') === 'true';
    void submission.run(
      async () => {
        const result = await adapter.createUser({
          username: formText(values, 'username'),
          fullName: formText(values, 'fullName'),
          email: formText(values, 'email'),
          sendActivationEmail: !password,
          ...(mode === 'real' ? { isSuperAdmin } : {}),
          ...(mode === 'real' && password ? { password, isActive: true } : {}),
        });
        await refresh();
        return result;
      },
      ({ user, activationEmailQueued }) => onCreated(user.id, activationEmailQueued),
    );
  }
  return (
    <TableCard className="p-5">
      <form className="vs-stack" onSubmit={submit} noValidate>
        {submission.error && <ErrorNotice error={submission.error} />}
        <fieldset className="vs-sa-fieldset vs-stack" disabled={submission.pending}>
          <div className="vs-form-grid vs-sa-form-grid">
            <FormField
              label="อีเมลบัญชี"
              error={submission.error?.field === 'email' ? submission.error.message : undefined}
            >
              <Input name="email" type="email" autoComplete="off" required maxLength={254} />
            </FormField>
            <FormField
              label="ชื่อที่แสดง"
              error={submission.error?.field === 'fullName' ? submission.error.message : undefined}
            >
              <Input name="fullName" required maxLength={255} />
            </FormField>
            <FormField
              label="ชื่อผู้ใช้"
              error={submission.error?.field === 'username' ? submission.error.message : undefined}
            >
              <Input
                name="username"
                required
                maxLength={64}
                autoCapitalize="none"
                spellCheck={false}
              />
            </FormField>
            {mode === 'real' && (
              <>
                <FormField label="ประเภทบัญชี">
                  <Select name="isSuperAdmin" defaultValue="false">
                    <option value="false">บัญชีทั่วไป</option>
                    <option value="true">Super Admin</option>
                  </Select>
                </FormField>
                <FormField
                  label="รหัสผ่านเริ่มต้น (ไม่บังคับ)"
                  error={
                    submission.error?.field === 'password' ? submission.error.message : undefined
                  }
                >
                  <Input
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="เว้นว่างเพื่อส่งอีเมลเปิดใช้งาน"
                    maxLength={128}
                  />
                </FormField>
              </>
            )}
          </div>
          <Notice kind="warning">
            {mode === 'real'
              ? 'หากเว้นว่างรหัสผ่านเริ่มต้น ระบบจะส่งคำขอเปิดใช้งานแบบใช้ครั้งเดียวภายใน 24 ชั่วโมงไปยังอีเมลที่ระบุ'
              : 'คำขอเปิดใช้งานใช้ได้ครั้งเดียวภายใน 24 ชั่วโมง การส่งอีเมลในรุ่นนี้เป็นการจำลอง'}
          </Notice>
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border pt-4">
            <Button onClick={onCancel}>ยกเลิก</Button>
            <Button primary type="submit" className="vs-btn-dark">
              {submission.pending
                ? 'กำลังบันทึก…'
                : mode === 'real'
                  ? 'สร้างบัญชี'
                  : 'สร้างบัญชี (จำลอง)'}
            </Button>
          </div>
        </fieldset>
      </form>
    </TableCard>
  );
}

function AssignAdmin({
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
  onAssigned: (id: string) => void;
}) {
  const submission = usePlatformSubmission();
  const events = data.events.filter(({ status }) => status !== 'archived');
  const defaultEventId =
    initialEventId && events.some((e) => e.id === initialEventId) ? initialEventId : '';
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const userId = formText(values, 'userId');
    const eventId = formText(values, 'eventId');
    void submission.run(
      async () => {
        await adapter.appointMember(eventId, { userId, role: 'event_admin' });
        await refresh();
      },
      () => onAssigned(userId),
    );
  }
  return (
    <TableCard className="p-5">
      <form className="vs-stack" onSubmit={submit}>
        {submission.error && <ErrorNotice error={submission.error} />}
        <fieldset className="vs-sa-fieldset vs-stack" disabled={submission.pending}>
          <div className="vs-form-grid vs-sa-form-grid">
            <FormField label="บัญชีผู้ใช้">
              <Select name="userId" required defaultValue={selected ?? ''}>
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
              <Select name="eventId" required defaultValue={defaultEventId}>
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
          <p className="text-xs font-medium text-muted-foreground">บทบาท: Event Admin</p>
          {!events.length && (
            <EmptyPanel
              icon={Trophy}
              title="ยังไม่มีงานที่เปิดให้แต่งตั้งผู้ดูแล"
              description="สร้างงานกีฬาใหม่ก่อนเพื่อแต่งตั้ง Event Admin"
            />
          )}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border pt-4">
            <Button onClick={onCancel}>ยกเลิก</Button>
            <Button primary type="submit" disabled={!events.length} className="vs-btn-dark">
              {submission.pending ? 'กำลังบันทึก…' : 'ยืนยันการแต่งตั้ง'}
            </Button>
          </div>
        </fieldset>
      </form>
    </TableCard>
  );
}

function AccountDetail({
  data,
  user,
  adapter,
  refresh,
  feedback,
  onFeedback,
  onBack,
  onAssign,
}: AccountProps & {
  user: User;
  feedback: string;
  onFeedback: (message: string) => void;
  onBack: () => void;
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
  const editSubmission = usePlatformSubmission();
  const memberSubmission = usePlatformSubmission();
  const status = accountStatus(user);
  const nextAction = user.isActive ? 'ระงับบัญชี' : 'เปิดใช้งานบัญชีอีกครั้ง';
  const canAssign = data.events.some(({ status }) => status !== 'archived');
  return (
    <div className="vs-stack">
      {feedback && <Notice kind="success">{feedback}</Notice>}
      {status === 'Pending' && (
        <Notice kind="warning">รอเปิดใช้งาน · คำขอใช้ได้ครั้งเดียวภายใน 24 ชั่วโมง</Notice>
      )}
      {user.isLocked && (
        <Notice kind="warning">บัญชีนี้ถูกล็อกชั่วคราวจากการกรอกรหัสผ่านผิดหลายครั้ง</Notice>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="vs-stack">
          <TableCard className="p-5">
            <h2 className="mb-3.5 text-base font-bold text-foreground">ข้อมูลบัญชีผู้ใช้</h2>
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
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                  <dt className="text-xs font-medium text-muted-foreground">
                    การยืนยันตัวตนสองชั้น (MFA)
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-foreground">
                    {user.mfaEnabled ? 'เปิดใช้งานแล้ว' : 'ยังไม่เปิดใช้งาน'}
                  </dd>
                </div>
              )}
            </dl>
          </TableCard>

          <TableCard className="p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-foreground">สิทธิ์สมาชิกงานกีฬา</h2>
              <Button onClick={onAssign} disabled={!canAssign}>
                <ShieldPlus size={15} aria-hidden="true" />
                แต่งตั้ง Event Admin
              </Button>
            </div>
            {user.memberships.length ? (
              <ul className="divide-y divide-border rounded-xl border border-border">
                {user.memberships.map((member) => {
                  const targetEvent = data.events.find(({ id }) => id === member.eventId);
                  return (
                    <li
                      key={member.membershipId}
                      className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        {targetEvent ? (
                          <Link
                            href={`/super-admin/events/${encodeURIComponent(targetEvent.id)}`}
                            className="block truncate text-sm font-semibold text-foreground hover:text-accent-foreground hover:underline"
                          >
                            {targetEvent.name}
                          </Link>
                        ) : (
                          <strong className="block truncate text-sm font-semibold text-foreground">
                            {member.eventId}
                          </strong>
                        )}
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          <span>{roles[member.role]}</span>
                          <StatusDotBadge status={member.isActive ? 'live' : 'neutral'}>
                            {member.isActive ? 'สมาชิกเปิดใช้งาน' : 'สมาชิกปิดใช้งาน'}
                          </StatusDotBadge>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {mode === 'real' && targetEvent && (
                          <Link
                            href={tenantEventPath(targetEvent.slug, '/manage')}
                            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-muted/50"
                          >
                            <Settings size={13} aria-hidden="true" />
                            จัดการงาน
                          </Link>
                        )}
                        {mode === 'real' && adapter.updateMembership && (
                          <Button onClick={() => setEditingMember(member)}>แก้ไขสิทธิ์</Button>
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
                description="สามารถแต่งตั้งบัญชีนี้เป็น Event Admin ให้กับงานกีฬาได้จากปุ่มด้านบน"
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
          <div className="mt-4 flex flex-col gap-2.5">
            {mode === 'real' && adapter.updateUser && (
              <Button onClick={() => setEditingUser(true)} className="w-full justify-center">
                แก้ไขข้อมูลบัญชี
              </Button>
            )}
            {status === 'Pending' ? (
              mode === 'real' && adapter.resendActivation ? (
                <Button
                  onClick={() => setConfirm('resend-activation')}
                  className="w-full justify-center"
                >
                  ส่งอีเมลเปิดใช้งานอีกครั้ง
                </Button>
              ) : (
                <Button
                  onClick={() => setConfirm('activation')}
                  className="w-full justify-center"
                >
                  จำลองการใช้คำขอเปิดใช้งาน
                </Button>
              )
            ) : (
              !user.isSuperAdmin && (
                <Button
                  onClick={() => setConfirm(user.isActive ? 'suspend' : 'reactivate')}
                  className="w-full justify-center"
                >
                  {nextAction}
                </Button>
              )
            )}
            {mode === 'real' && user.isLocked && adapter.unlockUser && (
              <Button onClick={() => setConfirm('unlock')} className="w-full justify-center">
                ปลดล็อกบัญชี
              </Button>
            )}
            {mode === 'real' && user.isActive && adapter.sendPasswordReset && (
              <Button
                onClick={() => setConfirm('reset-password')}
                className="w-full justify-center"
              >
                ส่งลิงก์รีเซ็ตรหัสผ่าน
              </Button>
            )}
            {mode === 'real' && user.isActive && adapter.revokeSessions && (
              <Button
                onClick={() => setConfirm('revoke-sessions')}
                className="w-full justify-center"
              >
                เพิกถอนทุกเซสชัน
              </Button>
            )}
            <Button onClick={onBack} className="w-full justify-center">
              กลับรายการบัญชี
            </Button>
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
          <p>จำลองการเปิดใช้งานจากฝั่งผู้รับอีเมล</p>
        </ConfirmChange>
      )}
      {confirm === 'resend-activation' && adapter.resendActivation && (
        <ConfirmChange
          title="ยืนยันการส่งอีเมลเปิดใช้งานอีกครั้ง"
          onClose={() => setConfirm(undefined)}
          onConfirm={async () => {
            await adapter.resendActivation!(user.id);
            await refresh();
          }}
          onSuccess={() => {
            onFeedback('ส่งอีเมลเปิดใช้งานบัญชีใหม่แล้ว');
            setConfirm(undefined);
          }}
        >
          <p>{user.email}</p>
          <p>ระบบจะออกลิงก์เปิดใช้งานแบบใช้ครั้งเดียวใหม่และยกเลิกลิงก์เดิม</p>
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
          <p>ล้างจำนวนครั้งที่เข้าสู่ระบบผิดพลาดและอนุญาตให้เข้าสู่ระบบได้อีกครั้ง</p>
        </ConfirmChange>
      )}
      {confirm === 'reset-password' && adapter.sendPasswordReset && (
        <ConfirmChange
          title="ยืนยันส่งลิงก์รีเซ็ตรหัสผ่าน"
          onClose={() => setConfirm(undefined)}
          onConfirm={async () => {
            await adapter.sendPasswordReset!(user.id);
            await refresh();
          }}
          onSuccess={() => {
            onFeedback('ส่งลิงก์ตั้งรหัสผ่านใหม่ไปยังอีเมลผู้ใช้แล้ว');
            setConfirm(undefined);
          }}
        >
          <p>{user.email}</p>
          <p>ลิงก์ตั้งรหัสผ่านใหม่มีอายุใช้งานแบบใช้ครั้งเดียวภายใน 24 ชั่วโมง</p>
        </ConfirmChange>
      )}
      {confirm === 'revoke-sessions' && adapter.revokeSessions && (
        <ConfirmChange
          title="ยืนยันเพิกถอนทุกเซสชัน"
          onClose={() => setConfirm(undefined)}
          onConfirm={async () => {
            await adapter.revokeSessions!(user.id);
            await refresh();
          }}
          onSuccess={() => {
            onFeedback('เพิกถอนทุกเซสชันที่เปิดอยู่ของบัญชีนี้แล้ว');
            setConfirm(undefined);
          }}
        >
          <p>{user.email}</p>
          <Notice kind="warning">ผู้ใช้จะถูกออกจากระบบในทุกอุปกรณ์และต้องเข้าสู่ระบบใหม่</Notice>
        </ConfirmChange>
      )}
      {removeMember && adapter.deactivateMembership && (
        <ConfirmChange
          title="ยืนยันปิดใช้งานสิทธิ์สมาชิก"
          onClose={() => setRemoveMember(undefined)}
          onConfirm={async () => {
            await adapter.deactivateMembership!(removeMember.eventId, removeMember.membershipId);
            await refresh();
          }}
          onSuccess={() => {
            onFeedback('ปิดใช้งานสิทธิ์สมาชิกในงานกีฬาแล้ว');
            setRemoveMember(undefined);
          }}
        >
          <p>
            {user.email} · {data.events.find(({ id }) => id === removeMember.eventId)?.name} (
            {roles[removeMember.role]})
          </p>
          <Notice kind="warning">บัญชีจะไม่สามารถเข้าถึงพื้นที่นี้ของงานกีฬาได้จนกว่าจะเปิดสิทธิ์ใหม่</Notice>
        </ConfirmChange>
      )}
      {editingUser && adapter.updateUser && (
        <Dialog
          title="แก้ไขข้อมูลบัญชีผู้ใช้"
          closeDisabled={editSubmission.pending}
          onClose={() => setEditingUser(false)}
        >
          <form
            className="vs-stack"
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
            <fieldset className="vs-sa-fieldset vs-stack" disabled={editSubmission.pending}>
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
                <Input name="email" type="email" defaultValue={user.email} required maxLength={254} />
              </FormField>
              <FormField label="ประเภทบัญชี">
                <Select name="isSuperAdmin" defaultValue={String(user.isSuperAdmin)}>
                  <option value="false">บัญชีทั่วไป</option>
                  <option value="true">Super Admin</option>
                </Select>
              </FormField>
              <div className="vs-actions">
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
            className="vs-stack"
            onSubmit={(ev) => {
              ev.preventDefault();
              const form = new FormData(ev.currentTarget);
              const nextRole = formText(form, 'role') as Membership['role'];
              const nextActive = form.get('isActive') === 'true';
              const reason = formText(form, 'reason');
              void memberSubmission.run(
                async () => {
                  await adapter.updateMembership!(editingMember.eventId, editingMember.membershipId, {
                    role: nextRole,
                    isActive: nextActive,
                    ...(reason ? { reason } : {}),
                  });
                  await refresh();
                },
                () => {
                  onFeedback('อัปเดตสิทธิ์สมาชิกในงานกีฬาเรียบร้อยแล้ว');
                  setEditingMember(undefined);
                },
              );
            }}
          >
            <p>
              {user.email} · {data.events.find(({ id }) => id === editingMember.eventId)?.name}
            </p>
            {memberSubmission.error && <ErrorNotice error={memberSubmission.error} />}
            <fieldset className="vs-sa-fieldset vs-stack" disabled={memberSubmission.pending}>
              <FormField label="บทบาทในงาน">
                <Select name="role" defaultValue={editingMember.role}>
                  <option value="event_admin">Event Admin</option>
                  <option value="scorekeeper">Scorekeeper</option>
                  <option value="team_manager">Team Manager</option>
                </Select>
              </FormField>
              <FormField label="สถานะสมาชิก">
                <Select name="isActive" defaultValue={String(editingMember.isActive)}>
                  <option value="true">เปิดใช้งาน</option>
                  <option value="false">ปิดใช้งาน</option>
                </Select>
              </FormField>
              <FormField label="เหตุผล (ไม่บังคับ)">
                <Input name="reason" maxLength={500} placeholder="เช่น ปรับบทบาทหลังเริ่มงาน" />
              </FormField>
              <div className="vs-actions">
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
