'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  IdCard,
  ImageOff,
  Pencil,
  QrCode,
  Search,
  Sparkles,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState, type FormEvent } from 'react';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShadcnInput } from '@/components/ui/input';
import { ShadcnSelect } from '@/components/ui/select';
import { ShadcnTextarea } from '@/components/ui/textarea';
import {
  type AthleteItemDto,
  type AthleteIdentity,
  type AthleteEidCardDto,
  tenantCreateTeamAthleteApi,
  tenantGetTeamAthleteApi,
  tenantGetTeamAthleteEidApi,
  tenantImportTeamAthletesApi,
  tenantListTeamAthletesApi,
  tenantUpdateTeamAthleteApi,
  tenantUploadTeamAthletePhotoApi,
} from '../../../lib/api-event-admin-extended';
import {
  EmptyPanel,
  SearchField,
  StatStrip,
  StatusDotBadge,
  TableCard,
  TableFooter,
  TableToolbar,
} from '../control-ui';
import {
  checkboxClass,
  formActions,
  privateDownloadUrl,
  ReadState,
  TeamAlert,
  TeamDialog,
  TeamError,
  TeamField,
  type TeamOperationalSummary,
  type TeamScope,
} from './operation-ui';

const identifiers = {
  student_code: 'รหัสนักศึกษา / นักเรียน',
  national_id_last4: 'เลขบัตรประชาชน 4 หลักท้าย',
  employee_code: 'รหัสบุคลากร',
} as const;

type StatusFilter = 'all' | 'verified' | 'pending' | 'rejected' | 'eid';

