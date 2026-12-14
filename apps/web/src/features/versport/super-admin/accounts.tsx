'use client';

import { useState, type FormEvent } from 'react';
import { Button, FormField, Input, Select, StatusChip } from '../primitives';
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
import { type Membership, type PlatformSnapshot, type SuperAdminAdapter } from './contracts';
import { accountStatus } from './mock';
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

export function AccountWorkspace({
  route,
  data,
  adapter,
  refresh,
}: AccountProps & { route: ScreenRoute }) {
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
              queued ? 'สร้างบัญชีแล้ว · เข้าคิวส่งคำขอเปิดใช้งาน (จำลอง)' : 'สร้างบัญชีแล้ว',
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
  return (
    <PlatformLayout route={route} subtitle="บัญชีผู้ใช้ระดับแพลตฟอร์ม">
      <div className="vs-actions vs-sa-actions">
        <Button primary onClick={() => navigate('create')}>
          สร้างบัญชี
        </Button>
        <Button
          onClick={() => navigate('assign')}
          disabled={!data.users.length || !data.events.some(({ status }) => status !== 'archived')}
        >
          แต่งตั้ง Event Admin
        </Button>
      </div>
      <section className="vs-card vs-stack vs-sa-list-card">
        <div className="vs-sa-filters">
          <FormField label="ค้นหาบัญชี">
            <Input
              type="search"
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
        {list.rows.length ? (
          <div className="vs-sa-records">
            <ul>
              {list.rows.map((item) => {
                const membership = item.memberships.find((member) => member.isActive);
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
                      <StatusChip>{accountStatus(item)}</StatusChip>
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
  const submission = usePlatformSubmission();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    void submission.run(
      async () => {
        const result = await adapter.createUser({
          username: formText(values, 'username'),
          fullName: formText(values, 'fullName'),
          email: formText(values, 'email'),
          sendActivationEmail: true,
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
        </div>
        <Notice kind="warning">
          คำขอเปิดใช้งานใช้ได้ครั้งเดียวภายใน 24 ชั่วโมง การส่งอีเมลในรุ่นนี้เป็นการจำลอง
        </Notice>
        <div className="vs-actions vs-sa-actions">
          <Button primary type="submit">
            {submission.pending ? 'กำลังบันทึก…' : 'สร้างบัญชี (จำลอง)'}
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
  const [confirm, setConfirm] = useState<'suspend' | 'reactivate' | 'activation'>();
  const status = accountStatus(user);
  const nextAction = user.isActive ? 'ระงับบัญชี' : 'เปิดใช้งานบัญชีอีกครั้ง';
  const canAssign = data.events.some(({ status }) => status !== 'archived');
  return (
    <section className="vs-card vs-stack">
      {feedback && <Notice kind="success">{feedback}</Notice>}
      {status === 'Pending' && (
        <Notice kind="warning">รอเปิดใช้งาน · คำขอใช้ได้ครั้งเดียวภายใน 24 ชั่วโมง</Notice>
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
            <StatusChip>{status}</StatusChip>
          </dd>
        </div>
      </dl>
      <h2>สิทธิ์สมาชิกงานกีฬา</h2>
      {user.memberships.length ? (
        <ul className="vs-sa-memberships">
          {user.memberships.map((member) => (
            <li key={member.membershipId}>
              <span>
                {data.events.find(({ id }) => id === member.eventId)?.name} · {roles[member.role]}
              </span>
              <StatusChip>{member.isActive ? 'สมาชิกเปิดใช้งาน' : 'สมาชิกปิดใช้งาน'}</StatusChip>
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
          <Button onClick={() => setConfirm('activation')}>จำลองการใช้คำขอเปิดใช้งาน</Button>
        ) : (
          !user.isSuperAdmin && (
            <Button onClick={() => setConfirm(user.isActive ? 'suspend' : 'reactivate')}>
              {nextAction}
            </Button>
          )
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
              ? 'ระงับการเข้าถึงทุกงานและเพิกถอนเซสชันของบัญชีในระบบจริง'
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
    </section>
  );
}
