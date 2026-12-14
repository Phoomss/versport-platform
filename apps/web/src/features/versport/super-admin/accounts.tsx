'use client';

import { Ban, CheckCircle2, Clock, ShieldPlus, UserPlus, Users } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAuthMode } from '../auth/provider';
import { Button, Dialog, FormField, Input, Select, StatusChip } from '../primitives';
import { Empty, ErrorNotice, Notice } from '../ui';
import type { ScreenRoute } from '../routes';
import {
  ConfirmChange,
  Filter,
  formText,
  Pagination,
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
  const [view, setView] = useState<'list' | 'create' | 'detail' | 'assign'>('list');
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
      <PlatformLayout route={route} heading="สร้างบัญชีผู้ใช้" subtitle="ส่งคำขอเปิดใช้งานแบบใช้ครั้งเดียว">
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
      <PlatformLayout route={route} heading="แต่งตั้ง Event Admin" subtitle="มอบสิทธิ์เฉพาะงานที่เลือก">
        <AssignAdmin
          data={data}
          adapter={adapter}
          refresh={refresh}
          selected={selected}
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
  const summaryCards = [
    { key: '', label: 'บัญชีทั้งหมด', count: data.users.length, icon: Users, tone: 'all' },
    {
      key: 'Active',
      label: 'ใช้งานอยู่',
      count: data.users.filter((u) => accountStatus(u) === 'Active').length,
      icon: CheckCircle2,
      tone: 'live',
    },
    {
      key: 'Pending',
      label: 'รอเปิดใช้งาน',
      count: data.users.filter((u) => accountStatus(u) === 'Pending').length,
      icon: Clock,
      tone: 'warning',
    },
    {
      key: 'Suspended',
      label: 'ถูกระงับ',
      count: data.users.filter((u) => accountStatus(u) === 'Suspended').length,
      icon: Ban,
      tone: 'danger',
    },
  ] as const;

  return (
    <PlatformLayout route={route} subtitle="บัญชีผู้ใช้ระดับแพลตฟอร์ม">
      <div className="vs-kpi-strip" role="group" aria-label="สรุปจำนวนบัญชีตามสถานะ">
        {summaryCards.map(({ key, label, count, icon: Icon, tone }) => {
          const selected = activeStatusFilter === key;
          return (
            <button
              key={label}
              type="button"
              className="vs-kpi-card"
              data-tone={tone}
              aria-pressed={selected}
              onClick={() => list.changeFilter(0, selected && key ? '' : key)}
            >
              <span className="vs-kpi-head">
                <span>{label}</span>
                <Icon size={18} aria-hidden="true" />
              </span>
              <strong>{count}</strong>
            </button>
          );
        })}
      </div>
      <div className="vs-actions vs-sa-actions">
        <Button primary onClick={() => navigate('create')}>
          <UserPlus size={18} aria-hidden="true" />
          สร้างบัญชี
        </Button>
        <Button
          onClick={() => navigate('assign')}
          disabled={!data.users.length || !data.events.some(({ status }) => status !== 'archived')}
        >
          <ShieldPlus size={18} aria-hidden="true" />
          แต่งตั้ง Event Admin
        </Button>
      </div>
      <section className="vs-card vs-stack vs-sa-list-card">
        <div className="vs-sa-filters">
          <FormField label="ค้นหาบัญชี">
            <Input
              type="search"
              placeholder="อีเมล, ชื่อผู้ใช้ หรือชื่อที่แสดง…"
              maxLength={120}
              value={list.search}
              onChange={(event) => list.changeSearch(event.target.value)}
            />
          </FormField>
          <Filter
            label="สถานะบัญชี"
            options={statuses.map((status) => [status, status] as const)}
            value={list.filters[0] ?? ''}
            onChange={(value) => list.changeFilter(0, value)}
          />
          <Filter
            label="ประเภทบัญชี"
            options={[
              ['platform', 'Super Admin'],
              ['standard', 'บัญชีทั่วไป'],
            ]}
            value={list.filters[1] ?? ''}
            onChange={(value) => list.changeFilter(1, value)}
          />
        </div>
        {hasFilters && (
          <div className="vs-filter-bar">
            <span className="vs-muted">แสดง {list.total} จาก {data.users.length} บัญชี</span>
            <button
              type="button"
              className="vs-text-button"
              onClick={() => {
                list.changeSearch('');
                list.changeFilter(0, '');
                list.changeFilter(1, '');
              }}
            >
              ล้างตัวกรอง
            </button>
          </div>
        )}
        {list.rows.length ? (
          <div className="vs-sa-records">
            <div className="vs-sa-record vs-sa-columns" aria-hidden="true">
              <span>บัญชีผู้ใช้</span>
              <span>งานกีฬา / บทบาท</span>
              <span>สถานะ</span>
              <span>การดำเนินการ</span>
            </div>
            <ul>
              {list.rows.map((item) => {
                const membership = item.memberships.find((member) => member.isActive);
                const userState = accountStatus(item);
                return (
                  <li className="vs-sa-record" key={item.id}>
                    <div>
                      <strong>{item.email}</strong>
                      <small>
                        {item.fullName} · {item.username}
                      </small>
                    </div>
                    <div>
                      <span>
                        {data.events.find(({ id }) => id === membership?.eventId)?.name ??
                          (item.isSuperAdmin ? 'แพลตฟอร์ม' : 'ยังไม่มีสิทธิ์ในงาน')}
                      </span>
                      {membership && <small>{roles[membership.role]}</small>}
                    </div>
                    <div>
                      <StatusChip status={statusTones[userState]}>{userState}</StatusChip>
                    </div>
                    <button
                      type="button"
                      className="vs-sa-link"
                      aria-label={`จัดการ ${item.email}`}
                      onClick={() => navigate('detail', item.id)}
                    >
                      จัดการ
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <Empty>ไม่พบบัญชีตามตัวกรอง</Empty>
        )}
        <Pagination {...list} />
        <Notice kind="warning">
          Event Admin จัดการสิทธิ์สมาชิกได้เฉพาะในงานของตน การระงับบัญชีระดับแพลตฟอร์มเป็นสิทธิ์ของ Super Admin
        </Notice>
      </section>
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
    <form className="vs-card vs-stack" onSubmit={submit} noValidate>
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
                error={submission.error?.field === 'password' ? submission.error.message : undefined}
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
        <div className="vs-actions vs-sa-actions">
          <Button primary type="submit">
            {submission.pending
              ? 'กำลังบันทึก…'
              : mode === 'real'
                ? 'สร้างบัญชี'
                : 'สร้างบัญชี (จำลอง)'}
          </Button>
          <Button onClick={onCancel}>ยกเลิก</Button>
        </div>
      </fieldset>
    </form>
  );
}

function AssignAdmin({
  data,
  adapter,
  refresh,
  selected,
  onCancel,
  onAssigned,
}: AccountProps & {
  selected?: string;
  onCancel: () => void;
  onAssigned: (id: string) => void;
}) {
  const submission = usePlatformSubmission();
  const events = data.events.filter(({ status }) => status !== 'archived');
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
    <form className="vs-card vs-stack" onSubmit={submit}>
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
            <Select name="eventId" required defaultValue="">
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
        <p>บทบาท: Event Admin</p>
        {!events.length && <Empty>ยังไม่มีงานที่เปิดให้แต่งตั้งผู้ดูแล</Empty>}
        <div className="vs-actions vs-sa-actions">
          <Button primary type="submit" disabled={!events.length}>
            {submission.pending ? 'กำลังบันทึก…' : 'ยืนยันการแต่งตั้ง'}
          </Button>
          <Button onClick={onCancel}>ยกเลิก</Button>
        </div>
      </fieldset>
    </form>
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
    <section className="vs-card vs-stack">
      {feedback && <Notice kind="success">{feedback}</Notice>}
      {status === 'Pending' && (
        <Notice kind="warning">รอเปิดใช้งาน · คำขอใช้ได้ครั้งเดียวภายใน 24 ชั่วโมง</Notice>
      )}
      {user.isLocked && (
        <Notice kind="warning">บัญชีนี้ถูกล็อกชั่วคราวจากการกรอกรหัสผ่านผิดหลายครั้ง</Notice>
      )}
      <dl className="vs-sa-details">
        <div>
          <dt>ชื่อผู้ใช้</dt>
          <dd>{user.username}</dd>
        </div>
        <div>
          <dt>ชื่อที่แสดง</dt>
          <dd>{user.fullName}</dd>
        </div>
        <div>
          <dt>สถานะระดับแพลตฟอร์ม</dt>
          <dd>
            <StatusChip status={statusTones[status]}>{status}</StatusChip>
          </dd>
        </div>
        {mode === 'real' && (
          <div>
            <dt>การยืนยันตัวตนสองชั้น (MFA)</dt>
            <dd>{user.mfaEnabled ? 'เปิดใช้งานแล้ว' : 'ยังไม่เปิดใช้งาน'}</dd>
          </div>
        )}
      </dl>
      <h2>สิทธิ์สมาชิกงานกีฬา</h2>
      {user.memberships.length ? (
        <ul className="vs-sa-memberships">
          {user.memberships.map((member) => (
            <li key={member.membershipId}>
              <span>
                {data.events.find(({ id }) => id === member.eventId)?.name} · {roles[member.role]}
              </span>
              <div className="vs-actions">
                <StatusChip status={member.isActive ? 'live' : 'neutral'}>
                  {member.isActive ? 'สมาชิกเปิดใช้งาน' : 'สมาชิกปิดใช้งาน'}
                </StatusChip>
                {mode === 'real' && adapter.updateMembership && (
                  <Button onClick={() => setEditingMember(member)}>แก้ไขสิทธิ์</Button>
                )}
                {mode === 'real' && member.isActive && adapter.deactivateMembership && (
                  <Button onClick={() => setRemoveMember(member)}>ปิดสิทธิ์</Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>ยังไม่มีสิทธิ์สมาชิกในงานกีฬา</Empty>
      )}
      <Notice kind="warning">
        การระงับบัญชีมีผลต่อการเข้าสู่ระบบและการเข้าถึงทุกงาน สถานะสิทธิ์สมาชิกแต่ละงานยังคงเดิม
      </Notice>
      <div className="vs-actions vs-sa-actions">
        {status === 'Pending' ? (
          mode === 'real' && adapter.resendActivation ? (
            <Button onClick={() => setConfirm('resend-activation')}>ส่งอีเมลเปิดใช้งานอีกครั้ง</Button>
          ) : (
            <Button onClick={() => setConfirm('activation')}>จำลองการใช้คำขอเปิดใช้งาน</Button>
          )
        ) : (
          !user.isSuperAdmin && (
            <Button onClick={() => setConfirm(user.isActive ? 'suspend' : 'reactivate')}>
              {nextAction}
            </Button>
          )
        )}
        {mode === 'real' && adapter.updateUser && (
          <Button onClick={() => setEditingUser(true)}>แก้ไขข้อมูลบัญชี</Button>
        )}
        {mode === 'real' && user.isLocked && adapter.unlockUser && (
          <Button onClick={() => setConfirm('unlock')}>ปลดล็อกบัญชี</Button>
        )}
        {mode === 'real' && user.isActive && adapter.sendPasswordReset && (
          <Button onClick={() => setConfirm('reset-password')}>ส่งลิงก์รีเซ็ตรหัสผ่าน</Button>
        )}
        {mode === 'real' && user.isActive && adapter.revokeSessions && (
          <Button onClick={() => setConfirm('revoke-sessions')}>เพิกถอนทุกเซสชัน</Button>
        )}
        <Button onClick={onAssign} disabled={!canAssign}>
          แต่งตั้ง Event Admin
        </Button>
        <Button onClick={onBack}>กลับรายการบัญชี</Button>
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
    </section>
  );
}
