'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import QRCode from 'qrcode';
import { useState, type FormEvent } from 'react';
import { Card } from '@/components/ui/card';
import { ShadcnTextarea as Textarea } from '@/components/ui/textarea';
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
import { SearchField, StatusDotBadge, TableFooter } from '../control-ui';
import { Button, FormField, Input, Select } from '../primitives';
import { Notice } from '../ui';
import {
  formActions,
  privateDownloadUrl,
  ReadState,
  TeamDialog,
  TeamError,
  type TeamScope,
} from './operation-ui';

const identifiers = {
  student_code: 'รหัสนักศึกษา / นักเรียน',
  national_id_last4: 'เลขบัตรประชาชน 4 หลักท้าย',
  employee_code: 'รหัสบุคลากร',
} as const;

export function TeamAthletesPanel({ scope }: { scope: TeamScope }) {
  const client = useQueryClient();
  const [search, setSearch] = useState('');
  const [input, setInput] = useState('');
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<'create' | 'import'>();
  const [selected, setSelected] = useState<AthleteItemDto>();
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
  function refresh(text: string) {
    setMessage(text);
    void client.invalidateQueries({ queryKey });
  }
  return (
    <div className="grid min-w-0 gap-4">
      {scope.registrationClosed && !scope.readOnly && (
        <Notice>ช่วงลงทะเบียนปิดอยู่ สามารถดูข้อมูลและบัตร E-ID ที่ออกแล้วได้</Notice>
      )}
      {message && <Notice kind="success">{message}</Notice>}
      <div className="flex flex-wrap gap-2">
        <form
          className="flex min-w-0 flex-1 flex-wrap gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(input.trim());
            setPage(1);
          }}
        >
          <SearchField
            className="min-w-0 basis-44"
            label="ค้นหานักกีฬาของทีม"
            placeholder="ชื่อหรือรหัสประจำตัว"
            value={input}
            onChange={setInput}
            maxLength={100}
          />
          <Button type="submit">ค้นหา</Button>
        </form>
        {canWrite && (
          <>
            <Button primary onClick={() => setDialog('create')}>
              ลงทะเบียนนักกีฬา
            </Button>
            <Button onClick={() => setDialog('import')}>นำเข้าหลายคน</Button>
          </>
        )}
      </div>
      <ReadState query={query}>
        {data &&
          (data.items.length ? (
            <Card className="min-w-0 overflow-hidden">
              <ul aria-label="นักกีฬาของทีม" className="divide-y">
                {data.items
                  .filter(
                    (athlete) =>
                      athlete.teamId === scope.teamId && athlete.eventId === scope.eventId,
                  )
                  .map((athlete) => (
                    <li
                      key={athlete.id}
                      className="grid min-w-0 gap-3 p-3 [overflow-wrap:anywhere] sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:p-4"
                    >
                      <div>
                        <strong className="block">{athlete.fullName}</strong>
                        <span className="text-sm text-muted-foreground">{athlete.studentCode}</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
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
                      </div>
                      <Button onClick={() => setSelected(athlete)}>รายละเอียด</Button>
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
            </Card>
          ) : (
            <Notice>{search ? 'ไม่พบนักกีฬาตามคำค้น' : 'ทีมนี้ยังไม่มีรายชื่อนักกีฬา'}</Notice>
          ))}
      </ReadState>
      {dialog === 'create' && (
        <AthleteForm
          scope={scope}
          close={() => setDialog(undefined)}
          saved={() => {
            setDialog(undefined);
            refresh('ลงทะเบียนแล้ว รอผู้ดูแลงานตรวจรับรอง');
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
          key={selected.id}
          scope={scope}
          athleteId={selected.id}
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
  canWrite,
  close,
  changed,
}: {
  scope: TeamScope;
  athleteId: string;
  canWrite: boolean;
  close(): void;
  changed(message: string): void;
}) {
  const [edit, setEdit] = useState(false);
  const [card, setCard] = useState<{ data: AthleteEidCardDto; qr: string }>();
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
        }}
      >
        <div className="grid justify-items-center gap-3 text-center">
          <strong>{card.data.fullName}</strong>
          <img
            src={card.qr}
            alt="QR บัตรนักกีฬา"
            width={264}
            height={264}
            className="max-w-full rounded-lg"
          />
          <a
            className="inline-flex min-h-11 items-center underline"
            href={card.qr}
            download="athlete-eid.png"
          >
            ดาวน์โหลด QR
          </a>
        </div>
      </TeamDialog>
    );
  return (
    <TeamDialog title="ข้อมูลนักกีฬา" pending={photo.isPending || eid.isPending} close={close}>
      <ReadState query={query}>
        {athlete ? (
          <div className="grid gap-3">
            <h2 className="text-lg font-semibold">{athlete.fullName}</h2>
            <p>{athlete.studentCode}</p>
            {athlete.rejectionReason && <Notice kind="warning">{athlete.rejectionReason}</Notice>}
            {athlete.photoSignedUrl && privateDownloadUrl(athlete.photoSignedUrl) && (
              <img
                src={athlete.photoSignedUrl}
                alt="รูปนักกีฬา"
                width={96}
                height={128}
                className="rounded-lg object-cover"
              />
            )}
            <div className={formActions}>
              {canWrite && !athlete.anonymizedAt && (
                <Button onClick={() => setEdit(true)}>แก้ไขข้อมูล</Button>
              )}
              {athlete.hasActiveEid && (
                <Button primary disabled={eid.isPending} onClick={() => eid.mutate()}>
                  เปิดบัตร E-ID
                </Button>
              )}
            </div>
            {canWrite && !athlete.anonymizedAt && (
              <form
                className="grid gap-2 border-t pt-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  const file = new FormData(event.currentTarget).get('photo');
                  if (file instanceof File && file.size) photo.mutate(file);
                }}
              >
                <FormField label="รูปนักกีฬา">
                  <Input
                    type="file"
                    name="photo"
                    accept="image/jpeg,image/png,image/webp"
                    required
                  />
                </FormField>
                <Button className="justify-self-start" type="submit" disabled={photo.isPending}>
                  บันทึกรูป
                </Button>
              </form>
            )}
            {(photo.error || eid.error) && <TeamError error={(photo.error ?? eid.error)!} />}
          </div>
        ) : (
          <Notice kind="error">ไม่สามารถเปิดข้อมูลนักกีฬาของทีมที่เลือกได้</Notice>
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
      <form className="grid gap-3" onSubmit={submit}>
        <FormField label="ชื่อ-นามสกุล">
          <Input
            name="fullName"
            required
            minLength={2}
            maxLength={255}
            defaultValue={athlete?.fullName}
          />
        </FormField>
        <FormField label="ประเภทเลขประจำตัว">
          <Select name="identifierType" defaultValue={athlete?.identifierType ?? 'student_code'}>
            {Object.entries(identifiers).map(([id, label]) => (
              <option value={id} key={id}>
                {label}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="รหัสประจำตัว">
          <Input name="studentCode" required maxLength={64} defaultValue={athlete?.studentCode} />
        </FormField>
        {athlete?.isVerified && <Notice>หากเปลี่ยนข้อมูลประจำตัว ผู้ดูแลงานจะต้องรับรองใหม่</Notice>}
        {!athlete && (
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <Input type="checkbox" name="consent" required />
            ได้รับความยินยอมจากนักกีฬาแล้ว
          </label>
        )}
        {mutation.error && <TeamError error={mutation.error} />}
        <div className={formActions}>
          <Button primary type="submit" disabled={mutation.isPending}>
            บันทึกข้อมูล
          </Button>
          <Button disabled={mutation.isPending} onClick={close}>
            ยกเลิก
          </Button>
        </div>
      </form>
    </TeamDialog>
  );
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
  return (
    <TeamDialog title="นำเข้านักกีฬาหลายคน" pending={importMutation.isPending} close={close}>
      <form
        className="grid gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const rows = text
            .trim()
            .split(/\r?\n/)
            .filter((line) => line.trim());
          const athletes = rows.map((row) => {
            const [studentCode = '', ...name] = row.split('\t');
            return {
              studentCode: studentCode.trim(),
              fullName: name.join(' ').trim(),
              identifierType: 'student_code' as const,
              consentAccepted: true as const,
            };
          });
          if (
            athletes.length < 1 ||
            athletes.length > 200 ||
            athletes.some(
              ({ studentCode, fullName }) =>
                !studentCode ||
                studentCode.length > 64 ||
                fullName.length < 2 ||
                fullName.length > 255,
            )
          ) {
            setFeedback('กรอก 1–200 แถว โดยแต่ละแถวมีรหัสนักศึกษาและชื่อครบ');
            return;
          }
          setFeedback('');
          importMutation.mutate({
            mode: form.get('mode') === 'partial' ? 'partial' : 'atomic',
            athletes,
          });
        }}
      >
        <FormField label="รายชื่อนักกีฬา (รหัสนักศึกษาและชื่อ คั่นด้วย Tab)">
          <Textarea
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              importMutation.reset();
            }}
            rows={6}
            required
            maxLength={66_000}
          />
        </FormField>
        <FormField label="เมื่อมีรายการผิดพลาด">
          <Select name="mode">
            <option value="atomic">หยุดนำเข้าทั้งชุด</option>
            <option value="partial">นำเข้าเฉพาะรายการที่ผ่าน</option>
          </Select>
        </FormField>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <Input type="checkbox" required />
          ได้รับความยินยอมจากนักกีฬาทุกรายแล้ว
        </label>
        {feedback && <Notice kind="error">{feedback}</Notice>}
        {summary && (
          <div className="grid gap-2">
            <Notice>
              นำเข้า {summary.importedCount} คน · ข้าม {summary.skippedCount} คน
            </Notice>
            {summary.skipped.length > 0 && (
              <ul className="grid gap-1 text-sm">
                {summary.skipped.map((row) => (
                  <li key={row.rowIndex}>
                    {row.studentCode} · {row.reason}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {importMutation.error && <TeamError error={importMutation.error} />}
        <div className={formActions}>
          <Button type="submit" primary disabled={importMutation.isPending || !!summary}>
            นำเข้ารายชื่อ
          </Button>
          <Button disabled={importMutation.isPending} onClick={close}>
            ปิด
          </Button>
        </div>
      </form>
    </TeamDialog>
  );
}
