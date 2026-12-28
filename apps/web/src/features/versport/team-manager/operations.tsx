'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { ShadcnTextarea as Textarea } from '@/components/ui/textarea';
import {
  type CertificateItemDto,
  type DisputeItemDto,
  type EntryAthleteDto,
  tenantAddEntryAthleteApi,
  tenantDownloadCertificateApi,
  tenantGetDisputeApi,
  tenantListCertificatesApi,
  tenantListDisputesApi,
  tenantListEntryAthletesApi,
  tenantListTeamAthletesApi,
  tenantRemoveEntryAthleteApi,
  tenantSubmitTeamDisputeApi,
  tenantUpdateEntryAthleteApi,
  tenantUploadDisputeAttachmentApi,
} from '../../../lib/api-event-admin-extended';
import { TableFooter } from '../control-ui';
import type { TeamWorkspaceData } from '../contracts';
import { Button, FormField, Input, Select } from '../primitives';
import { Action, dateLabel, Notice } from '../ui';
import { TeamAthletesPanel } from './athletes-panel';
import {
  formActions,
  privateDownloadUrl,
  ReadState,
  TeamDialog,
  TeamError,
  type TeamScope,
} from './operation-ui';

const tabs = [
  { key: 'athletes', label: 'นักกีฬาและ E-ID' },
  { key: 'rosters', label: 'รายชื่อตามรุ่น' },
  { key: 'disputes', label: 'คำร้องคัดค้าน' },
  { key: 'certificates', label: 'เกียรติบัตร' },
] as const;

type Props = {
  scope: TeamScope;
  competition?: Pick<TeamWorkspaceData, 'entries' | 'divisions' | 'matches'>;
};

export function TeamOperations({ scope, competition }: Props) {
  const [tab, setTab] = useState<(typeof tabs)[number]['key']>('athletes');
  return (
    <section className="grid min-w-0 gap-4" aria-label="จัดการข้อมูลทีม">
      <div
        role="group"
        aria-label="งานผู้จัดการทีม"
        className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap"
      >
        {tabs.map(({ key, label }) => (
          <Button
            key={key}
            primary={tab === key}
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
          >
            {label}
          </Button>
        ))}
      </div>
      {tab === 'athletes' && <TeamAthletesPanel scope={scope} />}
      {tab === 'rosters' && <EntryRosters scope={scope} competition={competition} />}
      {tab === 'disputes' && <TeamDisputes scope={scope} competition={competition} />}
      {tab === 'certificates' && <TeamCertificates scope={scope} />}
    </section>
  );
}

const rosterLabels = { active: 'ลงแข่งขัน', withdrawn: 'ถอนตัว', disqualified: 'ถูกตัดสิทธิ์' } as const;