function AthleteAvatar({ src, large = false }: { src?: string | null; large?: boolean }) {
  const [failed, setFailed] = useState(false);
  const safeSrc = src?.startsWith('blob:') ? src : src ? privateDownloadUrl(src) : undefined;
  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-muted text-muted-foreground ${
        large ? 'h-28 w-24 sm:h-32 sm:w-28' : 'size-11'
      }`}
    >
      {safeSrc && !failed ? (
        <img
          src={safeSrc}
          alt="รูปนักกีฬา"
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <ImageOff size={large ? 26 : 18} aria-hidden="true" />
      )}
    </span>
  );
}

export function TeamAthletesPanel({
  scope,
  summary,
}: {
  scope: TeamScope;
  summary?: TeamOperationalSummary;
}) {
  const client = useQueryClient();
  const [search, setSearch] = useState('');
  const [input, setInput] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<'create' | 'import'>();
  const [selected, setSelected] = useState<{ athlete: AthleteItemDto; openEid?: boolean }>();
  const [message, setMessage] = useState('');
  const canWrite = !scope.readOnly && !scope.registrationClosed;
  const queryKey = [...scope.key, 'athletes'];

  const query = useQuery({
    queryKey: [...queryKey, search, page],
    queryFn: ({ signal }) =>
      scope.request((token) =>
        tenantListTeamAthletesApi(
          token,
          scope.slug,
          scope.teamId,
          { search, page, limit: 20 },
          signal,
        ),
      ),
  });

  const data = query.data;
  const scopedItems =
    data?.items.filter(
      (athlete) => athlete.teamId === scope.teamId && athlete.eventId === scope.eventId,
    ) ?? [];

  const filteredItems = scopedItems.filter((athlete) => {
    if (statusFilter === 'verified') return athlete.isVerified;
    if (statusFilter === 'rejected') return !athlete.isVerified && Boolean(athlete.rejectionReason);
    if (statusFilter === 'pending') return !athlete.isVerified && !athlete.rejectionReason;
    if (statusFilter === 'eid') return athlete.hasActiveEid;
    return true;
  });

  const totalCount = summary?.athletesTotal ?? data?.pagination.total ?? scopedItems.length;
  const verifiedCount =
    summary?.athletesVerified ?? scopedItems.filter((a) => a.isVerified).length;
  const needsFixCount =
    summary?.athletesNeedsFix ??
    scopedItems.filter((a) => !a.isVerified && Boolean(a.rejectionReason)).length;
  const pendingCount =
    summary?.athletesPending ??
    scopedItems.filter((a) => !a.isVerified && !a.rejectionReason).length;
  const eidCount =
    summary?.athletesActiveEid ?? scopedItems.filter((a) => a.hasActiveEid).length;

  function refresh(text: string) {
    setMessage(text);
    void client.invalidateQueries({ queryKey });
  }

  return (
    <div className="grid min-w-0 gap-4">
      {scope.registrationClosed && !scope.readOnly && (
        <TeamAlert variant="warning">
          ช่วงลงทะเบียนปิดอยู่ สามารถตรวจสอบข้อมูลและเปิดบัตร E-ID ที่ออกแล้วได้
        </TeamAlert>
      )}
      {message && <TeamAlert variant="success">{message}</TeamAlert>}

      {/* Clickable KPI StatStrip for quick status filtering */}
      <StatStrip
        label="สรุปสถานะนักกีฬาของทีม"
        items={[
          {
            key: 'all',
            label: 'นักกีฬาทั้งหมด',
            value: totalCount,
            caption: 'คลิกเพื่อดูทุกคน',
            icon: Users,
            tone: 'default',
            active: statusFilter === 'all',
            onClick: () => setStatusFilter('all'),
          },
          {
            key: 'verified',
            label: 'รับรองแล้ว',
            value: verifiedCount,
            caption: 'ผ่านการตรวจจากผู้จัด',
            icon: CheckCircle2,
            tone: verifiedCount > 0 ? 'live' : 'default',
            active: statusFilter === 'verified',
            onClick: () =>
              setStatusFilter((current) => (current === 'verified' ? 'all' : 'verified')),
          },
          {
            key: 'pending',
            label: needsFixCount > 0 ? 'ต้องแก้ไขข้อมูล' : 'รอผู้จัดรับรอง',
            value: needsFixCount > 0 ? needsFixCount : pendingCount,
            caption:
              needsFixCount > 0
                ? `และรอรับรองอีก ${pendingCount} คน`
                : 'อยู่ระหว่างตรวจรับรอง',
            icon: AlertCircle,
            tone: needsFixCount > 0 ? 'danger' : pendingCount > 0 ? 'warning' : 'default',
            active:
              needsFixCount > 0 ? statusFilter === 'rejected' : statusFilter === 'pending',
            onClick: () =>
              setStatusFilter((current) => {
                const target: StatusFilter = needsFixCount > 0 ? 'rejected' : 'pending';
                return current === target ? 'all' : target;
              }),
          },
          {
            key: 'eid',
            label: 'มีบัตร E-ID พร้อมใช้',
            value: eidCount,
            caption: 'เปิด QR เช็กชื่อข้างสนาม',
            icon: QrCode,
            tone: eidCount > 0 ? 'finished' : 'default',
            active: statusFilter === 'eid',
            onClick: () => setStatusFilter((current) => (current === 'eid' ? 'all' : 'eid')),
          },
        ]}
      />

      <TableCard>
        <TableToolbar
          countText={
            data
              ? statusFilter === 'all'
                ? `ทั้งหมด ${data.pagination.total} คน`
                : `แสดง ${filteredItems.length} จาก ${scopedItems.length} คนในหน้านี้`
              : undefined
          }
        >
          <form
            className="flex min-w-0 flex-1 flex-wrap items-center gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              setSearch(input.trim());
              setPage(1);
            }}
          >
            <SearchField
              className="min-w-0 basis-52"
              label="ค้นหานักกีฬาของทีม"
              placeholder="ค้นหาชื่อหรือรหัสประจำตัว..."
              value={input}
              onChange={(value) => {
                setInput(value);
                if (!value.trim() && search) {
                  setSearch('');
                  setPage(1);
                }
              }}
              maxLength={100}
            />
            <ShadcnButton type="submit" variant="outline">
              <Search size={15} aria-hidden="true" />
              ค้นหา
            </ShadcnButton>
          </form>
          {canWrite && (
            <div className="flex flex-wrap items-center gap-2">
              <ShadcnButton type="button" variant="default" onClick={() => setDialog('create')}>
                <UserPlus size={15} aria-hidden="true" />
                ลงทะเบียนนักกีฬา
              </ShadcnButton>
              <ShadcnButton type="button" variant="outline" onClick={() => setDialog('import')}>
                <Upload size={15} aria-hidden="true" />
                นำเข้าหลายคน
              </ShadcnButton>
            </div>
          )}
        </TableToolbar>

        {/* Quick 1-click Status Filter Pills */}
        {scopedItems.length > 0 && (
          <div
            role="group"
            aria-label="กรองสถานะนักกีฬา"
            className="flex flex-wrap items-center gap-1.5 border-b border-border bg-muted/20 px-4 py-2.5 sm:px-5"
          >
            {(
              [
                ['all', 'ทั้งหมด'],
                ['verified', 'รับรองแล้ว'],
                ['pending', 'รอรับรอง'],
                ['rejected', 'ต้องแก้ไข'],
                ['eid', 'มี E-ID'],
              ] as const
            ).map(([key, label]) => (
              <ShadcnButton
                key={key}
                type="button"
                size="sm"
                variant={statusFilter === key ? 'default' : 'ghost'}
                aria-pressed={statusFilter === key}
                onClick={() => setStatusFilter(key)}
                className="h-auto min-h-11 px-3 text-xs"
              >
                {label}
              </ShadcnButton>
            ))}
          </div>
        )}

        <ReadState query={query}>
          {data &&
            (filteredItems.length ? (
              <>
                <ul aria-label="นักกีฬาของทีม" className="divide-y divide-border">
                  {filteredItems.map((athlete) => (
                    <li
                      key={athlete.id}
                      className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <AthleteAvatar src={athlete.photoSignedUrl} />
                        <div className="min-w-0 [overflow-wrap:anywhere]">
                          <strong className="block text-sm font-semibold text-foreground">
                            {athlete.fullName}
                          </strong>
                          <p className="text-xs text-muted-foreground">
                            {athlete.studentCode}
                            {athlete.identifierType in identifiers &&
                              ` · ${identifiers[athlete.identifierType as keyof typeof identifiers]}`}
                          </p>
                          {athlete.rejectionReason && (
                            <p className="mt-1 text-xs font-medium text-destructive-foreground">
                              หมายเหตุให้แก้ไข: {athlete.rejectionReason}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                        <StatusDotBadge
                          status={
                            athlete.isVerified
                              ? 'verified'
                              : athlete.rejectionReason
                                ? 'danger'
                                : 'warning'
                          }
                        >
                          {athlete.isVerified
                            ? 'รับรองแล้ว'
                            : athlete.rejectionReason
                              ? 'ต้องแก้ไข'
                              : 'รอรับรอง'}
                        </StatusDotBadge>
                        {athlete.hasActiveEid && (
                          <StatusDotBadge status="live">มี E-ID</StatusDotBadge>
                        )}
                        {athlete.hasActiveEid && (
                          <ShadcnButton
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelected({ athlete, openEid: true })}
                            className="px-3 text-xs"
                          >
                            <QrCode size={15} aria-hidden="true" />
                            บัตร E-ID
                          </ShadcnButton>
                        )}
                        <ShadcnButton
                          type="button"
                          variant={athlete.rejectionReason ? 'default' : 'outline'}
                          size="sm"
                          onClick={() => setSelected({ athlete })}
                          className="px-3.5 text-xs"
                        >
                          {athlete.rejectionReason ? 'แก้ไข' : 'รายละเอียด'}
                        </ShadcnButton>
                      </div>
                    </li>
                  ))}
                </ul>
                <TableFooter
                  {...data.pagination}
                  totalItems={data.pagination.total}
                  unit="คน"
                  onPrev={() => setPage(page - 1)}
                  onNext={() => setPage(page + 1)}
                />
              </>
            ) : (
              <div className="p-4 sm:p-6">
                <EmptyPanel
                  icon={Users}
                  title={
                    statusFilter !== 'all'
                      ? 'ไม่พบนักกีฬาในสถานะที่เลือก'
                      : search
                        ? 'ไม่พบนักกีฬาตามคำค้น'
                        : 'ทีมนี้ยังไม่มีรายชื่อนักกีฬา'
                  }
                  description={
                    statusFilter !== 'all'
                      ? 'กดแสดงทั้งหมดเพื่อกลับไปดูรายชื่อนักกีฬาทุกคนของทีม'
                      : search
                        ? 'ลองเปลี่ยนคำค้นหาหรือล้างช่องค้นหาเพื่อดูรายชื่อทั้งหมด'
                        : canWrite
                          ? 'เริ่มลงทะเบียนนักกีฬาทีละคน หรือนำเข้าหลายคนพร้อมกันเพื่อนำไปจัดลงรุ่นแข่งขัน'
                          : 'ยังไม่มีข้อมูลนักกีฬาที่ลงทะเบียนในทีมนี้'
                  }
                  action={
                    statusFilter !== 'all' ? (
                      <ShadcnButton
                        type="button"
                        variant="outline"
                        onClick={() => setStatusFilter('all')}
                      >
                        แสดงนักกีฬาทั้งหมด
                      </ShadcnButton>
                    ) : canWrite && !search ? (
                      <div className="flex flex-wrap justify-center gap-2">
                        <ShadcnButton
                          type="button"
                          variant="default"
                          onClick={() => setDialog('create')}
                        >
                          <UserPlus size={15} aria-hidden="true" />
                          ลงทะเบียนนักกีฬา
                        </ShadcnButton>
                        <ShadcnButton
                          type="button"
                          variant="outline"
                          onClick={() => setDialog('import')}
                        >
                          <Upload size={15} aria-hidden="true" />
                          นำเข้าหลายคน
                        </ShadcnButton>
                      </div>
                    ) : undefined
                  }
                />
              </div>
            ))}
        </ReadState>
      </TableCard>

      {dialog === 'create' && (
        <AthleteForm
          scope={scope}
          close={() => setDialog(undefined)}
          saved={() => {
            setDialog(undefined);
            refresh('ลงทะเบียนนักกีฬาแล้ว รอผู้ดูแลงานตรวจรับรอง');
          }}
        />
      )}
      {dialog === 'import' && (
        <BulkImport
          scope={scope}
          close={() => setDialog(undefined)}
          changed={() => refresh('อัปเดตรายชื่อนักกีฬาของทีมแล้ว')}
        />
      )}
      {selected && (
        <AthleteDetail
          key={`${selected.athlete.id}:${selected.openEid ? 'eid' : 'detail'}`}
          scope={scope}
          athleteId={selected.athlete.id}
          autoOpenEid={selected.openEid}
          canWrite={canWrite}
          close={() => setSelected(undefined)}
          changed={refresh}
        />
      )}
    </div>
  );
}

function AthleteDetail({
  scope,
  athleteId,
  autoOpenEid = false,
  canWrite,
  close,
  changed,
}: {
  scope: TeamScope;
  athleteId: string;
  autoOpenEid?: boolean;
  canWrite: boolean;
  close(): void;
  changed(message: string): void;
}) {
  const [edit, setEdit] = useState(false);
  const [card, setCard] = useState<{ data: AthleteEidCardDto; qr: string }>();
  const [autoTriggered, setAutoTriggered] = useState(false);
  const [pendingPhotoFile, setPendingPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!pendingPhotoFile) {
      setPhotoPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(pendingPhotoFile);
    setPhotoPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [pendingPhotoFile]);

  const query = useQuery({
    queryKey: [...scope.key, 'athlete', athleteId],
    queryFn: ({ signal }) =>
      scope.request((token) =>
        tenantGetTeamAthleteApi(token, scope.slug, scope.teamId, athleteId, signal),
      ),
  });

  const photo = useMutation({
    retry: false,
    mutationFn: (file: File) =>
      scope.request((token) =>
        tenantUploadTeamAthletePhotoApi(token, scope.slug, scope.teamId, athleteId, file),
      ),
    onSuccess: () => {
      setPendingPhotoFile(null);
      void query.refetch();
      changed('บันทึกรูปนักกีฬาแล้ว');
    },
  });

  const eid = useMutation({
    gcTime: 0,
    mutationFn: async () => {
      const data = await scope.request((token) =>
        tenantGetTeamAthleteEidApi(token, scope.slug, scope.teamId, athleteId),
      );
      if (
        data.teamId !== scope.teamId ||
        data.athleteId !== athleteId ||
        data.eventId !== scope.eventId
      )
        throw new Error('ข้อมูลบัตรไม่ตรงกับนักกีฬาที่เลือก');
      return { data, qr: await QRCode.toDataURL(data.eIdQrToken, { width: 264, margin: 2 }) };
    },
    onSuccess: setCard,
  });

  const athlete =
    query.data?.teamId === scope.teamId &&
    query.data.eventId === scope.eventId &&
    query.data.id === athleteId
      ? query.data
      : undefined;

  if (
    autoOpenEid &&
    athlete?.hasActiveEid &&
    !autoTriggered &&
    !card &&
    !eid.isPending &&
    !eid.error
  ) {
    setAutoTriggered(true);
    eid.mutate();
  }

  if (edit && athlete && canWrite)
    return (
      <AthleteForm
        scope={scope}
        athlete={athlete}
        close={() => setEdit(false)}
        saved={() => {
          setEdit(false);
          void query.refetch();
          changed('บันทึกข้อมูลนักกีฬาแล้ว');
        }}
      />
    );

  if (card)
    return (
      <TeamDialog
        title="บัตรนักกีฬาดิจิทัล (E-ID)"
        close={() => {
          setCard(undefined);
          eid.reset();
          if (autoOpenEid) close();
        }}
      >
        <div className="grid gap-4">
          <Card className="grid justify-items-center gap-3 border-border bg-background/60 p-5 text-center">
            <div>
              <strong className="block text-lg text-foreground">{card.data.fullName}</strong>
              <p className="text-xs text-muted-foreground">
                {card.data.teamName} · {card.data.studentCode}
              </p>
            </div>
            <img
              src={card.qr}
              alt="QR บัตรนักกีฬา"
              width={264}
              height={264}
              className="max-w-full rounded-xl border border-border bg-white p-2"
            />
            <ShadcnButton asChild variant="outline">
              <a href={card.qr} download={`athlete-eid-${athleteId}.png`}>
                <Download size={16} aria-hidden="true" />
                ดาวน์โหลด QR
              </a>
            </ShadcnButton>
          </Card>
        </div>
      </TeamDialog>
    );

  return (
    <TeamDialog title="ข้อมูลนักกีฬา" pending={photo.isPending || eid.isPending} close={close}>
      <ReadState query={query}>
        {athlete ? (
          <div className="grid gap-4">
            <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-4 [overflow-wrap:anywhere]">
              <AthleteAvatar
                key={photoPreviewUrl ?? athlete.photoSignedUrl}
                src={photoPreviewUrl ?? athlete.photoSignedUrl}
                large
              />
              <dl className="grid content-start gap-2 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">ชื่อ-นามสกุล</dt>
                  <dd className="text-base font-bold text-foreground">{athlete.fullName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">
                    {identifiers[athlete.identifierType as keyof typeof identifiers] ??
                      'รหัสประจำตัว'}
                  </dt>
                  <dd className="font-medium text-foreground">{athlete.studentCode}</dd>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <StatusDotBadge
                    status={
                      athlete.isVerified
                        ? 'verified'
                        : athlete.rejectionReason
                          ? 'danger'
                          : 'warning'
                    }
                  >
                    {athlete.isVerified
                      ? 'รับรองแล้ว'
                      : athlete.rejectionReason
                        ? 'ต้องแก้ไข'
                        : 'รอรับรอง'}
                  </StatusDotBadge>
                  {athlete.hasActiveEid && <StatusDotBadge status="live">มี E-ID</StatusDotBadge>}
                </div>
              </dl>
            </div>

            {athlete.rejectionReason && (
              <TeamAlert variant="warning">
                เหตุผลที่ต้องแก้ไข: {athlete.rejectionReason}
              </TeamAlert>
            )}

            <div className={formActions}>
              {athlete.hasActiveEid && (
                <ShadcnButton
                  type="button"
                  variant="default"
                  disabled={eid.isPending}
                  onClick={() => eid.mutate()}
                >
                  <IdCard size={16} aria-hidden="true" />
                  เปิดบัตร E-ID
                </ShadcnButton>
              )}
              {canWrite && !athlete.anonymizedAt && (
                <ShadcnButton type="button" variant="outline" onClick={() => setEdit(true)}>
                  <Pencil size={15} aria-hidden="true" />
                  แก้ไขข้อมูล
                </ShadcnButton>
              )}
            </div>

            {canWrite && !athlete.anonymizedAt && (
              <form
                className="grid gap-3 border-t border-border pt-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  const file = new FormData(event.currentTarget).get('photo');
                  if (file instanceof File && file.size) photo.mutate(file);
                }}
              >
                <TeamField label="อัปโหลดรูปนักกีฬา (JPG, PNG หรือ WebP)">
                  <ShadcnInput
                    type="file"
                    name="photo"
                    accept="image/jpeg,image/png,image/webp"
                    required
                    onChange={(event) => setPendingPhotoFile(event.target.files?.[0] ?? null)}
                  />
                </TeamField>
                {photoPreviewUrl && (
                  <p className="text-xs font-medium text-accent-foreground">
                    แสดงตัวอย่างรูปใหม่ด้านบนแล้ว กด “บันทึกรูป” เพื่อยืนยันการอัปโหลด
                  </p>
                )}
                <ShadcnButton
                  type="submit"
                  variant={photoPreviewUrl ? 'default' : 'outline'}
                  className="justify-self-start"
                  disabled={photo.isPending}
                >
                  <Upload size={15} aria-hidden="true" />
                  {photo.isPending ? 'กำลังบันทึก...' : 'บันทึกรูป'}
                </ShadcnButton>
              </form>
            )}

            {(photo.error || eid.error) && <TeamError error={(photo.error ?? eid.error)!} />}
          </div>
        ) : (
          <TeamAlert variant="error">ไม่สามารถเปิดข้อมูลนักกีฬาของทีมที่เลือกได้</TeamAlert>
        )}
      </ReadState>
    </TeamDialog>
  );
}

function AthleteForm({
  scope,
  athlete,
  close,
  saved,
}: {
  scope: TeamScope;
  athlete?: AthleteItemDto;
  close(): void;
  saved(): void;
}) {
  const mutation = useMutation({
    retry: false,
    mutationFn: (identity: AthleteIdentity) =>
      scope.request((token) =>
        athlete
          ? tenantUpdateTeamAthleteApi(token, scope.slug, scope.teamId, athlete.id, identity)
          : tenantCreateTeamAthleteApi(token, scope.slug, scope.teamId, {
              ...identity,
              consentAccepted: true,
            }),
      ),
    onSuccess: saved,
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const fullName = String(form.get('fullName')).trim();
    const studentCode = String(form.get('studentCode')).trim();
    if (fullName.length < 2 || !studentCode || (!athlete && !form.get('consent'))) return;
    mutation.mutate({
      fullName,
      studentCode,
      identifierType: form.get('identifierType') as keyof typeof identifiers,
    });
  }

  return (
    <TeamDialog
      title={athlete ? 'แก้ไขข้อมูลนักกีฬา' : 'ลงทะเบียนนักกีฬา'}
      pending={mutation.isPending}
      close={close}
    >
      <form className="grid gap-3.5" onSubmit={submit}>
        <TeamField label="ชื่อ-นามสกุล">
          <ShadcnInput
            name="fullName"
            placeholder="เช่น สมชาย ใจดี"
            required
            minLength={2}
            maxLength={255}
            defaultValue={athlete?.fullName}
          />
        </TeamField>
        <TeamField label="ประเภทเลขประจำตัว">
          <ShadcnSelect
            name="identifierType"
            defaultValue={athlete?.identifierType ?? 'student_code'}
          >
            {Object.entries(identifiers).map(([id, label]) => (
              <option value={id} key={id}>
                {label}
              </option>
            ))}
          </ShadcnSelect>
        </TeamField>
        <TeamField label="รหัสประจำตัว">
          <ShadcnInput
            name="studentCode"
            placeholder="เช่น 654230001"
            required
            maxLength={64}
            defaultValue={athlete?.studentCode}
          />
        </TeamField>
        {athlete?.isVerified && (
          <TeamAlert variant="warning">
            หากเปลี่ยนข้อมูลประจำตัว ผู้ดูแลงานจะต้องตรวจรับรองใหม่อีกครั้ง
          </TeamAlert>
        )}
        {!athlete && (
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-background/60 px-3 py-2 text-sm">
            <input type="checkbox" name="consent" required className={checkboxClass} />
            <span>ยืนยันว่าได้รับความยินยอมจากนักกีฬาในการใช้ข้อมูลแล้ว</span>
          </label>
        )}
        {mutation.error && <TeamError error={mutation.error} />}
        <div className={formActions}>
          <ShadcnButton type="submit" variant="default" disabled={mutation.isPending}>
            {mutation.isPending ? 'กำลังบันทึก...' : 'บันทึกข้อมูล'}
          </ShadcnButton>
          <ShadcnButton
            type="button"
            variant="outline"
            disabled={mutation.isPending}
            onClick={close}
          >
            ยกเลิก
          </ShadcnButton>
        </div>
      </form>
    </TeamDialog>
  );
}

function parseBulkRows(text: string) {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .filter((line) => line.trim());
  const parsed = lines.map((line, index) => {
    const parts = line.includes('\t') ? line.split('\t') : line.split(',');
    const [studentCode = '', ...name] = parts;
    const code = studentCode.trim();
    const fullName = name.join(' ').trim();
    const valid =
      Boolean(code) && code.length <= 64 && fullName.length >= 2 && fullName.length <= 255;
    return {
      index,
      studentCode: code,
      fullName,
      valid,
    };
  });
  return {
    rows: parsed,
    invalidCount: parsed.filter((row) => !row.valid).length,
  };
}

function BulkImport({
  scope,
  close,
  changed,
}: {
  scope: TeamScope;
  close(): void;
  changed(): void;
}) {
  const [text, setText] = useState('');
  const [feedback, setFeedback] = useState('');
  const importMutation = useMutation({
    retry: false,
    mutationFn: (input: {
      mode: 'atomic' | 'partial';
      athletes: (AthleteIdentity & { consentAccepted: true })[];
    }) =>
      scope.request((token) =>
        tenantImportTeamAthletesApi(token, scope.slug, scope.teamId, input.mode, input.athletes),
      ),
    onSuccess: changed,
  });
  const summary = importMutation.data;
  const preview = parseBulkRows(text);

  return (
    <TeamDialog title="นำเข้านักกีฬาหลายคน" pending={importMutation.isPending} close={close}>
      <form
        className="grid gap-3.5"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const { rows, invalidCount } = parseBulkRows(text);
          if (rows.length < 1 || rows.length > 200 || invalidCount > 0) {
            setFeedback(
              'กรอก 1–200 แถว โดยแต่ละแถวมีรหัสนักศึกษาและชื่อครบ (คั่นด้วย Tab หรือเครื่องหมายจุลภาค ,)',
            );
            return;
          }
          setFeedback('');
          importMutation.mutate({
            mode: form.get('mode') === 'partial' ? 'partial' : 'atomic',
            athletes: rows.map(({ studentCode, fullName }) => ({
              studentCode,
              fullName,
              identifierType: 'student_code' as const,
              consentAccepted: true as const,
            })),
          });
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-xs text-muted-foreground">
          <span>
            วาง 2 คอลัมน์จาก Excel / Google Sheets (คั่นด้วย Tab หรือจุลภาค) ได้สูงสุด 200 คนต่อครั้ง
          </span>
          {!text.trim() && (
            <ShadcnButton
              type="button"
              variant="outline"
              size="sm"
              className="h-auto min-h-9 px-2.5 text-xs"
              onClick={() => setText('654230001\tสมชาย ใจดี\n654230002\tสมหญิง รักเรียน')}
            >
              <Sparkles size={13} aria-hidden="true" />
              ใส่ตัวอย่าง
            </ShadcnButton>
          )}
        </div>
        <TeamField label="รายชื่อนักกีฬา (รหัสนักศึกษาและชื่อ คั่นด้วย Tab หรือจุลภาค)">
          <ShadcnTextarea
            value={text}
            placeholder={'654230001\tสมชาย ใจดี\n654230002\tสมหญิง รักเรียน'}
            onChange={(event) => {
              setText(event.target.value);
              setFeedback('');
              importMutation.reset();
            }}
            rows={6}
            required
            maxLength={66_000}
          />
        </TeamField>
        {preview.rows.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <StatusDotBadge status={preview.invalidCount > 0 ? 'warning' : 'live'}>
              ตรวจพบ {preview.rows.length} แถว
              {preview.invalidCount > 0
                ? ` · รูปแบบไม่ครบ ${preview.invalidCount} แถว`
                : ' · พร้อมนำเข้า'}
            </StatusDotBadge>
          </div>
        )}
        <TeamField label="เมื่อมีรายการผิดพลาด">
          <ShadcnSelect name="mode">
            <option value="atomic">หยุดนำเข้าทั้งชุด (ปลอดภัยกว่า)</option>
            <option value="partial">นำเข้าเฉพาะรายการที่ผ่าน</option>
          </ShadcnSelect>
        </TeamField>
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-background/60 px-3 py-2 text-sm">
          <input type="checkbox" required className={checkboxClass} />
          <span>ยืนยันว่าได้รับความยินยอมจากนักกีฬาทุกรายแล้ว</span>
        </label>
        {feedback && <TeamAlert variant="error">{feedback}</TeamAlert>}
        {summary && (
          <div className="grid gap-2">
            <TeamAlert variant="success">
              นำเข้าสำเร็จ {summary.importedCount} คน · ข้าม {summary.skippedCount} คน
            </TeamAlert>
            {summary.skipped.length > 0 && (
              <ul className="grid gap-1 rounded-xl border border-border bg-background p-3 text-xs text-muted-foreground">
                {summary.skipped.map((row) => (
                  <li key={row.rowIndex}>
                    แถว {row.rowIndex + 1} · {row.studentCode} · {row.reason}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {importMutation.error && <TeamError error={importMutation.error} />}
        <div className={formActions}>
          <ShadcnButton
            type="submit"
            variant="default"
            disabled={importMutation.isPending || !!summary}
          >
            {importMutation.isPending ? 'กำลังนำเข้า...' : 'นำเข้ารายชื่อ'}
          </ShadcnButton>
          <ShadcnButton
            type="button"
            variant="outline"
            disabled={importMutation.isPending}
            onClick={close}
          >
            ปิด
          </ShadcnButton>
        </div>
      </form>
    </TeamDialog>
  );
}
