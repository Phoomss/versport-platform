'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import {
  Award,
  Download,
  FileBadge,
  IdCard,
  Paperclip,
  Pencil,
  Plus,
  RefreshCw,
  Scale,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ShadcnButton } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShadcnInput } from '@/components/ui/input';
import { ShadcnSelect } from '@/components/ui/select';
import { ShadcnTextarea } from '@/components/ui/textarea';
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
import { EmptyPanel, StatusDotBadge, TableCard, TableFooter, TableToolbar } from '../control-ui';
import type { TeamWorkspaceData } from '../contracts';
import { dateLabel } from '../ui';
import { TeamAthletesPanel } from './athletes-panel';
import {
  formActions,
  privateDownloadUrl,
  ReadState,
  TeamAlert,
  TeamDialog,
  TeamError,
  TeamField,
  type TeamOperationTab,
  type TeamScope,
} from './operation-ui';

const tabs = [
  { key: 'athletes', label: 'นักกีฬาและ E-ID', icon: IdCard },
  { key: 'rosters', label: 'รายชื่อตามรุ่น', icon: Users },
  { key: 'disputes', label: 'คำร้องคัดค้าน', icon: Scale },
  { key: 'certificates', label: 'เกียรติบัตร', icon: FileBadge },
] as const;

type CompetitionSlice = Pick<TeamWorkspaceData, 'entries' | 'divisions' | 'sports' | 'matches'>;

type Props = {
  scope: TeamScope;
  competition?: CompetitionSlice;
  activeTab?: TeamOperationTab;
  onTabChange?: (tab: TeamOperationTab) => void;
  initialDisputeMatchId?: string;
  clearInitialDisputeMatchId?: () => void;
};

export function TeamOperations({
  scope,
  competition,
  activeTab,
  onTabChange,
  initialDisputeMatchId,
  clearInitialDisputeMatchId,
}: Props) {
  const [internalTab, setInternalTab] = useState<TeamOperationTab>('athletes');
  const tab = activeTab ?? internalTab;
  const selectTab = (next: TeamOperationTab) => {
    setInternalTab(next);
    onTabChange?.(next);
  };

  return (
    <section className="grid min-w-0 gap-4" aria-label="จัดการข้อมูลทีม">
      <div
        role="group"
        aria-label="งานผู้จัดการทีม"
        className="grid grid-cols-2 gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-xs sm:inline-flex sm:w-fit sm:flex-wrap"
      >
        {tabs.map(({ key, label, icon: Icon }) => {
          const active = tab === key;
          return (
            <ShadcnButton
              key={key}
              type="button"
              size="sm"
              variant={active ? 'default' : 'ghost'}
              aria-pressed={active}
              onClick={() => selectTab(key)}
              className={active ? undefined : 'text-muted-foreground hover:text-accent-foreground'}
            >
              <Icon size={16} aria-hidden="true" />
              <span>{label}</span>
            </ShadcnButton>
          );
        })}
      </div>

      {tab === 'athletes' && <TeamAthletesPanel scope={scope} />}
      {tab === 'rosters' && (
        <EntryRosters
          scope={scope}
          competition={competition}
          onGoToAthletes={() => selectTab('athletes')}
        />
      )}
      {tab === 'disputes' && (
        <TeamDisputes
          scope={scope}
          competition={competition}
          initialMatchId={initialDisputeMatchId}
          clearInitialMatchId={clearInitialDisputeMatchId}
        />
      )}
      {tab === 'certificates' && <TeamCertificates scope={scope} />}
    </section>
  );
}

const rosterLabels = {
  active: 'ลงแข่งขัน',
  withdrawn: 'ถอนตัว',
  disqualified: 'ถูกตัดสิทธิ์',
} as const;

const rosterTones = {
  active: 'live',
  withdrawn: 'warning',
  disqualified: 'danger',
} as const;

