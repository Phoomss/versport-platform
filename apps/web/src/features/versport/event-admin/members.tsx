'use client';

import { Input } from '../primitives';

import { ExternalLink, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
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

export function MembersManagement(props: Props) {
  return <MembersWorkspace key={props.data.event.slug} {...props} />;
}

function MembersWorkspace({ data, adapter, refresh, readOnly }: Props) {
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
  const hasFilters = Boolean(query || role || status);

  function open(next: Panel) {
    setFeedback(undefined);
    setPanel(next);
  }

  return (
    <section className="grid content-start gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          ['สมาชิกทั้งหมด', data.members.length],
          ['สมาชิกเปิดใช้งาน', data.members.filter((item) => item.active).length],
          [
            'ผู้บันทึกคะแนนที่ยังไม่มีกีฬา',
            data.members.filter(
              (item) => item.active && item.role === 'scorekeeper' && !item.sportIds.length,
            ).length,
          ],
        ].map(([label, count]) => (
          <div key={label} className="rounded-xl border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-1 text-2xl font-semibold text-foreground">{count}</p>
          </div>
        ))}
      </div>
      <div className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
        <p className="font-medium text-foreground">เพิ่มสมาชิก → กำหนดบทบาท → ตรวจสอบขอบเขตสิทธิ์</p>
        <p className="mt-1">
          มีบัญชีแล้วเลือกเชื่อมบัญชีเดิม หากยังไม่มีบัญชีเลือกเชิญสมาชิกใหม่ ผู้บันทึกคะแนนต้องได้รับมอบหมายกีฬา
          ส่วนผู้จัดการทีมดูแลเฉพาะทีมที่เลือก
        </p>
        <p className="mt-1">สิทธิ์ผู้ดูแลงานและบัญชีที่ได้รับการป้องกันไม่สามารถแก้ไขจากหน้านี้</p>
      </div>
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
          {hasFilters && (
            <Button
              onClick={() => {
                setQuery('');
                setRole('');
                setStatus('');
                setPage(1);
              }}
            >
              ล้างตัวกรอง
            </Button>
          )}
        </TableToolbar>

        {visible.length ? (
          <div className="divide-y divide-border">
            {visible.map((member) => (
              <div
                className="flex flex-wrap items-center justify-between gap-3 rounded-none border-0 bg-transparent px-5 py-4 transition-colors hover:bg-muted/20"
                key={member.id}
              >
                <div className="grid min-w-0 gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="break-words text-sm font-semibold text-foreground">
                      {member.name}
                    </strong>
                    <StatusDotBadge status={member.active ? 'live' : 'neutral'}>
                      {memberState(member)}
                    </StatusDotBadge>
                    <StatusDotBadge status="finished">{memberRoles[member.role]}</StatusDotBadge>
                  </div>
                  <small className="break-all text-xs text-muted-foreground">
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
                  {member.role === 'scorekeeper' && (
                    <p className="max-w-xl break-words text-xs text-muted-foreground">
                      {member.sportIds.length
                        ? member.sportIds
                            .map(
                              (id) =>
                                data.sports.find((sport) => sport.id === id)?.name ??
                                'กีฬาที่นำออกแล้ว',
                            )
                            .join(' · ')
                        : 'ยังไม่ได้มอบหมายกีฬา — เลือกมอบหมายกีฬาเพื่อเริ่มบันทึกคะแนน'}
                    </p>
                  )}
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
              title={hasFilters ? 'ไม่พบสมาชิกที่ตรงกับตัวกรอง' : 'ไม่พบสมาชิกในงานนี้'}
              description={
                hasFilters
                  ? 'ลองเปลี่ยนคำค้นหา หรือล้างตัวกรองเพื่อดูสมาชิกทั้งหมด'
                  : readOnly
                    ? 'งานนี้ยังไม่มีรายการสมาชิกให้แสดง'
                    : 'กดปุ่ม เชื่อมบัญชีเดิม หรือ เชิญสมาชิกใหม่ เพื่อเพิ่มผู้บันทึกคะแนนหรือผู้จัดการทีม'
              }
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
  const [clearConfirmation, setClearConfirmation] = useState<FormData>();
  const operation = useRef(false);
  const lookup = useMutation({
    mutationFn: (value: string) =>
      adapter.lookupMember(slug, lookupBy === 'email' ? { email: value } : { username: value }),
    retry: false,
    onSuccess: setFound,
  });
  const mutation = useMutation({
    mutationFn: async ({ form, revoke }: { form?: FormData; revoke?: string }) => {
      const teamId = role === 'team_manager' ? String(form?.get('teamId') ?? '') || null : null;
      if (panel.kind === 'link') {
        if (!found?.canLink) throw new Error('กรุณาค้นหาบัญชีที่สามารถเชื่อมได้อีกครั้ง');
        return adapter.createMember(slug, { userId: found.id, role, teamId });
      }
      if (panel.kind === 'invite')
        return adapter.createMember(slug, {
          role,
          teamId,
          createUser: {
            username: String(form?.get('username') ?? '').trim(),
            email: String(form?.get('email') ?? '').trim(),
            fullName: String(form?.get('fullName') ?? '').trim(),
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
              ? 'เชิญสมาชิกแล้ว และนำอีเมลเปิดใช้งานเข้าคิวส่งแล้ว'
              : 'บันทึกสมาชิกเรียบร้อยแล้ว'
          : invitation === 'failed'
            ? 'บันทึกสมาชิกแล้ว แต่จำลองการส่งคำเชิญไม่สำเร็จ'
            : invitation === 'simulated'
              ? 'บันทึกคำเชิญจำลองแล้ว'
              : 'บันทึกสมาชิกในโหมดจำลองแล้ว',
        invitation === 'failed',
      );
    },
    onSettled() {
      operation.current = false;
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
  function save(input: { form?: FormData; revoke?: string }) {
    if (pending || operation.current) return;
    operation.current = true;
    mutation.mutate(input);
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || operation.current) return;
    const form = new FormData(event.currentTarget);
    if (
      panel.kind === 'sports' &&
      assignmentMode === 'replace' &&
      !form.getAll('sports').length &&
      panel.member.sportIds.length
    ) {
      setClearConfirmation(form);
      return;
    }
    save({ form });
  }

  return (
    <Modal
      title={title}
      closeDisabled={pending}
      onClose={() => {
        if (!pending) close();
      }}
    >
      {member && (
        <p className="break-all">
          {member.name} · {member.email}
        </p>
      )}
      {panel.kind === 'link' && (
        <form
          className="grid content-start gap-3"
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
              maxLength={lookupBy === 'email' ? 255 : 64}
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
              {!found.canLink && (
                <div>
                  {!found.isActive
                    ? 'ให้ผู้ใช้เปิดใช้งานบัญชีก่อนเชื่อมเข้ากับงาน'
                    : found.existingMembershipsInEvent.some((item) => item.isActive)
                      ? 'บัญชีนี้เป็นสมาชิกของงานแล้ว ตรวจสอบหรือแก้ไขสิทธิ์จากรายการสมาชิก'
                      : 'บัญชีนี้ได้รับการป้องกัน'}
                </div>
              )}
            </Notice>
          )}
          {lookup.error && <ErrorNotice error={lookup.error} />}
        </form>
      )}
      {(panel.kind !== 'link' || found?.canLink) && (
        <form className="grid content-start gap-3" onSubmit={submit}>
          {panel.kind === 'invite' && (
            <>
              <Field label="ชื่อผู้ใช้ใหม่">
                <Input
                  name="username"
                  required
                  minLength={3}
                  maxLength={64}
                  pattern="[a-zA-Z0-9._\-]+"
                  disabled={pending}
                />
              </Field>
              <p className="text-xs text-muted-foreground">
                ใช้ตัวอักษรอังกฤษ ตัวเลข จุด ขีดกลาง หรือขีดล่าง 3–64 ตัว
              </p>
              <Field label="อีเมลใหม่">
                <Input name="email" required type="email" maxLength={255} disabled={pending} />
              </Field>
              <Field label="ชื่อสมาชิก">
                <Input name="fullName" required maxLength={255} disabled={pending} />
              </Field>
              <p className="text-sm text-muted-foreground">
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
              <p className="text-sm text-muted-foreground">
                {role === 'scorekeeper'
                  ? 'หลังบันทึกสมาชิก ให้เลือกมอบหมายกีฬาในรายการสมาชิกเพื่อกำหนดกีฬาที่บันทึกคะแนนได้'
                  : 'เลือกทีมที่สมาชิกคนนี้รับผิดชอบ การเปลี่ยนจากผู้บันทึกคะแนนจะนำรายการกีฬาที่เคยมอบหมายออก'}
              </p>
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
                  disabled={pending}
                  onChange={(event) =>
                    setAssignmentMode(event.target.value === 'replace' ? 'replace' : 'assign')
                  }
                >
                  <option value="assign">เพิ่มกีฬา</option>
                  <option value="replace">แทนที่รายการกีฬา</option>
                </select>
              </Field>
              <p className="text-sm text-muted-foreground">
                {assignmentMode === 'assign'
                  ? 'เลือกกีฬาเพิ่มเติม สิทธิ์กีฬาเดิมยังคงอยู่'
                  : 'รายการที่เลือกจะเป็นสิทธิ์กีฬาชุดใหม่ หากไม่เลือกกีฬา ระบบจะถอนสิทธิ์กีฬาทั้งหมด'}
              </p>
              {!data.sports.some(
                ({ id }) => assignmentMode === 'replace' || !panel.member.sportIds.includes(id),
              ) && <Notice>ไม่มีกีฬาเพิ่มเติมให้เลือก</Notice>}
              <fieldset key={assignmentMode} className="grid content-start gap-3" disabled={pending}>
                <legend>เลือกชนิดกีฬา</legend>
                {data.sports
                  .filter(
                    ({ id }) => assignmentMode === 'replace' || !panel.member.sportIds.includes(id),
                  )
                  .map(({ id, name }) => (
                    <label
                      key={id}
                      className="flex min-h-[44px] cursor-pointer items-center gap-2"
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
                  <div className="flex flex-wrap items-center gap-2.5" key={id}>
                    <span>{label}</span>
                    <Button
                      aria-label={`ถอนสิทธิ์กีฬา ${label}`}
                      disabled={pending}
                      onClick={() => save({ revoke: id })}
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
      {clearConfirmation && (
        <Modal
          title="ยืนยันถอนสิทธิ์กีฬาทั้งหมด"
          closeDisabled={pending}
          onClose={() => {
            if (!pending) setClearConfirmation(undefined);
          }}
        >
          <p>ผู้บันทึกคะแนนคนนี้จะไม่มีกีฬาที่ได้รับมอบหมายในงานนี้ ต้องการดำเนินการต่อหรือไม่?</p>
          <div className="flex flex-wrap gap-2">
            <Button disabled={pending} onClick={() => setClearConfirmation(undefined)}>
              กลับไปเลือกกีฬา
            </Button>
            <Button
              primary
              disabled={pending}
              onClick={() => {
                save({ form: clearConfirmation });
                setClearConfirmation(undefined);
              }}
            >
              ยืนยันถอนสิทธิ์ทั้งหมด
            </Button>
          </div>
        </Modal>
      )}
    </Modal>
  );
}
