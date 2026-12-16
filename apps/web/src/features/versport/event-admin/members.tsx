'use client';

import { Input } from '../primitives';

import { ExternalLink, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuth, useAuthMode } from '../auth/provider';
import {
  EmptyPanel,
  SearchField,
  StatusDotBadge,
  TableCard,
  TableFooter,
  TableToolbar,
} from '../control-ui';
import type { ManagementData, SetupRecords } from '../contracts';
import { Action, ErrorNotice, Field, Modal, Notice } from '../ui';
import { Button, Select } from '../primitives';
import { memberRoles, type LookupUser, type MembersAdapter } from './member-contracts';

type Member = SetupRecords['members'];
type EditableRole = Exclude<Member['role'], 'event_admin'>;
type Panel = { kind: 'link' | 'invite' } | { kind: 'edit' | 'status' | 'sports'; member: Member };
type Props = {
  data: ManagementData;
  adapter: MembersAdapter;
  refresh: () => Promise<void>;
  readOnly: boolean;
};
const pageSize = 5;
const memberState = (member: Member) => (member.active ? 'สมาชิกเปิดใช้งาน' : 'สมาชิกปิดใช้งาน');

export function MembersManagement({ data, adapter, refresh, readOnly }: Props) {
  const mode = useAuthMode();
  const { profile } = useAuth();
  const [query, setQuery] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [panel, setPanel] = useState<Panel>();
  const [feedback, setFeedback] = useState<{ text: string; warning: boolean }>();
  const filtered = data.members.filter(
    (member) =>
      (!role || member.role === role) &&
      (!status || member.active === (status === 'active')) &&
      [member.email, member.username, member.name].some((value) =>
        value.toLowerCase().includes(query.trim().toLowerCase()),
      ),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pages);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function open(next: Panel) {
    setFeedback(undefined);
    setPanel(next);
  }

  return (
    <section className="vs-stack">
      {!readOnly && (
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button primary onClick={() => open({ kind: 'link' })}>
              <ShieldCheck size={16} aria-hidden="true" />
              เชื่อมบัญชีเดิม
            </Button>
            <Button onClick={() => open({ kind: 'invite' })}>
              <UserPlus size={16} aria-hidden="true" />
              เชิญสมาชิกใหม่
            </Button>
          </div>
          {mode === 'real' && profile?.isSuperAdmin && (
            <Action href="/super-admin/accounts">
              <ExternalLink size={15} aria-hidden="true" />
              จัดการบัญชีกลาง (Super Admin)
            </Action>
          )}
        </div>
      )}
      {feedback && <Notice kind={feedback.warning ? 'warning' : 'success'}>{feedback.text}</Notice>}

      <TableCard>
        <TableToolbar countText={`แสดง ${filtered.length} สมาชิก`}>
          <SearchField
            label="ค้นหาสมาชิกในงาน"
            placeholder="ค้นหาชื่อ อีเมล หรือชื่อผู้ใช้..."
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
          />
          <Select
            aria-label="กรองบทบาท"
            className="w-auto min-w-[155px]"
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
          >
            <option value="">บทบาท: ทั้งหมด</option>
            {Object.entries(memberRoles).map(([value, label]) => (
              <option key={value} value={value}>
                บทบาท: {label}
              </option>
            ))}
          </Select>
          <Select
            aria-label="กรองสถานะสมาชิก"
            className="w-auto min-w-[150px]"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="">สถานะ: ทั้งหมด</option>
            <option value="active">สถานะ: เปิดใช้งาน</option>
            <option value="inactive">สถานะ: ปิดใช้งาน</option>
          </Select>
        </TableToolbar>

        {visible.length ? (
          <div className="divide-y divide-border">
            {visible.map((member) => (
              <div
                className="vs-management-record flex flex-wrap items-center justify-between gap-3 rounded-none border-0 bg-transparent px-5 py-4 transition-colors hover:bg-muted/20"
                key={member.id}
              >
                <div className="grid min-w-0 gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-sm font-semibold text-foreground">{member.name}</strong>
                    <StatusDotBadge status={member.active ? 'live' : 'neutral'}>
                      {memberState(member)}
                    </StatusDotBadge>
                    <StatusDotBadge status="finished">{memberRoles[member.role]}</StatusDotBadge>
                  </div>
                  <small className="text-xs text-muted-foreground">
                    <span>{member.email}</span>
                    {member.teamId
                      ? ` · ${data.teams.find(({ id }) => id === member.teamId)?.name ?? ''}`
                      : ''}
                    {member.role === 'scorekeeper' && (
                      <>
                        {' · '}
                        <span>กีฬา {member.sportIds.length} รายการ</span>
                      </>
                    )}
                  </small>
                  {member.accountActive === false && (
                    <small className="text-xs text-[var(--color-status-warning-fg)]">
                      {member.invited
                        ? mode === 'real'
                          ? 'รอผู้ใช้เปิดใช้งานบัญชี'
                          : 'บัญชีจำลองรอเปิดใช้งาน'
                        : 'บัญชียังไม่เปิดใช้งาน'}
                    </small>
                  )}
                </div>
                {!readOnly && member.role !== 'event_admin' && !member.protected && (
                  <div className="flex flex-wrap items-center gap-2">
                    <Button onClick={() => open({ kind: 'edit', member })}>แก้ไขสมาชิก</Button>
                    {member.role === 'scorekeeper' && (
                      <Button onClick={() => open({ kind: 'sports', member })}>มอบหมายกีฬา</Button>
                    )}
                    <Button onClick={() => open({ kind: 'status', member })}>
                      {member.active ? 'ปิดใช้งานสมาชิก' : 'เปิดใช้งานสมาชิก'}
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-5">
            <EmptyPanel
              icon={Users}
              title="ไม่พบสมาชิกในงานนี้"
              description="กดปุ่ม เชื่อมบัญชีเดิม หรือ เชิญสมาชิกใหม่ เพื่อเพิ่มผู้บันทึกคะแนนหรือผู้จัดการทีม"
            />
          </div>
        )}

        <TableFooter
          page={currentPage}
          totalPages={pages}
          totalItems={filtered.length}
          unit="สมาชิก"
          onPrev={() => setPage(currentPage - 1)}
          onNext={() => setPage(currentPage + 1)}
        />
      </TableCard>
      {panel && !readOnly && (
        <MemberDialog
          data={data}
          adapter={adapter}
          panel={panel}
          close={() => setPanel(undefined)}
          done={async (text, warning) => {
            setPanel(undefined);
            setFeedback({ text, warning });
            await refresh();
          }}
        />
      )}
    </section>
  );
}

function MemberDialog({
  data,
  adapter,
  panel,
  close,
  done,
}: Pick<Props, 'data' | 'adapter'> & {
  panel: Panel;
  close: () => void;
  done: (text: string, warning: boolean) => Promise<void>;
}) {
  const mode = useAuthMode();
  const slug = data.event.slug;
  const member = 'member' in panel ? panel.member : undefined;
  const [role, setRole] = useState<EditableRole>(
    member?.role === 'team_manager' ? 'team_manager' : 'scorekeeper',
  );
  const [lookupBy, setLookupBy] = useState<'email' | 'username'>('email');
  const [found, setFound] = useState<LookupUser | null>();
  const [assignmentMode, setAssignmentMode] = useState<'assign' | 'replace'>('assign');
  const lookup = useMutation({
    mutationFn: (value: string) =>
      adapter.lookupMember(slug, lookupBy === 'email' ? { email: value } : { username: value }),
    retry: false,
    onSuccess: setFound,
  });
  const mutation = useMutation({
    mutationFn: async ({ form, revoke }: { form?: FormData; revoke?: string }) => {
      const teamId = role === 'team_manager' ? String(form?.get('teamId') ?? '') || null : null;
      if (panel.kind === 'link' && found?.canLink)
        return adapter.createMember(slug, { userId: found.id, role, teamId });
      if (panel.kind === 'invite')
        return adapter.createMember(slug, {
          role,
          teamId,
          createUser: {
            username: String(form?.get('username') ?? ''),
            email: String(form?.get('email') ?? ''),
            fullName: String(form?.get('fullName') ?? ''),
          },
        });
      if (panel.kind === 'edit')
        await adapter.updateMember(slug, panel.member.id, { role, teamId });
      if (panel.kind === 'status')
        await adapter.updateMember(slug, panel.member.id, { isActive: !panel.member.active });
      if (panel.kind === 'sports')
        await adapter.changeMemberSports(
          slug,
          panel.member.id,
          revoke
            ? { kind: 'revoke', sportId: revoke }
            : { kind: assignmentMode, sportIds: form?.getAll('sports').map(String) ?? [] },
        );
      return undefined;
    },
    retry: false,
    onSuccess(result) {
      const invitation = result?.invitation;
      return done(
        mode === 'real'
          ? invitation === 'failed'
            ? 'บันทึกสมาชิกแล้ว แต่ไม่สามารถส่งอีเมลคำเชิญได้'
            : invitation === 'simulated'
              ? 'เชิญสมาชิกและส่งอีเมลเปิดใช้งานแล้ว'
              : 'บันทึกสมาชิกเรียบร้อยแล้ว'
          : invitation === 'failed'
            ? 'บันทึกสมาชิกแล้ว แต่จำลองการส่งคำเชิญไม่สำเร็จ'
            : invitation === 'simulated'
              ? 'บันทึกคำเชิญจำลองแล้ว'
              : 'บันทึกสมาชิกในโหมดจำลองแล้ว',
        invitation === 'failed',
      );
    },
  });
  const title = {
    link: 'เชื่อมบัญชีเดิม',
    invite: 'เชิญสมาชิกใหม่',
    edit: 'แก้ไขสมาชิก',
    status: member?.active ? 'ยืนยันปิดใช้งานสมาชิก' : 'ยืนยันเปิดใช้งานสมาชิก',
    sports: 'มอบหมายกีฬาให้ผู้บันทึกคะแนน',
  }[panel.kind];
  const pending = mutation.isPending || lookup.isPending;
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pending) mutation.mutate({ form: new FormData(event.currentTarget) });
  }

  return (
    <Modal
      title={title}
      onClose={() => {
        if (!pending) close();
      }}
    >
      {member && <p>{member.email}</p>}
      {panel.kind === 'link' && (
        <form
          className="vs-stack"
          onSubmit={(event) => {
            event.preventDefault();
            if (!pending)
              lookup.mutate(String(new FormData(event.currentTarget).get('identifier') ?? ''));
          }}
        >
          <Field label="ค้นหาด้วย">
            <select
              value={lookupBy}
              disabled={pending}
              onChange={(event) => {
                setLookupBy(event.target.value === 'username' ? 'username' : 'email');
                setFound(undefined);
                lookup.reset();
              }}
            >
              <option value="email">อีเมล</option>
              <option value="username">ชื่อผู้ใช้</option>
            </select>
          </Field>
          <Field label={lookupBy === 'email' ? 'อีเมลที่ตรงกัน' : 'ชื่อผู้ใช้ที่ตรงกัน'}>
            <Input
              key={lookupBy}
              name="identifier"
              type={lookupBy === 'email' ? 'email' : 'text'}
              required
              disabled={pending}
              onChange={() => {
                setFound(undefined);
                lookup.reset();
              }}
            />
          </Field>
          <Button type="submit" disabled={pending}>
            ค้นหาบัญชี
          </Button>
          {found === null && <Notice>ไม่พบบัญชีที่ตรงกัน</Notice>}
          {found && (
            <Notice>
              {found.email} · {found.isActive ? 'บัญชีเปิดใช้งาน' : 'บัญชียังไม่เปิดใช้งาน'}
              {found.existingMembershipsInEvent.map((row) => (
                <div key={row.membershipId}>
                  {memberRoles[row.role]} · {row.isActive ? 'สมาชิกเปิดใช้งาน' : 'สมาชิกปิดใช้งาน'}
                </div>
              ))}
              {!found.canLink && <div>บัญชีนี้ได้รับการป้องกัน</div>}
            </Notice>
          )}
          {lookup.error && <ErrorNotice error={lookup.error} />}
        </form>
      )}
      {(panel.kind !== 'link' || found?.canLink) && (
        <form className="vs-stack" onSubmit={submit}>
          {panel.kind === 'invite' && (
            <>
              <Field label="ชื่อผู้ใช้ใหม่">
                <Input name="username" required minLength={3} maxLength={64} />
              </Field>
              <Field label="อีเมลใหม่">
                <Input name="email" required type="email" maxLength={255} />
              </Field>
              <Field label="ชื่อสมาชิก">
                <Input name="fullName" required maxLength={255} />
              </Field>
              <p className="vs-muted">
                {mode === 'real'
                  ? 'ระบบจะส่งลิงก์เปิดใช้งานแบบใช้ครั้งเดียวภายใน 24 ชั่วโมงไปยังอีเมลที่ระบุ'
                  : 'บัญชีจำลองรอเปิดใช้งานหลังเชิญ'}
              </p>
            </>
          )}
          {panel.kind !== 'status' && panel.kind !== 'sports' && (
            <>
              <Field label="บทบาทสมาชิก">
                <select
                  value={role}
                  disabled={pending}
                  onChange={(event) =>
                    setRole(event.target.value === 'team_manager' ? 'team_manager' : 'scorekeeper')
                  }
                >
                  <option value="scorekeeper">{memberRoles.scorekeeper}</option>
                  <option value="team_manager">{memberRoles.team_manager}</option>
                </select>
              </Field>
              {role === 'team_manager' && (
                <Field label={data.event.teamLabel}>
                  <select
                    name="teamId"
                    defaultValue={member?.teamId ?? ''}
                    required
                    disabled={pending}
                  >
                    <option value="">เลือก</option>
                    {data.teams.map(({ id, name }) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
            </>
          )}
          {panel.kind === 'status' && <p>การเปลี่ยนสถานะนี้มีผลกับสมาชิกในงานนี้</p>}
          {panel.kind === 'sports' && (
            <>
              <Field label="วิธีมอบหมายกีฬา">
                <select
                  value={assignmentMode}
                  onChange={(event) =>
                    setAssignmentMode(event.target.value === 'replace' ? 'replace' : 'assign')
                  }
                >
                  <option value="assign">เพิ่มกีฬา</option>
                  <option value="replace">แทนที่รายการกีฬา</option>
                </select>
              </Field>
              <fieldset key={assignmentMode} className="vs-stack" disabled={pending}>
                <legend>เลือกชนิดกีฬา</legend>
                {data.sports
                  .filter(
                    ({ id }) => assignmentMode === 'replace' || !panel.member.sportIds.includes(id),
                  )
                  .map(({ id, name }) => (
                    <label
                      key={id}
                      className="vs-member-option flex min-h-[44px] cursor-pointer items-center gap-2"
                    >
                      <Input
                        type="checkbox"
                        name="sports"
                        value={id}
                        defaultChecked={panel.member.sportIds.includes(id)}
                      />{' '}
                      {name}
                    </label>
                  ))}
              </fieldset>
              {panel.member.sportIds.map((id) => {
                const label = data.sports.find((sport) => sport.id === id)?.name ?? 'กีฬาที่นำออกแล้ว';
                return (
                  <div className="vs-member-actions flex flex-wrap items-center gap-2.5" key={id}>
                    <span>{label}</span>
                    <Button
                      aria-label={`ถอนสิทธิ์กีฬา ${label}`}
                      disabled={pending}
                      onClick={() => mutation.mutate({ revoke: id })}
                    >
                      ถอนสิทธิ์กีฬา
                    </Button>
                  </div>
                );
              })}
            </>
          )}
          {mutation.error && <ErrorNotice error={mutation.error} />}
          <Button type="submit" primary disabled={pending}>
            {panel.kind === 'status'
              ? title
              : panel.kind === 'invite'
                ? mode === 'real'
                  ? 'เชิญสมาชิก'
                  : 'เชิญ (จำลอง)'
                : mode === 'real'
                  ? 'บันทึก'
                  : 'บันทึก (จำลอง)'}
          </Button>
        </form>
      )}
    </Modal>
  );
}