function EntryRosters({ scope, competition }: Props) {
  const [chosen, setChosen] = useState('');
  const [target, setTarget] = useState<{ athlete: EntryAthleteDto; remove: boolean }>();
  const [candidate, setCandidate] = useState('');
  const entries = competition?.entries ?? [];
  const entryId = entries.find((entry) => entry.id === chosen)?.id ?? entries[0]?.id ?? '';
  const canWrite = !scope.readOnly && !scope.registrationClosed;
  const query = useQuery({
    queryKey: [...scope.key, 'roster', entryId],
    queryFn: ({ signal }) =>
      scope.request((token) => tenantListEntryAthletesApi(token, scope.slug, entryId, signal)),
    enabled: Boolean(entryId),
  });
  const candidates = useQuery({
    queryKey: [...scope.key, 'athletes', 'roster-options'],
    queryFn: async ({ signal }) => {
      const list = [];
      for (let page = 1; ; page++) {
        const { items, pagination } = await scope.request((token) =>
          tenantListTeamAthletesApi(token, scope.slug, scope.teamId, { page, limit: 100 }, signal),
        );
        list.push(
          ...items.filter(
            ({ eventId, teamId, anonymizedAt }) =>
              eventId === scope.eventId && teamId === scope.teamId && !anonymizedAt,
          ),
        );
        if (page >= pagination.totalPages) return list;
      }
    },
    enabled: Boolean(entryId) && canWrite,
  });
  type Command =
    | { type: 'add'; id: string }
    | { type: 'remove'; id: string }
    | { type: 'update'; id: string; body: Pick<EntryAthleteDto, 'status' | 'roleInEntry'> };
  const mutation = useMutation({
    retry: false,
    mutationFn: async (command: Command) => {
      if (command.type === 'add')
        await scope.request((token) =>
          tenantAddEntryAthleteApi(token, scope.slug, entryId, command.id),
        );
      else if (command.type === 'remove')
        await scope.request((token) =>
          tenantRemoveEntryAthleteApi(token, scope.slug, entryId, command.id),
        );
      else
        await scope.request((token) =>
          tenantUpdateEntryAthleteApi(token, scope.slug, entryId, command.id, command.body),
        );
    },
    onSuccess: () => {
      setTarget(undefined);
      setCandidate('');
      void query.refetch();
    },
  });
  if (!entryId)
    return (
      <Notice>
        {competition ? 'ทีมนี้ยังไม่มีรายการสมัครที่เปิดเผย' : 'รายการสมัครจะแสดงเมื่อเปิดเผยข้อมูลการแข่งขัน'}
      </Notice>
    );
  const roster =
    query.data?.teamId === scope.teamId && query.data.entryId === entryId ? query.data : undefined;
  const options =
    candidates.data?.filter(({ id }) => !roster?.athletes.some((row) => row.athleteId === id)) ??
    [];
  const canAdd =
    canWrite &&
    (roster?.maxAthletesPerTeam == null || roster.activeCount < roster.maxAthletesPerTeam);
  return (
    <div className="grid min-w-0 gap-4">
      <FormField label="รายการสมัคร">
        <Select
          value={entryId}
          disabled={mutation.isPending}
          onChange={(event) => {
            setChosen(event.target.value);
            setCandidate('');
            mutation.reset();
          }}
        >
          {entries.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {competition?.divisions.find(({ id }) => id === entry.divisionId)?.name ?? 'การแข่งขัน'}{' '}
              · {entry.id.slice(-6)}
            </option>
          ))}
        </Select>
      </FormField>
      <ReadState query={query}>
        {roster ? (
          <Card className="grid min-w-0 gap-3 p-4">
            <h2 className="font-semibold">บัญชีรายชื่อผู้ลงแข่งขัน</h2>
            <p className="text-sm">
              ลงแข่งขัน {roster.activeCount} คน
              {roster.minAthletesPerTeam != null && ` · ขั้นต่ำ ${roster.minAthletesPerTeam}`}
              {roster.maxAthletesPerTeam != null && ` · สูงสุด ${roster.maxAthletesPerTeam}`}
            </p>
            {scope.registrationClosed && !scope.readOnly && <Notice>ช่วงลงทะเบียนปิดอยู่</Notice>}
            {roster.athletes.length ? (
              <ul className="divide-y">
                {roster.athletes
                  .filter(({ athlete }) => athlete.teamId === scope.teamId)
                  .map((row) => (
                    <li
                      key={row.id}
                      className="grid gap-2 py-3 [overflow-wrap:anywhere] sm:flex sm:items-center sm:justify-between"
                    >
                      <div>
                        <strong>{row.athlete.fullName}</strong>
                        <p className="text-sm text-muted-foreground">
                          {rosterLabels[row.status]}
                          {row.roleInEntry && ` · ${row.roleInEntry}`}
                        </p>
                      </div>
                      {canWrite && (
                        <div className={formActions}>
                          <Button
                            disabled={mutation.isPending}
                            onClick={() => {
                              mutation.reset();
                              setTarget({ athlete: row, remove: false });
                            }}
                          >
                            แก้ไขบทบาท / สถานะ
                          </Button>
                          <Button
                            disabled={mutation.isPending}
                            onClick={() => {
                              mutation.reset();
                              setTarget({ athlete: row, remove: true });
                            }}
                          >
                            นำออก
                          </Button>
                        </div>
                      )}
                    </li>
                  ))}
              </ul>
            ) : (
              <Notice>ยังไม่มีนักกีฬาในรายการนี้</Notice>
            )}
            {canAdd && (
              <ReadState query={candidates}>
                {options.length > 0 && (
                  <form
                    className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
                    onSubmit={(event) => {
                      event.preventDefault();
                      if (options.some(({ id }) => id === candidate))
                        mutation.mutate({ type: 'add', id: candidate });
                    }}
                  >
                    <FormField label="เพิ่มนักกีฬาในรายการ">
                      <Select
                        value={candidate}
                        onChange={(event) => setCandidate(event.target.value)}
                        required
                      >
                        <option value="">เลือกนักกีฬาของทีม</option>
                        {options.map(({ id, fullName }) => (
                          <option value={id} key={id}>
                            {fullName}
                          </option>
                        ))}
                      </Select>
                    </FormField>
                    <Button primary type="submit" disabled={!candidate || mutation.isPending}>
                      เพิ่มในรายการ
                    </Button>
                  </form>
                )}
              </ReadState>
            )}
            {mutation.error && !target && <TeamError error={mutation.error} />}
          </Card>
        ) : (
          <Notice kind="error">ข้อมูลบัญชีรายชื่อไม่ตรงกับทีมที่เลือก</Notice>
        )}
      </ReadState>
      {target && (
        <TeamDialog
          title={target.remove ? 'ยืนยันนำออกจากรายการ' : 'แก้ไขนักกีฬาในรายการ'}
          close={() => setTarget(undefined)}
          pending={mutation.isPending}
        >
          <form
            className="grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              const id = target.athlete.athleteId;
              const data = new FormData(event.currentTarget);
              if (target.remove) mutation.mutate({ type: 'remove', id });
              else
                mutation.mutate({
                  type: 'update',
                  id,
                  body: {
                    roleInEntry: String(data.get('role')).trim() || null,
                    status: data.get('status') as EntryAthleteDto['status'],
                  },
                });
            }}
          >
            <strong>{target.athlete.athlete.fullName}</strong>
            {!target.remove && (
              <>
                <FormField label="บทบาทในรายการ">
                  <Input
                    name="role"
                    maxLength={64}
                    defaultValue={target.athlete.roleInEntry ?? ''}
                  />
                </FormField>
                <FormField label="สถานะ">
                  <Select name="status" defaultValue={target.athlete.status}>
                    {Object.entries(rosterLabels).map(([id, label]) => (
                      <option value={id} key={id}>
                        {label}
                      </option>
                    ))}
                  </Select>
                </FormField>
              </>
            )}
            {mutation.error && <TeamError error={mutation.error} />}
            <div className={formActions}>
              <Button primary type="submit" disabled={mutation.isPending}>
                {target.remove ? 'ยืนยันนำออก' : 'บันทึก'}
              </Button>
              <Button onClick={() => setTarget(undefined)} disabled={mutation.isPending}>
                ยกเลิก
              </Button>
            </div>
          </form>
        </TeamDialog>
      )}
    </div>
  );
}

