'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import {
  CheckCheck,
  CheckCircle2,
  Copy,
  Download,
  FilterX,
  IdCard,
  ImageOff,
  QrCode,
  RefreshCw,
  UserPlus,
  XCircle,
} from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useRef, useState } from 'react';
import { ShadcnTextarea as Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { ShadcnButton } from '@/components/ui/button';
import {
  tenantBulkVerifyAthletesApi,
  tenantCreateTeamAthleteApi,
  tenantListAthletesApi,
  tenantReissueAthleteEidApi,
  tenantRejectAthleteApi,
  tenantVerifyAthleteApi,
  type AthleteEidCardDto,
  type AthleteItemDto,
} from '../../../lib/api-event-admin-extended';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import type { ManagementData } from '../contracts';
import { EmptyPanel, SearchField, StatusDotBadge, TableCard, TableFooter } from '../control-ui';
import { Button, Dialog, FormField, Input, Select } from '../primitives';
import { Action, dateLabel, ErrorNotice, Notice } from '../ui';
import { eventPath } from '../routes';
import { isReadonly } from './shell';

const athleteDialogClass =
  'max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-xl !animate-none p-4 [overflow-wrap:anywhere] sm:p-6 [&>*]:min-w-0 [&>div:first-child]:pr-12';
const dialogActions = 'grid min-w-0 gap-2 sm:flex sm:flex-wrap';

type VerificationFilter = '' | 'true' | 'false';
const verificationViews: { value: VerificationFilter; label: string }[] = [
  { value: '', label: 'ทั้งหมด' },
  { value: 'false', label: 'ยังไม่รับรอง' },
  { value: 'true', label: 'รับรองแล้ว' },
];

const identifierLabels: Record<string, string> = {
  student_code: 'รหัสนักศึกษา / นักเรียน',
  national_id_last4: 'เลขบัตรประชาชน 4 หลักท้าย',
  employee_code: 'รหัสบุคลากร',
};

function AthletePhoto({ src, large = false }: { src: string | null; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-muted text-muted-foreground ${large ? 'h-24 w-20 sm:h-36 sm:w-28' : 'size-12'}`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt="รูปนักกีฬา"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <ImageOff size={large ? 28 : 20} aria-label="ไม่มีรูปถ่าย" />
      )}
    </span>
  );
}

function AthleteSummary({ athlete, teamName }: { athlete: AthleteItemDto; teamName: string }) {
  return (
    <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-3 [overflow-wrap:anywhere] sm:gap-4">
      <AthletePhoto key={athlete.photoSignedUrl} src={athlete.photoSignedUrl} large />
      <dl className="grid content-start gap-2 text-sm">
        <div>
          <dt className="text-muted-foreground">ชื่อ-นามสกุล</dt>
          <dd className="font-semibold">{athlete.fullName}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">ทีม</dt>
          <dd>{teamName}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">
            {identifierLabels[athlete.identifierType] ?? 'รหัสประจำตัว'}
          </dt>
          <dd>{athlete.studentCode}</dd>
        </div>
        <div>
          <dt className="text-muted-foreground">บันทึกความยินยอม</dt>
          <dd>{athlete.consentAt ? dateLabel(athlete.consentAt) : 'ยังไม่มีข้อมูลความยินยอม'}</dd>
        </div>
      </dl>
    </div>
  );
}

function EidQrPreview({
  card,
  manage,
  onClose,
}: {
  card: AthleteEidCardDto;
  manage: string;
  onClose: () => void;
}) {
  const [qrUrl, setQrUrl] = useState('');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let active = true;
    QRCode.toDataURL(card.eIdQrToken, { width: 260, margin: 2 }).then(
      (url) => {
        if (active) setQrUrl(url);
      },
      () => {
        if (active) setError('แสดง QR ไม่สำเร็จ สามารถคัดลอกรหัสสำหรับเช็กชื่อได้');
      },
    );
    return () => {
      active = false;
    };
  }, [card.eIdQrToken]);
  return (
    <Dialog title="บัตรนักกีฬาดิจิทัล (E-ID)" onClose={onClose} className={athleteDialogClass}>
      <div className="grid gap-4">
        <Card className="grid justify-items-center gap-2 p-4 text-center">
          <strong className="text-lg">{card.fullName}</strong>
          <p className="text-sm text-muted-foreground">
            {card.teamName} · {card.studentCode}
          </p>
          {qrUrl ? (
            <img
              src={qrUrl}
              alt={`QR E-ID ของ ${card.fullName}`}
              width={260}
              height={260}
              className="max-w-full rounded-xl"
            />
          ) : (
            !error && <p role="status">กำลังเตรียม QR…</p>
          )}
        </Card>
        {error && <Notice kind="warning">{error}</Notice>}
        {copied && <Notice kind="success">คัดลอกรหัสแล้ว</Notice>}
        <div className={dialogActions}>
          {qrUrl && (
            <ShadcnButton asChild variant="outline">
              <a href={qrUrl} download={`athlete-eid-${card.athleteId}.png`}>
                <Download size={16} aria-hidden="true" />
                ดาวน์โหลด QR
              </a>
            </ShadcnButton>
          )}
          <Button
            onClick={async () => {
              setCopied(false);
              try {
                await navigator.clipboard.writeText(card.eIdQrToken);
                setError('');
                setCopied(true);
              } catch {
                setError('คัดลอกไม่สำเร็จ กรุณาเปิดรหัสด้านล่างแล้วคัดลอกด้วยตนเอง');
              }
            }}
          >
            <Copy size={16} aria-hidden="true" />
            คัดลอกรหัสเช็กชื่อ
          </Button>
        </div>
        <details className="rounded-xl border border-border p-3">
          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold">
            รหัสสำหรับเจ้าหน้าที่เช็กชื่อ
          </summary>
          <FormField label="รหัส E-ID">
            <Input readOnly value={card.eIdQrToken} onFocus={(event) => event.target.select()} />
          </FormField>
        </details>
        <p className="text-sm text-muted-foreground">
          ใช้ QR นี้แสดงต่อเจ้าหน้าที่ข้างสนาม และเก็บรหัสไว้กับผู้มีสิทธิ์ใช้งานบัตร
        </p>
        <div className={dialogActions}>
          <Action href={`${manage}/checkin`}>ไปหน้าเช็กชื่อข้างสนาม</Action>
          <Button primary onClick={onClose}>
            ปิดบัตร
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export function AthletesManagement(props: { data: ManagementData; request: AuthorizedRequestFn }) {
  return <AthleteWorkspace key={props.data.event.slug} {...props} />;
}

function AthleteWorkspace({
  data,
  request,
}: {
  data: ManagementData;
  request: AuthorizedRequestFn;
}) {
  const slug = data.event.slug;
  const manage = eventPath(slug, '/manage');
  const readOnly = isReadonly(data.event);
  const [teamId, setTeamId] = useState('');
  const [isVerified, setIsVerified] = useState<VerificationFilter>('');
  const [search, setSearch] = useState('');
  const [querySearch, setQuerySearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [review, setReview] = useState<AthleteItemDto[] | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AthleteItemDto | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [reissueTarget, setReissueTarget] = useState<AthleteItemDto | null>(null);
  const [eidCard, setEidCard] = useState<AthleteEidCardDto | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createError, setCreateError] = useState('');
  const [createDirty, setCreateDirty] = useState(false);
  const [discardCreate, setDiscardCreate] = useState(false);
  const [feedback, setFeedback] = useState('');
  const operationLock = useRef(false);
  const selectPage = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const timer = setTimeout(() => setQuerySearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);
  const athletesQuery = useQuery({
    queryKey: [
      'versport',
      'private',
      'manage',
      slug,
      'athletes',
      teamId,
      isVerified,
      querySearch,
      page,
    ],
    queryFn: ({ signal }) =>
      request((token) =>
        tenantListAthletesApi(
          token,
          slug,
          {
            ...(teamId ? { teamId } : {}),
            ...(isVerified ? { isVerified } : {}),
            ...(querySearch ? { search: querySearch } : {}),
            page,
            limit: 20,
          },
          signal,
        ),
      ),
  });
  async function refreshed(message: string) {
    setSelectedIds([]);
    setFeedback(message);
    await athletesQuery.refetch();
  }
  const settled = () => {
    operationLock.current = false;
  };
  const verifyMutation = useMutation({
    mutationFn: (id: string) => request((token) => tenantVerifyAthleteApi(token, slug, id)),
    retry: false,
    onSuccess: async (athlete) => {
      setReview(null);
      await refreshed(`รับรอง ${athlete.fullName} และออก E-ID แล้ว`);
    },
    onSettled: settled,
  });
  const bulkVerifyMutation = useMutation({
    mutationFn: (ids: string[]) =>
      request((token) => tenantBulkVerifyAthletesApi(token, slug, ids)),
    retry: false,
    onSuccess: async (result) => {
      setReview(null);
      await refreshed(`รับรองนักกีฬา ${result.verifiedCount} คนแล้ว`);
    },
    onSettled: settled,
  });
  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      request((token) => tenantRejectAthleteApi(token, slug, id, reason.trim())),
    retry: false,
    onSuccess: async (athlete) => {
      setRejectTarget(null);
      setRejectReason('');
      await refreshed(`ส่ง ${athlete.fullName} กลับไปแก้ไขข้อมูลแล้ว`);
    },
    onSettled: settled,
  });
  const reissueMutation = useMutation({
    mutationFn: (id: string) => request((token) => tenantReissueAthleteEidApi(token, slug, id)),
    retry: false,
    onSuccess: async (card) => {
      setReissueTarget(null);
      setEidCard(card);
      await refreshed(
        reissueTarget?.hasActiveEid
          ? `ออก E-ID ใหม่ให้ ${card.fullName} แล้ว QR เดิมใช้ไม่ได้`
          : `ออก E-ID ให้ ${card.fullName} แล้ว`,
      );
    },
    onSettled: settled,
  });
  const createMutation = useMutation({
    mutationFn: (input: {
      teamId: string;
      studentCode: string;
      fullName: string;
      identifierType: 'student_code' | 'national_id_last4' | 'employee_code';
      consentAccepted: true;
    }) =>
      request((token) =>
        tenantCreateTeamAthleteApi(token, slug, input.teamId, {
          studentCode: input.studentCode,
          fullName: input.fullName,
          identifierType: input.identifierType,
          consentAccepted: input.consentAccepted,
        }),
      ),
    retry: false,
    onSuccess: async (athlete) => {
      setCreateOpen(false);
      setCreateDirty(false);
      await refreshed(`เพิ่ม ${athlete.fullName} แล้ว รอเจ้าหน้าที่ตรวจรับรอง`);
    },
    onSettled: settled,
  });
  const busy =
    verifyMutation.isPending ||
    bulkVerifyMutation.isPending ||
    rejectMutation.isPending ||
    reissueMutation.isPending ||
    createMutation.isPending;
  const searchPending = search.trim() !== querySearch;
  const result = searchPending ? undefined : athletesQuery.data;
  const loading = searchPending || athletesQuery.isPending;
  const eligible = (result?.items ?? []).filter(
    (athlete) => !athlete.isVerified && !athlete.anonymizedAt,
  );
  const selected = eligible.filter((athlete) => selectedIds.includes(athlete.id));
  const filtered = Boolean(teamId || isVerified || search);
  useEffect(() => {
    if (selectPage.current) {
      selectPage.current.indeterminate = selected.length > 0 && selected.length < eligible.length;
    }
  }, [selected.length, eligible.length]);
  const teamName = (athlete: AthleteItemDto) =>
    athlete.teamName ?? data.teams.find((team) => team.id === athlete.teamId)?.name ?? 'ไม่พบชื่อทีม';
  function write(action: () => void) {
    if (readOnly || busy || operationLock.current) return;
    operationLock.current = true;
    action();
  }
  function resetSelection() {
    setPage(1);
    setSelectedIds([]);
    setFeedback('');
  }
  function closeCreate() {
    if (busy) return;
    if (createDirty) setDiscardCreate(true);
    else setCreateOpen(false);
  }

  function openCreate() {
    createMutation.reset();
    setCreateError('');
    setCreateDirty(false);
    setCreateOpen(true);
  }

  function clearFilters() {
    setTeamId('');
    setIsVerified('');
    setSearch('');
    setQuerySearch('');
    resetSelection();
  }

  return (
    <div className="grid min-w-0 gap-4 sm:gap-5">
      <div className="grid min-w-0 grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-2 sm:flex sm:flex-wrap sm:items-center">
        {!readOnly && (
          <Button
            primary
            className="w-full min-w-0 whitespace-normal px-2 sm:w-auto sm:px-4"
            disabled={!data.teams.length || busy}
            onClick={openCreate}
          >
            <UserPlus size={16} aria-hidden="true" />
            เพิ่มนักกีฬา
          </Button>
        )}
        <Action
          href={`${manage}/teams`}
          className="w-full min-w-0 whitespace-normal px-2 sm:w-auto sm:px-4"
        >
          จัดการทีม
        </Action>
      </div>
      {feedback && <Notice kind="success">{feedback}</Notice>}
      {!data.teams.length && <Notice>ยังไม่มีทีมในงานนี้ กรุณาเพิ่มทีมก่อนลงทะเบียนนักกีฬา</Notice>}

      <TableCard className="min-w-0">
        <section
          className="grid min-w-0 gap-3 border-b border-border p-3 sm:p-4"
          aria-label="ตัวกรองรายชื่อนักกีฬา"
        >
          <div
            role="group"
            aria-label="สถานะการรับรอง"
            className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap"
          >
            {verificationViews.map(({ value, label }) => (
              <ShadcnButton
                type="button"
                key={value}
                variant="outline"
                aria-pressed={isVerified === value}
                disabled={busy}
                className="min-w-0 whitespace-normal px-1.5 text-xs aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:text-accent-foreground sm:px-4 sm:text-sm"
                onClick={() => {
                  if (isVerified !== value) {
                    setIsVerified(value);
                    resetSelection();
                  }
                }}
              >
                {label}
              </ShadcnButton>
            ))}
          </div>
          <div className="grid min-w-0 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)_auto]">
            <SearchField
              label="ค้นหานักกีฬา"
              placeholder="ชื่อ-นามสกุล หรือรหัสประจำตัว"
              value={search}
              maxLength={100}
              className="min-w-0 [&_input]:text-base sm:[&_input]:text-sm"
              onChange={(value) => {
                setSearch(value);
                resetSelection();
              }}
            />
            <Select
              aria-label={`กรอง${data.event.teamLabel}`}
              className="w-full min-w-0 text-base sm:text-sm"
              value={teamId}
              disabled={busy}
              onChange={(event) => {
                setTeamId(event.target.value);
                resetSelection();
              }}
            >
              <option value="">{data.event.teamLabel}: ทั้งหมด</option>
              {data.teams.map((team) => (
                <option key={team.id} value={team.id}>
                  {team.name}
                </option>
              ))}
            </Select>
            {filtered && (
              <Button className="justify-self-start" disabled={busy} onClick={clearFilters}>
                <FilterX size={15} aria-hidden="true" />
                ล้างตัวกรอง
              </Button>
            )}
          </div>
          {result && !athletesQuery.isError && (
            <p role="status" className="text-sm text-muted-foreground">
              พบ {result.pagination.total} คน
            </p>
          )}
        </section>
        {!readOnly && result && !athletesQuery.isError && eligible.length > 0 && (
          <div className="grid min-w-0 gap-2 border-b border-border bg-muted/30 px-3 py-1 sm:flex sm:items-center sm:px-4">
            <label className="flex min-h-11 min-w-0 cursor-pointer items-center gap-2 text-sm">
              <Input
                ref={selectPage}
                type="checkbox"
                disabled={busy}
                checked={selected.length === eligible.length}
                onChange={(event) =>
                  setSelectedIds(event.target.checked ? eligible.map((athlete) => athlete.id) : [])
                }
              />
              เลือกผู้ที่ยังไม่รับรองในหน้านี้
            </label>
            <span role="status" className="sr-only">
              เลือก {selected.length} คน
            </span>
          </div>
        )}
        {loading && (
          <div className="p-4 sm:p-5">
            <Notice>กำลังโหลดรายชื่อนักกีฬา…</Notice>
          </div>
        )}
        {!loading && athletesQuery.isError && (
          <div className="grid min-w-0 gap-3 p-4 sm:p-5">
            <ErrorNotice error={athletesQuery.error} />
            <Button className="justify-self-start" onClick={() => void athletesQuery.refetch()}>
              <RefreshCw size={16} aria-hidden="true" />
              โหลดรายชื่ออีกครั้ง
            </Button>
          </div>
        )}
        {result && !athletesQuery.isError && (
          <>
            {result.items.length ? (
              <ul aria-label="รายชื่อนักกีฬา" className="m-0 list-none divide-y divide-border p-0">
                {result.items.map((athlete) => {
                  const selectable = !readOnly && !athlete.anonymizedAt;
                  const checked = selectedIds.includes(athlete.id);
                  return (
                    <li
                      key={athlete.id}
                      className={`grid min-w-0 gap-3 p-3 [overflow-wrap:anywhere] sm:p-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,0.8fr)_auto] xl:items-center ${checked ? 'bg-accent/40' : ''}`}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        {selectable && !athlete.isVerified && (
                          <label className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-accent">
                            <span className="sr-only">เลือก {athlete.fullName}</span>
                            <Input
                              type="checkbox"
                              disabled={busy}
                              checked={checked}
                              onChange={(event) =>
                                setSelectedIds((ids) =>
                                  event.target.checked
                                    ? [...ids, athlete.id]
                                    : ids.filter((id) => id !== athlete.id),
                                )
                              }
                            />
                          </label>
                        )}
                        <AthletePhoto key={athlete.photoSignedUrl} src={athlete.photoSignedUrl} />
                        <div className="grid min-w-0 flex-1 gap-1">
                          <h2 className="text-sm font-semibold sm:text-base">{athlete.fullName}</h2>
                          <p className="text-sm text-muted-foreground">{teamName(athlete)}</p>
                          <p className="text-xs text-muted-foreground">
                            {identifierLabels[athlete.identifierType] ?? 'รหัสประจำตัว'} ·{' '}
                            {athlete.studentCode}
                          </p>
                        </div>
                      </div>
                      <div className="grid min-w-0 gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          <StatusDotBadge
                            status={
                              athlete.isVerified
                                ? 'live'
                                : athlete.rejectionReason
                                  ? 'danger'
                                  : 'warning'
                            }
                          >
                            {athlete.isVerified
                              ? 'รับรองแล้ว'
                              : athlete.rejectionReason
                                ? 'ต้องแก้ไขข้อมูล'
                                : 'รอตรวจสอบ'}
                          </StatusDotBadge>
                          {athlete.hasActiveEid && (
                            <StatusDotBadge status="verified">E-ID พร้อมใช้</StatusDotBadge>
                          )}
                        </div>
                        {athlete.rejectionReason && (
                          <p className="text-sm text-[var(--color-status-danger-fg)]">
                            เหตุผลที่ต้องแก้ไข: {athlete.rejectionReason}
                          </p>
                        )}
                      </div>
                      {selectable && (
                        <div className="grid min-w-0 grid-cols-2 gap-2 sm:flex sm:flex-wrap xl:justify-end">
                          {!athlete.isVerified ? (
                            <Button
                              primary
                              className="min-w-0 whitespace-normal px-2"
                              disabled={busy}
                              onClick={() => {
                                verifyMutation.reset();
                                bulkVerifyMutation.reset();
                                setReview([athlete]);
                              }}
                            >
                              <CheckCircle2 size={16} aria-hidden="true" />
                              ตรวจและรับรอง
                            </Button>
                          ) : (
                            <Button
                              className="min-w-0 whitespace-normal px-2"
                              disabled={busy}
                              onClick={() => {
                                reissueMutation.reset();
                                setReissueTarget(athlete);
                              }}
                            >
                              <QrCode size={16} aria-hidden="true" />
                              {athlete.hasActiveEid ? 'ออก E-ID ใหม่' : 'ออก E-ID'}
                            </Button>
                          )}
                          <Button
                            className="min-w-0 whitespace-normal px-2"
                            disabled={busy}
                            onClick={() => {
                              rejectMutation.reset();
                              setRejectTarget(athlete);
                              setRejectReason('');
                            }}
                          >
                            <XCircle size={16} aria-hidden="true" />
                            {athlete.isVerified ? 'ถอนการรับรอง' : 'ส่งกลับแก้ไข'}
                          </Button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="p-5">
                <EmptyPanel
                  icon={IdCard}
                  title={filtered ? 'ไม่พบนักกีฬาตามตัวกรอง' : 'ยังไม่มีนักกีฬาในงานนี้'}
                  description={
                    filtered
                      ? 'ลองเปลี่ยนคำค้นหา ทีม หรือสถานะการรับรอง'
                      : readOnly
                        ? 'งานนี้เปิดให้อ่านข้อมูลอย่างเดียว'
                        : 'เมื่อลงทะเบียนนักกีฬาเข้าทีม รายชื่อจะปรากฏที่นี่เพื่อรอตรวจรับรอง'
                  }
                />
              </div>
            )}
            <TableFooter
              page={result.pagination.page}
              totalPages={result.pagination.totalPages}
              totalItems={result.pagination.total}
              unit="คน"
              onPrev={() => {
                if (!busy) {
                  setSelectedIds([]);
                  setPage((current) => Math.max(1, current - 1));
                }
              }}
              onNext={() => {
                if (!busy) {
                  setSelectedIds([]);
                  setPage((current) => current + 1);
                }
              }}
            />
          </>
        )}
      </TableCard>

      {!readOnly && !athletesQuery.isError && selected.length > 0 && (
        <Card className="sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-10 grid min-w-0 gap-2 border-primary p-3 shadow-md sm:flex sm:items-center sm:justify-between min-[901px]:bottom-4">
          <p className="text-sm font-semibold">เลือก {selected.length} คนในหน้านี้</p>
          <Button
            primary
            disabled={busy}
            onClick={() => {
              bulkVerifyMutation.reset();
              verifyMutation.reset();
              setReview(selected);
            }}
          >
            <CheckCheck size={16} aria-hidden="true" />
            ตรวจรับรองที่เลือก ({selected.length})
          </Button>
        </Card>
      )}

      {review && !readOnly && (
        <Dialog
          title="ตรวจรับรองนักกีฬา"
          closeDisabled={busy}
          onClose={() => setReview(null)}
          className={athleteDialogClass}
        >
          <div className="grid gap-4">
            {review.length === 1 ? (
              <AthleteSummary athlete={review[0]!} teamName={teamName(review[0]!)} />
            ) : (
              <>
                <p>ตรวจสอบรายชื่อที่เลือก {review.length} คนก่อนยืนยัน</p>
                <ul className="max-h-60 space-y-2 overflow-y-auto rounded-xl border border-border p-3 text-sm">
                  {review.map((athlete) => (
                    <li key={athlete.id}>
                      <strong>{athlete.fullName}</strong> · {teamName(athlete)} ·{' '}
                      {athlete.studentCode}
                    </li>
                  ))}
                </ul>
              </>
            )}
            <Notice>เมื่อรับรองแล้ว ระบบจะออก E-ID ให้นักกีฬา ใช้เมื่อข้อมูลถูกต้องและตรวจครบแล้วเท่านั้น</Notice>
            {(verifyMutation.error || bulkVerifyMutation.error) && (
              <ErrorNotice error={verifyMutation.error || bulkVerifyMutation.error} />
            )}
            <div className={dialogActions}>
              <Button
                primary
                disabled={busy}
                onClick={() =>
                  write(() =>
                    review.length === 1
                      ? verifyMutation.mutate(review[0]!.id)
                      : bulkVerifyMutation.mutate(review.map((athlete) => athlete.id)),
                  )
                }
              >
                {busy ? 'กำลังรับรอง…' : 'ยืนยันรับรองและออก E-ID'}
              </Button>
              <Button disabled={busy} onClick={() => setReview(null)}>
                กลับไปตรวจรายการ
              </Button>
            </div>
          </div>
        </Dialog>
      )}
      {rejectTarget && !readOnly && (
        <Dialog
          title={rejectTarget.isVerified ? 'ถอนการรับรองนักกีฬา' : 'ส่งข้อมูลกลับแก้ไข'}
          closeDisabled={busy}
          className={athleteDialogClass}
          onClose={() => setRejectTarget(null)}
        >
          <form
            className="grid gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (rejectReason.trim().length >= 3)
                write(() => rejectMutation.mutate({ id: rejectTarget.id, reason: rejectReason }));
            }}
          >
            <AthleteSummary athlete={rejectTarget} teamName={teamName(rejectTarget)} />
            <Notice kind="warning">การส่งกลับแก้ไขจะยกเลิกการรับรอง และทำให้ E-ID เดิมใช้เช็กชื่อไม่ได้</Notice>
            {rejectMutation.error && <ErrorNotice error={rejectMutation.error} />}
            <FormField label="เหตุผลที่ต้องแก้ไข">
              <Textarea
                required
                minLength={3}
                maxLength={1000}
                rows={3}
                value={rejectReason}
                onChange={(event) => setRejectReason(event.target.value)}
                placeholder="ระบุสิ่งที่ต้องแก้ไขอย่างชัดเจน อย่างน้อย 3 ตัวอักษร"
                disabled={busy}
              />
            </FormField>
            <div className={dialogActions}>
              <Button primary type="submit" disabled={busy || rejectReason.trim().length < 3}>
                {busy ? 'กำลังบันทึก…' : 'ยืนยันส่งกลับแก้ไข'}
              </Button>
              <Button disabled={busy} onClick={() => setRejectTarget(null)}>
                ยกเลิก
              </Button>
            </div>
          </form>
        </Dialog>
      )}
      {reissueTarget && !readOnly && (
        <Dialog
          title={reissueTarget.hasActiveEid ? 'ยืนยันออก E-ID ใหม่' : 'ยืนยันออก E-ID'}
          closeDisabled={busy}
          className={athleteDialogClass}
          onClose={() => setReissueTarget(null)}
        >
          <div className="grid gap-4">
            <AthleteSummary athlete={reissueTarget} teamName={teamName(reissueTarget)} />
            {reissueTarget.hasActiveEid && (
              <Notice kind="warning">
                เมื่อออกบัตรใหม่ QR เดิมจะใช้เช็กชื่อไม่ได้ กรุณาส่งบัตรใหม่ให้นักกีฬาแทนใบเดิม
              </Notice>
            )}
            {reissueMutation.error && <ErrorNotice error={reissueMutation.error} />}
            <div className={dialogActions}>
              <Button
                primary
                disabled={busy}
                onClick={() => write(() => reissueMutation.mutate(reissueTarget.id))}
              >
                {busy ? 'กำลังออกบัตร…' : reissueTarget.hasActiveEid ? 'ยืนยันออกบัตรใหม่' : 'ยืนยันออกบัตร'}
              </Button>
              <Button disabled={busy} onClick={() => setReissueTarget(null)}>
                ยกเลิก
              </Button>
            </div>
          </div>
        </Dialog>
      )}
      {createOpen && !readOnly && (
        <Dialog
          title="เพิ่มนักกีฬาเข้าทีม"
          closeDisabled={busy}
          onClose={closeCreate}
          className={athleteDialogClass}
        >
          <form
            className="grid gap-4"
            onChange={() => setCreateDirty(true)}
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              const fullName = String(form.get('fullName') ?? '').trim();
              const studentCode = String(form.get('studentCode') ?? '').trim();
              if (fullName.length < 2 || !studentCode || form.get('consentAccepted') !== 'on') {
                setCreateError('กรอกข้อมูลให้ครบและยืนยันความยินยอมก่อนบันทึก');
                return;
              }
              setCreateError('');
              write(() =>
                createMutation.mutate({
                  teamId: String(form.get('teamId') ?? ''),
                  identifierType: String(form.get('identifierType')) as
                    'student_code' | 'national_id_last4' | 'employee_code',
                  studentCode,
                  fullName,
                  consentAccepted: true,
                }),
              );
            }}
          >
            <p className="text-sm text-muted-foreground">
              ลงทะเบียนกับทีมก่อน แล้วจึงตรวจรับรองเพื่อออกบัตรนักกีฬา
            </p>
            {createError && <Notice kind="warning">{createError}</Notice>}
            {createMutation.error && <ErrorNotice error={createMutation.error} />}
            <fieldset
              disabled={busy}
              className="m-0 grid min-w-0 gap-4 border-0 p-0 sm:grid-cols-2"
            >
              <FormField label={data.event.teamLabel}>
                <Select name="teamId" required defaultValue={teamId} className="min-w-0">
                  <option value="">เลือก{data.event.teamLabel}</option>
                  {data.teams.map((team) => (
                    <option key={team.id} value={team.id}>
                      {team.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="ชื่อ-นามสกุล">
                <Input name="fullName" required minLength={2} maxLength={255} autoComplete="off" />
              </FormField>
              <FormField label="ประเภทเลขประจำตัว">
                <Select name="identifierType" defaultValue="student_code" className="min-w-0">
                  {Object.entries(identifierLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="รหัสประจำตัว">
                <Input name="studentCode" required maxLength={64} autoComplete="off" />
              </FormField>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-border p-3 text-sm sm:col-span-2">
                <Input type="checkbox" name="consentAccepted" required className="mt-0.5" />
                <span>ยืนยันว่าได้รับความยินยอมจากนักกีฬาในการจัดเก็บข้อมูลตามนโยบายของงานกีฬาแล้ว</span>
              </label>
            </fieldset>
            <div className={dialogActions}>
              <Button primary type="submit" disabled={busy}>
                {busy ? 'กำลังบันทึก…' : 'บันทึกนักกีฬา'}
              </Button>
              <Button disabled={busy} onClick={closeCreate}>
                ยกเลิก
              </Button>
            </div>
          </form>
        </Dialog>
      )}
      {discardCreate && (
        <Dialog
          title="ยังไม่ได้บันทึกนักกีฬา"
          onClose={() => setDiscardCreate(false)}
          className={athleteDialogClass}
        >
          <p>ข้อมูลที่กรอกจะหายไปหากปิดฟอร์มนี้</p>
          <div className={dialogActions}>
            <Button onClick={() => setDiscardCreate(false)}>กรอกข้อมูลต่อ</Button>
            <Button
              onClick={() => {
                setDiscardCreate(false);
                setCreateDirty(false);
                setCreateOpen(false);
              }}
            >
              ทิ้งข้อมูล
            </Button>
          </div>
        </Dialog>
      )}
      {eidCard && <EidQrPreview card={eidCard} manage={manage} onClose={() => setEidCard(null)} />}
    </div>
  );
}