function EntryRosters({
  scope,
  competition,
  onGoToAthletes,
}: {
  scope: TeamScope;
  competition?: CompetitionSlice;
  onGoToAthletes: () => void;
}) {
  const [chosen, setChosen] = useState('');
  const [target, setTarget] = useState<{ athlete: EntryAthleteDto; remove: boolean }>();
  const [candidate, setCandidate] = useState('');
  const entries = competition?.entries ?? [];
  const entryId = entries.find((entry) => entry.id === chosen)?.id ?? entries[0]?.id ?? '';
  const canWrite = !scope.readOnly && !scope.registrationClosed;

  const entryLabel = (divisionId: string, id: string) => {
    const division = competition?.divisions.find((item) => item.id === divisionId);
    const sport = competition?.sports.find((item) => item.id === division?.sportId);
    const title = [sport?.name, division?.name].filter(Boolean).join(' · ') || 'การแข่งขัน';
    return `${title} · #${id.slice(-6)}`;
  };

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

  if (!entryId) {
    return (
      <EmptyPanel
        icon={Users}
        title={
          competition
            ? 'ทีมนี้ยังไม่มีรายการสมัครที่เปิดเผย'
            : 'รายการสมัครจะแสดงเมื่อเปิดเผยข้อมูลการแข่งขัน'
        }
        description="เมื่อผู้จัดงานเพิ่มทีมเข้าสู่รุ่นการแข่งขัน คุณจะสามารถจัดรายชื่อนักกีฬาลงรุ่นได้ที่นี่"
      />
    );
  }

  const roster =
    query.data?.teamId === scope.teamId && query.data.entryId === entryId ? query.data : undefined;
  const scopedAthletes =
    roster?.athletes.filter(({ athlete }) => athlete.teamId === scope.teamId) ?? [];
  const options =
    candidates.data?.filter(({ id }) => !roster?.athletes.some((row) => row.athleteId === id)) ??
    [];
  const canAdd =
    canWrite &&
    (roster?.maxAthletesPerTeam == null || roster.activeCount < roster.maxAthletesPerTeam);
  const quotaReached =
    roster?.maxAthletesPerTeam != null && roster.activeCount >= roster.maxAthletesPerTeam;

  return (
    <div className="grid min-w-0 gap-4">
      <Card>
        <CardContent className="grid gap-3 p-4 sm:p-5">
          <TeamField label="เลือกรายการสมัคร (กีฬา / รุ่น)">
            <ShadcnSelect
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
                  {entryLabel(entry.divisionId, entry.id)}
                </option>
              ))}
            </ShadcnSelect>
          </TeamField>
          {scope.registrationClosed && !scope.readOnly && (
            <TeamAlert variant="warning">
              ช่วงลงทะเบียนปิดอยู่ ไม่สามารถเพิ่มหรือแก้ไขรายชื่อได้
            </TeamAlert>
          )}
        </CardContent>
      </Card>

      <ReadState query={query}>
        {roster ? (
          <TableCard>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-4 sm:px-5">
              <div>
                <h2 className="text-base font-bold text-foreground">บัญชีรายชื่อผู้ลงแข่งขัน</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  ลงแข่งขัน {roster.activeCount} คน
                  {roster.minAthletesPerTeam != null && ` · ขั้นต่ำ ${roster.minAthletesPerTeam} คน`}
                  {roster.maxAthletesPerTeam != null && ` · สูงสุด ${roster.maxAthletesPerTeam} คน`}
                </p>
              </div>
              <StatusDotBadge
                status={
                  roster.minAthletesPerTeam != null && roster.activeCount < roster.minAthletesPerTeam
                    ? 'warning'
                    : 'live'
                }
              >
                {roster.maxAthletesPerTeam != null
                  ? `${roster.activeCount} / ${roster.maxAthletesPerTeam} คน`
                  : `${roster.activeCount} คน`}
              </StatusDotBadge>
            </div>

            {canAdd && (
              <div className="border-b border-border bg-muted/25 px-4 py-3.5 sm:px-5">
                <ReadState query={candidates}>
                  {options.length > 0 ? (
                    <form
                      className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"
                      onSubmit={(event) => {
                        event.preventDefault();
                        if (options.some(({ id }) => id === candidate))
                          mutation.mutate({ type: 'add', id: candidate });
                      }}
                    >
                      <TeamField label="เพิ่มนักกีฬาในรายการนี้">
                        <ShadcnSelect
                          value={candidate}
                          onChange={(event) => setCandidate(event.target.value)}
                          required
                        >
                          <option value="">เลือกนักกีฬาของทีม...</option>
                          {options.map(({ id, fullName, studentCode }) => (
                            <option value={id} key={id}>
                              {fullName} ({studentCode})
                            </option>
                          ))}
                        </ShadcnSelect>
                      </TeamField>
                      <ShadcnButton
                        type="submit"
                        variant="default"
                        disabled={!candidate || mutation.isPending}
                      >
                        <Plus size={16} aria-hidden="true" />
                        เพิ่มในรายการ
                      </ShadcnButton>
                    </form>
                  ) : candidates.data?.length === 0 ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                      <span className="text-muted-foreground">
                        ยังไม่มีรายชื่อนักกีฬาในทีม กรุณาลงทะเบียนนักกีฬาก่อน
                      </span>
                      <ShadcnButton type="button" variant="default" onClick={onGoToAthletes}>
                        <UserPlus size={15} aria-hidden="true" />
                        ไปลงทะเบียนนักกีฬา
                      </ShadcnButton>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      นักกีฬาทั้งหมดของทีมถูกเพิ่มลงในรายการนี้แล้ว
                    </p>
                  )}
                </ReadState>
              </div>
            )}

            {quotaReached && canWrite && (
              <div className="border-b border-border px-4 py-3 sm:px-5">
                <TeamAlert>
                  จำนวนนักกีฬาครบโควตาสูงสุดของรุ่นนี้แล้ว ({roster.maxAthletesPerTeam} คน)
                </TeamAlert>
              </div>
            )}

            {scopedAthletes.length ? (
              <ul className="divide-y divide-border">
                {scopedAthletes.map((row) => (
                  <li
                    key={row.id}
                    className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-sm font-semibold text-foreground">
                          {row.athlete.fullName}
                        </strong>
                        <StatusDotBadge status={rosterTones[row.status]}>
                          {rosterLabels[row.status]}
                        </StatusDotBadge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {row.athlete.studentCode}
                        {row.roleInEntry && ` · บทบาท: ${row.roleInEntry}`}
                      </p>
                    </div>
                    {canWrite && (
                      <div className="flex flex-wrap items-center gap-2">
                        <ShadcnButton
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={mutation.isPending}
                          onClick={() => {
                            mutation.reset();
                            setTarget({ athlete: row, remove: false });
                          }}
                          className="px-3 text-xs"
                        >
                          <Pencil size={14} aria-hidden="true" />
                          แก้ไขบทบาท / สถานะ
                        </ShadcnButton>
                        <ShadcnButton
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={mutation.isPending}
                          onClick={() => {
                            mutation.reset();
                            setTarget({ athlete: row, remove: true });
                          }}
                          className="px-3 text-xs"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          นำออก
                        </ShadcnButton>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-4 sm:p-6">
                <EmptyPanel
                  icon={Users}
                  title="ยังไม่มีนักกีฬาในรายการนี้"
                  description={
                    canAdd
                      ? 'เลือกนักกีฬาจากช่องด้านบนเพื่อเพิ่มเข้าสู่บัญชีรายชื่อผู้ลงแข่งขัน'
                      : 'ยังไม่มีข้อมูลผู้ลงแข่งขันในรายการนี้'
                  }
                />
              </div>
            )}

            {mutation.error && !target && (
              <div className="p-4">
                <TeamError error={mutation.error} />
              </div>
            )}
          </TableCard>
        ) : (
          <TeamAlert variant="error">ข้อมูลบัญชีรายชื่อไม่ตรงกับทีมที่เลือก</TeamAlert>
        )}
      </ReadState>

      {target && (
        <TeamDialog
          title={target.remove ? 'ยืนยันนำออกจากรายการ' : 'แก้ไขนักกีฬาในรายการ'}
          close={() => setTarget(undefined)}
          pending={mutation.isPending}
        >
          <form
            className="grid gap-3.5"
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
            <p className="rounded-xl border border-border bg-background/60 px-3.5 py-2.5 text-sm font-semibold text-foreground">
              {target.athlete.athlete.fullName}
            </p>
            {target.remove ? (
              <p className="text-sm text-muted-foreground">
                ต้องการนำนักกีฬารายนี้ออกจากบัญชีรายชื่อของรุ่นนี้หรือไม่? (ข้อมูลนักกีฬาในทีมยังคงอยู่)
              </p>
            ) : (
              <>
                <TeamField label="บทบาทในรายการ (ไม่บังคับ)">
                  <ShadcnInput
                    name="role"
                    placeholder="เช่น กัปตันทีม, ตัวจริง, ตัวสำรอง"
                    maxLength={64}
                    defaultValue={target.athlete.roleInEntry ?? ''}
                  />
                </TeamField>
                <TeamField label="สถานะ">
                  <ShadcnSelect name="status" defaultValue={target.athlete.status}>
                    {Object.entries(rosterLabels).map(([id, label]) => (
                      <option value={id} key={id}>
                        {label}
                      </option>
                    ))}
                  </ShadcnSelect>
                </TeamField>
              </>
            )}
            {mutation.error && <TeamError error={mutation.error} />}
            <div className={formActions}>
              <ShadcnButton type="submit" variant="default" disabled={mutation.isPending}>
                {target.remove ? 'ยืนยันนำออก' : 'บันทึก'}
              </ShadcnButton>
              <ShadcnButton
                type="button"
                variant="outline"
                onClick={() => setTarget(undefined)}
                disabled={mutation.isPending}
              >
                ยกเลิก
              </ShadcnButton>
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

const disputeTones = {
  open: 'warning',
  under_review: 'submitted',
  upheld: 'live',
  dismissed: 'neutral',
} as const;

function TeamDisputes({
  scope,
  competition,
  initialMatchId,
  clearInitialMatchId,
}: {
  scope: TeamScope;
  competition?: CompetitionSlice;
  initialMatchId?: string;
  clearInitialMatchId?: () => void;
}) {
  const [page, setPage] = useState(1);
  const [newOpen, setNewOpen] = useState(false);
  const [prefillMatchId, setPrefillMatchId] = useState('');
  const [created, setCreated] = useState<DisputeItemDto>();
  const [selected, setSelected] = useState('');

  const matches =
    competition?.matches.filter(({ resultStatus }) => resultStatus === 'verified') ?? [];

  useEffect(() => {
    if (!initialMatchId || scope.readOnly) return;
    if (matches.some(({ id }) => id === initialMatchId)) {
      setPrefillMatchId(initialMatchId);
      setNewOpen(true);
    }
    clearInitialMatchId?.();
  }, [initialMatchId, scope.readOnly, matches, clearInitialMatchId]);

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
      setPrefillMatchId('');
      if (result.teamId === scope.teamId && result.eventId === scope.eventId) {
        setCreated(result);
        setSelected(result.id);
      }
      void query.refetch();
    },
  });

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
    <div className="grid min-w-0 gap-4">
      <TableCard>
        <TableToolbar countText={data ? `ทั้งหมด ${data.pagination.total} คำร้อง` : undefined}>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-xs text-muted-foreground">
              ยื่นคำร้องได้ภายใน 30 นาทีหลังผลแมตช์ของทีมผ่านการตรวจรับรอง
            </p>
          </div>
          {!scope.readOnly && (
            <ShadcnButton
              type="button"
              variant="default"
              disabled={!matches.length}
              onClick={() => {
                submit.reset();
                setPrefillMatchId('');
                setNewOpen(true);
              }}
            >
              <Scale size={15} aria-hidden="true" />
              ยื่นคำร้องคัดค้านผล
            </ShadcnButton>
          )}
        </TableToolbar>

        <ReadState query={query}>
          {items.length ? (
            <>
              <ul aria-label="คำร้องของทีม" className="divide-y divide-border">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusDotBadge status={disputeTones[item.status]}>
                          {disputeLabels[item.status]}
                        </StatusDotBadge>
                        {item.createdAt && (
                          <span className="text-xs text-muted-foreground">
                            {dateLabel(item.createdAt)}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm text-foreground">{item.reason}</p>
                    </div>
                    <ShadcnButton
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelected(item.id)}
                      className="shrink-0 px-3.5 text-xs"
                    >
                      ดูคำร้อง
                    </ShadcnButton>
                  </li>
                ))}
              </ul>
              {data && scopedItems.length === data.items.length && data.pagination.totalPages > 1 && (
                <TableFooter
                  page={page}
                  totalPages={data.pagination.totalPages}
                  totalItems={data.pagination.total}
                  onPrev={() => setPage(page - 1)}
                  onNext={() => setPage(page + 1)}
                />
              )}
            </>
          ) : (
            <div className="p-4 sm:p-6">
              <EmptyPanel
                icon={Scale}
                title="ยังไม่มีคำร้องที่แสดงสำหรับทีมนี้"
                description={
                  !matches.length
                    ? 'สามารถยื่นคำร้องได้เมื่อผลแมตช์ของทีมผ่านการรับรองและยังอยู่ในเวลาที่กำหนด'
                    : 'หากพบข้อคลาดเคลื่อนในผลการแข่งขัน สามารถกดยื่นคำร้องคัดค้านผลด้านบนได้'
                }
              />
            </div>
          )}
        </ReadState>
      </TableCard>

      {newOpen && (
        <TeamDialog
          title="ยื่นคำร้องคัดค้านผล"
          close={() => setNewOpen(false)}
          pending={submit.isPending}
        >
          <form
            className="grid gap-3.5"
            onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              const matchId = String(data.get('match'));
              const reason = String(data.get('reason')).trim();
              if (reason.length >= 10 && matches.some(({ id }) => id === matchId))
                submit.mutate({ matchId, reason });
            }}
          >
            <TeamAlert variant="warning">
              ยื่นคำร้องภายใน 30 นาทีหลังรับรองผล การส่งคำร้องจะเข้าสู่การพิจารณาของผู้ดูแลงาน
            </TeamAlert>
            <TeamField label="แมตช์ที่ต้องการคัดค้าน">
              <ShadcnSelect name="match" required defaultValue={prefillMatchId}>
                <option value="">เลือกแมตช์...</option>
                {matches.map((match) => (
                  <option key={match.id} value={match.id}>
                    {competition?.divisions.find(({ id }) => id === match.divisionId)?.name} · แมตช์{' '}
                    {match.matchNumber ?? match.round} · {dateLabel(match.startsAt)}
                  </option>
                ))}
              </ShadcnSelect>
            </TeamField>
            <TeamField label="เหตุผลที่คัดค้าน (อย่างน้อย 10 ตัวอักษร)">
              <ShadcnTextarea
                name="reason"
                placeholder="อธิบายรายละเอียดเหตุผลและข้อเท็จจริงที่ต้องการให้ตรวจสอบ..."
                required
                minLength={10}
                maxLength={2000}
                rows={4}
              />
            </TeamField>
            {submit.error && <TeamError error={submit.error} />}
            <div className={formActions}>
              <ShadcnButton type="submit" variant="default" disabled={submit.isPending}>
                {submit.isPending ? 'กำลังส่งคำร้อง...' : 'ยืนยันยื่นคำร้อง'}
              </ShadcnButton>
              <ShadcnButton
                type="button"
                variant="outline"
                disabled={submit.isPending}
                onClick={() => setNewOpen(false)}
              >
                ยกเลิก
              </ShadcnButton>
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
          <div className="grid gap-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusDotBadge status={disputeTones[item.status]}>
                {disputeLabels[item.status]}
              </StatusDotBadge>
            </div>
            <Card className="border-border bg-background/60 p-3.5">
              <p className="text-xs font-semibold text-muted-foreground">เหตุผลที่คัดค้าน</p>
              <p className="mt-1 text-sm text-foreground">{item.reason}</p>
            </Card>
            {item.decisionNote && (
              <TeamAlert variant={item.status === 'upheld' ? 'success' : 'warning'}>
                บันทึกผลการพิจารณา: {item.decisionNote}
              </TeamAlert>
            )}
            {item.attachments.length > 0 && (
              <div className="grid gap-2">
                <p className="text-xs font-semibold text-muted-foreground">ไฟล์หลักฐานที่แนบไว้</p>
                <div className="flex flex-wrap gap-2">
                  {item.attachments.map((attachment, index) => {
                    const href =
                      attachment.downloadSignedUrl &&
                      privateDownloadUrl(attachment.downloadSignedUrl);
                    return href ? (
                      <ShadcnButton key={attachment.id} asChild variant="outline" size="sm">
                        <Link href={href} target="_blank" rel="noreferrer">
                          <Paperclip size={14} aria-hidden="true" />
                          เปิดหลักฐาน {index + 1}
                        </Link>
                      </ShadcnButton>
                    ) : null;
                  })}
                </div>
              </div>
            )}
            {!scope.readOnly && ['open', 'under_review'].includes(item.status) && (
              <form
                className="grid gap-3 border-t border-border pt-3.5"
                onSubmit={(event) => {
                  event.preventDefault();
                  const file = new FormData(event.currentTarget).get('file');
                  if (file instanceof File && file.size) upload.mutate(file);
                }}
              >
                <TeamField label="แนบหลักฐานเพิ่มเติม (JPG, PNG, WebP หรือ PDF)">
                  <ShadcnInput
                    type="file"
                    name="file"
                    required
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                  />
                </TeamField>
                <ShadcnButton
                  type="submit"
                  variant="outline"
                  className="justify-self-start"
                  disabled={upload.isPending}
                >
                  <Paperclip size={15} aria-hidden="true" />
                  {upload.isPending ? 'กำลังอัปโหลด...' : 'แนบไฟล์'}
                </ShadcnButton>
              </form>
            )}
            {upload.error && <TeamError error={upload.error} />}
          </div>
        ) : (
          <TeamAlert variant="error">คำร้องไม่อยู่ในทีมที่เลือก</TeamAlert>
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
    <div className="grid min-w-0 gap-4">
      <TableCard>
        <TableToolbar countText={data ? `ทั้งหมด ${data.pagination.total} ฉบับ` : undefined}>
          <p className="min-w-0 flex-1 text-xs text-muted-foreground">
            เมื่อผู้จัดงานออกเกียรติบัตรและสร้างไฟล์ PDF เสร็จสมบูรณ์ จะสามารถดาวน์โหลดได้ทันที
          </p>
          <ShadcnButton
            type="button"
            variant="outline"
            disabled={query.isFetching}
            onClick={() => void query.refetch()}
          >
            <RefreshCw size={15} aria-hidden="true" />
            อัปเดตสถานะเกียรติบัตร
          </ShadcnButton>
        </TableToolbar>

        <ReadState query={query}>
          {items.length ? (
            <>
              <ul aria-label="เกียรติบัตรของทีม" className="divide-y divide-border">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                  >
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-sm font-semibold text-foreground">
                          {item.athleteName ?? item.teamName ?? 'เกียรติบัตรทีม'}
                        </strong>
                        <StatusDotBadge
                          status={
                            item.status === 'revoked'
                              ? 'danger'
                              : item.pdfReady
                                ? 'live'
                                : 'warning'
                          }
                        >
                          {item.status === 'revoked'
                            ? 'เพิกถอนแล้ว'
                            : item.pdfReady
                              ? 'พร้อมดาวน์โหลด'
                              : 'กำลังสร้าง PDF'}
                        </StatusDotBadge>
                      </div>
                      {item.verifyCode && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          รหัสตรวจสอบ: {item.verifyCode}
                        </p>
                      )}
                    </div>
                    {item.status === 'active' && item.pdfReady && (
                      <ShadcnButton
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={() => {
                          download.reset();
                          setCertificate(item);
                          download.mutate(item.id);
                        }}
                        className="shrink-0 px-3.5 text-xs"
                      >
                        <Download size={15} aria-hidden="true" />
                        ดาวน์โหลดเกียรติบัตร
                      </ShadcnButton>
                    )}
                  </li>
                ))}
              </ul>
              {data && items.length === data.items.length && data.pagination.totalPages > 1 && (
                <TableFooter
                  page={page}
                  totalPages={data.pagination.totalPages}
                  totalItems={data.pagination.total}
                  onPrev={() => setPage(page - 1)}
                  onNext={() => setPage(page + 1)}
                />
              )}
            </>
          ) : (
            <div className="p-4 sm:p-6">
              <EmptyPanel
                icon={Award}
                title="ยังไม่มีเกียรติบัตรที่แสดงสำหรับทีมนี้"
                description="เกียรติบัตรอิเล็กทรอนิกส์จะปรากฏที่นี่เมื่อผู้จัดงานดำเนินการออกเอกสารแล้ว"
              />
            </div>
          )}
        </ReadState>
      </TableCard>

      {certificate && (
        <TeamDialog
          title="ดาวน์โหลดเกียรติบัตร"
          pending={download.isPending}
          close={() => {
            download.reset();
            setCertificate(undefined);
          }}
        >
          <div className="grid gap-3">
            {download.isPending && <TeamAlert>กำลังขอลิงก์ดาวน์โหลด PDF…</TeamAlert>}
            {download.error && <TeamError error={download.error} />}
            {link && download.data?.certificateId === certificate.id && (
              <div className="grid gap-3">
                <TeamAlert variant="success">ลิงก์ดาวน์โหลดพร้อมใช้งานแล้ว</TeamAlert>
                <ShadcnButton asChild variant="default">
                  <Link href={link} target="_blank" rel="noreferrer">
                    <Download size={16} aria-hidden="true" />
                    เปิดไฟล์ PDF
                  </Link>
                </ShadcnButton>
              </div>
            )}
          </div>
        </TeamDialog>
      )}
    </div>
  );
}