const disputeLabels = {
  open: 'รับคำร้องแล้ว',
  under_review: 'กำลังพิจารณา',
  upheld: 'รับคำร้อง',
  dismissed: 'ยกคำร้อง',
} as const;

function TeamDisputes({ scope, competition }: Props) {
  const [page, setPage] = useState(1);
  const [newOpen, setNewOpen] = useState(false);
  const [created, setCreated] = useState<DisputeItemDto>();
  const [selected, setSelected] = useState('');
  const query = useQuery({
    queryKey: [...scope.key, 'disputes', page],
    queryFn: ({ signal }) =>
      scope.request((token) =>
        tenantListDisputesApi(token, scope.slug, { teamId: scope.teamId, page, limit: 15 }, signal),
      ),
  });
  const submit = useMutation({
    retry: false,
    mutationFn: ({ matchId, reason }: { matchId: string; reason: string }) =>
      scope.request((token) =>
        tenantSubmitTeamDisputeApi(token, scope.slug, matchId, { teamId: scope.teamId, reason }),
      ),
    onSuccess: (result) => {
      setNewOpen(false);
      if (result.teamId === scope.teamId && result.eventId === scope.eventId) {
        setCreated(result);
        setSelected(result.id);
      }
      void query.refetch();
    },
  });
  const matches =
    competition?.matches.filter(({ resultStatus }) => resultStatus === 'verified') ?? [];
  const data = query.data;
  const scopedItems =
    data?.items.filter(
      ({ teamId, eventId }) => teamId === scope.teamId && eventId === scope.eventId,
    ) ?? [];
  const items =
    created && !scopedItems.some(({ id }) => id === created.id)
      ? [created, ...scopedItems]
      : scopedItems;
  return (
    <div className="grid min-w-0 gap-3">
      {!scope.readOnly && (
        <div className="grid justify-items-start gap-2">
          <Button
            primary
            disabled={!matches.length}
            onClick={() => {
              submit.reset();
              setNewOpen(true);
            }}
          >
            ยื่นคำร้องคัดค้านผล
          </Button>
          {!matches.length && (
            <p className="text-sm text-muted-foreground">
              ยื่นได้เมื่อผลแมตช์ของทีมผ่านการรับรองและยังอยู่ในเวลาที่กำหนด
            </p>
          )}
        </div>
      )}
      <ReadState query={query}>
        {items.length ? (
          <ul aria-label="คำร้องของทีม" className="grid gap-2">
            {items.map((item) => (
              <li key={item.id}>
                <Card className="grid gap-2 p-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <p className="font-semibold">{disputeLabels[item.status]}</p>
                    <p className="text-sm">{item.reason}</p>
                  </div>
                  <Button onClick={() => setSelected(item.id)}>ดูคำร้อง</Button>
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <Notice>ยังไม่มีคำร้องที่แสดงสำหรับทีมนี้</Notice>
        )}
        {data && scopedItems.length === data.items.length && data.pagination.totalPages > 1 && (
          <TableFooter
            page={page}
            totalPages={data.pagination.totalPages}
            totalItems={data.pagination.total}
            onPrev={() => setPage(page - 1)}
            onNext={() => setPage(page + 1)}
          />
        )}
      </ReadState>
      {newOpen && (
        <TeamDialog
          title="ยื่นคำร้องคัดค้านผล"
          close={() => setNewOpen(false)}
          pending={submit.isPending}
        >
          <form
            className="grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const matchId = String(data.get('match'));
              const reason = String(data.get('reason')).trim();
              if (reason.length >= 10 && matches.some(({ id }) => id === matchId))
                submit.mutate({ matchId, reason });
            }}
          >
            <p className="text-sm text-muted-foreground">
              ยื่นคำร้องภายใน 30 นาทีหลังรับรองผล การส่งคำร้องจะเข้าสู่การพิจารณาของผู้ดูแลงาน
            </p>
            <FormField label="แมตช์ที่ต้องการคัดค้าน">
              <Select name="match" required defaultValue="">
                <option value="">เลือกแมตช์</option>
                {matches.map((match) => (
                  <option key={match.id} value={match.id}>
                    {competition?.divisions.find(({ id }) => id === match.divisionId)?.name} · แมตช์{' '}
                    {match.matchNumber ?? match.round} · {dateLabel(match.startsAt)}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="เหตุผลที่คัดค้าน">
              <Textarea name="reason" required minLength={10} maxLength={2000} rows={4} />
            </FormField>
            {submit.error && <TeamError error={submit.error} />}
            <div className={formActions}>
              <Button primary type="submit" disabled={submit.isPending}>
                ยืนยันยื่นคำร้อง
              </Button>
              <Button disabled={submit.isPending} onClick={() => setNewOpen(false)}>
                ยกเลิก
              </Button>
            </div>
          </form>
        </TeamDialog>
      )}
      {selected && (
        <DisputeDetail key={selected} scope={scope} id={selected} close={() => setSelected('')} />
      )}
    </div>
  );
}

function DisputeDetail({ scope, id, close }: { scope: TeamScope; id: string; close(): void }) {
  const query = useQuery({
    queryKey: [...scope.key, 'dispute', id],
    queryFn: ({ signal }) =>
      scope.request((token) => tenantGetDisputeApi(token, scope.slug, id, signal)),
  });
  const upload = useMutation({
    retry: false,
    mutationFn: (file: File) =>
      scope.request((token) => tenantUploadDisputeAttachmentApi(token, scope.slug, id, file)),
    onSuccess: () => {
      void query.refetch();
    },
  });
  const item =
    query.data?.teamId === scope.teamId && query.data.eventId === scope.eventId
      ? query.data
      : undefined;
  return (
    <TeamDialog title="รายละเอียดคำร้อง" close={close} pending={upload.isPending}>
      <ReadState query={query}>
        {item ? (
          <div className="grid gap-3">
            <p>{disputeLabels[item.status]}</p>
            <p>{item.reason}</p>
            {item.decisionNote && <Notice>{item.decisionNote}</Notice>}
            {item.attachments.map((attachment, index) => {
              const href =
                attachment.downloadSignedUrl && privateDownloadUrl(attachment.downloadSignedUrl);
              return href ? (
                <Action key={attachment.id} href={href}>
                  เปิดหลักฐาน {index + 1}
                </Action>
              ) : null;
            })}
            {!scope.readOnly && ['open', 'under_review'].includes(item.status) && (
              <form
                className="grid gap-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  const file = new FormData(event.currentTarget).get('file');
                  if (file instanceof File && file.size) upload.mutate(file);
                }}
              >
                <FormField label="หลักฐานเพิ่มเติม">
                  <Input
                    type="file"
                    name="file"
                    required
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                  />
                </FormField>
                <Button type="submit" disabled={upload.isPending}>
                  แนบไฟล์
                </Button>
              </form>
            )}
            {upload.error && <TeamError error={upload.error} />}
          </div>
        ) : (
          <Notice kind="error">คำร้องไม่อยู่ในทีมที่เลือก</Notice>
        )}
      </ReadState>
    </TeamDialog>
  );
}

function TeamCertificates({ scope }: Pick<Props, 'scope'>) {
  const [page, setPage] = useState(1);
  const [certificate, setCertificate] = useState<CertificateItemDto>();
  const query = useQuery({
    queryKey: [...scope.key, 'certificates', page],
    queryFn: ({ signal }) =>
      scope.request((token) =>
        tenantListCertificatesApi(
          token,
          scope.slug,
          { teamId: scope.teamId, page, limit: 15 },
          signal,
        ),
      ),
  });
  const download = useMutation({
    gcTime: 0,
    mutationFn: (id: string) =>
      scope.request((token) => tenantDownloadCertificateApi(token, scope.slug, id)),
  });
  const data = query.data;
  const items =
    data?.items.filter(
      ({ teamId, eventId }) => teamId === scope.teamId && eventId === scope.eventId,
    ) ?? [];
  const link = download.data && privateDownloadUrl(download.data.downloadUrl);
  return (
    <div className="grid gap-3">
      <Button
        className="justify-self-start"
        disabled={query.isFetching}
        onClick={() => void query.refetch()}
      >
        อัปเดตสถานะเกียรติบัตร
      </Button>
      <ReadState query={query}>
        {items.length ? (
          <ul aria-label="เกียรติบัตรของทีม" className="grid gap-2">
            {items.map((item) => (
              <li key={item.id}>
                <Card className="grid gap-2 p-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <strong>{item.athleteName ?? item.teamName ?? 'เกียรติบัตรทีม'}</strong>
                    <p className="text-sm text-muted-foreground">
                      {item.status === 'revoked'
                        ? 'เพิกถอนแล้ว'
                        : item.pdfReady
                          ? 'พร้อมดาวน์โหลด'
                          : 'กำลังสร้าง PDF'}
                    </p>
                  </div>
                  {item.status === 'active' && item.pdfReady && (
                    <Button
                      onClick={() => {
                        download.reset();
                        setCertificate(item);
                        download.mutate(item.id);
                      }}
                    >
                      ดาวน์โหลดเกียรติบัตร
                    </Button>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        ) : (
          <Notice>ยังไม่มีเกียรติบัตรที่แสดงสำหรับทีมนี้</Notice>
        )}
        {data && items.length === data.items.length && data.pagination.totalPages > 1 && (
          <TableFooter
            page={page}
            totalPages={data.pagination.totalPages}
            totalItems={data.pagination.total}
            onPrev={() => setPage(page - 1)}
            onNext={() => setPage(page + 1)}
          />
        )}
      </ReadState>
      {certificate && (
        <TeamDialog
          title="ดาวน์โหลดเกียรติบัตร"
          pending={download.isPending}
          close={() => {
            download.reset();
            setCertificate(undefined);
          }}
        >
          {download.isPending && <Notice>กำลังขอลิงก์ PDF…</Notice>}
          {download.error && <TeamError error={download.error} />}
          {link && download.data?.certificateId === certificate.id && (
            <Link
              className="inline-flex min-h-11 items-center underline"
              href={link}
              target="_blank"
              rel="noreferrer"
            >
              เปิดไฟล์ PDF
            </Link>
          )}
        </TeamDialog>
      )}
    </div>
  );
}
