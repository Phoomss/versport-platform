'use client';

import { ShadcnTextarea as Textarea } from '@/components/ui/textarea';

import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCheck, CheckCircle2, IdCard, QrCode, UserPlus, XCircle } from 'lucide-react';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';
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
import {
  EmptyPanel,
  SearchField,
  StatusDotBadge,
  TableCard,
  TableFooter,
  TableToolbar,
} from '../control-ui';
import { Button, Dialog, FormField, Input, Select } from '../primitives';
import { ErrorNotice, Notice } from '../ui';
import { isReadonly } from './shell';

function EidQrPreview({ card, onClose }: { card: AthleteEidCardDto; onClose: () => void }) {
  const [qrUrl, setQrUrl] = useState('');
  useEffect(() => {
    void QRCode.toDataURL(card.eIdQrToken, { width: 220, margin: 2 }).then(setQrUrl);
  }, [card.eIdQrToken]);

  return (
    <Dialog title="บัตรนักกีฬาดิจิทัล (Digital E-ID)" onClose={onClose}>
      <div className="vs-stack">
        <p>
          <strong>{card.fullName}</strong> · {card.studentCode}
        </p>
        <p className="vs-muted">ทีม: {card.teamName}</p>
        {qrUrl && (
          <img src={qrUrl} alt="QR Digital E-ID" className="vs-qr" width={220} height={220} />
        )}
        <FormField label="E-ID Signed Token (สำหรับใช้ทดสอบเช็กชื่อ)">
          <Input readOnly value={card.eIdQrToken} />
        </FormField>
        <div className="vs-actions">
          <Button
            onClick={() => {
              void navigator.clipboard?.writeText(card.eIdQrToken);
            }}
          >
            คัดลอก Token
          </Button>
          <Button primary onClick={onClose}>
            ปิด
          </Button>
        </div>
      </div>
    </Dialog>
  );
}

export function AthletesManagement({
  data,
  request,
}: {
  data: ManagementData;
  request: AuthorizedRequestFn;
}) {
  const slug = data.event.slug;
  const readOnly = isReadonly(data.event);
  const [teamId, setTeamId] = useState('');
  const [isVerified, setIsVerified] = useState<'' | 'true' | 'false'>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [rejectTarget, setRejectTarget] = useState<AthleteItemDto | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [eidCard, setEidCard] = useState<AthleteEidCardDto | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [feedback, setFeedback] = useState('');

  const athletesQuery = useQuery({
    queryKey: ['versport', 'private', 'manage', slug, 'athletes', teamId, isVerified, search, page],
    queryFn: () =>
      request((token) =>
        tenantListAthletesApi(token, slug, {
          ...(teamId ? { teamId } : {}),
          ...(isVerified ? { isVerified } : {}),
          ...(search.trim() ? { search: search.trim() } : {}),
          page,
          limit: 20,
        }),
      ),
  });

  const verifyMutation = useMutation({
    mutationFn: (athleteId: string) =>
      request((token) => tenantVerifyAthleteApi(token, slug, athleteId)),
    onSuccess: async (athlete) => {
      setFeedback(`รับรองนักกีฬา ${athlete.fullName} และออก Digital E-ID แล้ว`);
      await athletesQuery.refetch();
    },
  });

  const bulkVerifyMutation = useMutation({
    mutationFn: (ids: string[]) =>
      request((token) => tenantBulkVerifyAthletesApi(token, slug, ids)),
    onSuccess: async (res) => {
      setSelectedIds([]);
      setFeedback(`รับรองนักกีฬาแบบกลุ่มสำเร็จ ${res.verifiedCount} คน`);
      await athletesQuery.refetch();
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      request((token) => tenantRejectAthleteApi(token, slug, id, reason)),
    onSuccess: async (athlete) => {
      setRejectTarget(null);
      setRejectReason('');
      setFeedback(`ปฏิเสธการรับรอง ${athlete.fullName} แล้ว`);
      await athletesQuery.refetch();
    },
  });

  const reissueMutation = useMutation({
    mutationFn: (athleteId: string) =>
      request((token) => tenantReissueAthleteEidApi(token, slug, athleteId)),
    onSuccess: async (card) => {
      setEidCard(card);
      await athletesQuery.refetch();
    },
  });

  const createMutation = useMutation({
    mutationFn: (input: {
      teamId: string;
      studentCode: string;
      fullName: string;
      identifierType: 'student_code' | 'national_id_last4' | 'employee_code';
    }) =>
      request((token) =>
        tenantCreateTeamAthleteApi(token, slug, input.teamId, {
          studentCode: input.studentCode,
          fullName: input.fullName,
          identifierType: input.identifierType,
          consentAccepted: true,
        }),
      ),
    onSuccess: async (athlete) => {
      setCreateOpen(false);
      setFeedback(`เพิ่มนักกีฬา ${athlete.fullName} เรียบร้อยแล้ว`);
      await athletesQuery.refetch();
    },
  });

  const result = athletesQuery.data;
  const anyError =
    verifyMutation.error ||
    bulkVerifyMutation.error ||
    rejectMutation.error ||
    reissueMutation.error;

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  }

  return (
    <div className="vs-stack">
      {feedback && <Notice kind="success">{feedback}</Notice>}
      {anyError && <ErrorNotice error={anyError} />}

      {!readOnly && (
        <div className="vs-actions vs-ea-actions [&>*]:flex-[1_1_100%] min-[601px]:[&>*]:flex-[0_1_auto]">
          <Button
            primary
            disabled={!data.teams.length}
            onClick={() => {
              createMutation.reset();
              setCreateOpen(true);
            }}
          >
            <UserPlus size={17} aria-hidden="true" />
            เพิ่มนักกีฬา
          </Button>
          {selectedIds.length > 0 && (
            <Button
              disabled={bulkVerifyMutation.isPending}
              onClick={() => bulkVerifyMutation.mutate(selectedIds)}
            >
              <CheckCheck size={17} aria-hidden="true" />
              รับรองที่เลือกทั้งหมด ({selectedIds.length})
            </Button>
          )}
        </div>
      )}

      <TableCard>
        <TableToolbar countText={result ? `แสดง ${result.pagination.total} คน` : undefined}>
          <SearchField
            label="ค้นหานักกีฬา"
            placeholder="ค้นหาชื่อ-นามสกุล หรือรหัสนักศึกษา..."
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
          />
          <Select
            aria-label={data.event.teamLabel}
            className="w-auto min-w-[155px]"
            value={teamId}
            onChange={(e) => {
              setTeamId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">{data.event.teamLabel}: ทั้งหมด</option>
            {data.teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
          <Select
            aria-label="สถานะการรับรอง"
            className="w-auto min-w-[150px]"
            value={isVerified}
            onChange={(e) => {
              setIsVerified(e.target.value as '' | 'true' | 'false');
              setPage(1);
            }}
          >
            <option value="">สถานะ: ทั้งหมด</option>
            <option value="false">สถานะ: รอตรวจสอบ</option>
            <option value="true">สถานะ: รับรองแล้ว</option>
          </Select>
        </TableToolbar>

        {athletesQuery.isPending && (
          <div className="p-5">
            <Notice>กำลังโหลดรายชื่อนักกีฬา…</Notice>
          </div>
        )}
        {athletesQuery.isError && (
          <div className="p-5">
            <ErrorNotice error={athletesQuery.error} />
          </div>
        )}

        {result && (
          <>
            {result.items.length ? (
              <ul className="divide-y divide-border">
                {result.items.map((athlete) => (
                  <li
                    key={athlete.id}
                    className="grid gap-2 px-5 py-4 transition-colors hover:bg-muted/20"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {!readOnly && !athlete.isVerified && (
                          <Input
                            type="checkbox"
                            aria-label={`เลือก ${athlete.fullName}`}
                            checked={selectedIds.includes(athlete.id)}
                            onChange={() => toggleSelect(athlete.id)}
                          />
                        )}
                        <strong className="text-sm font-semibold text-foreground">
                          {athlete.fullName}
                        </strong>
                        <StatusDotBadge status={athlete.isVerified ? 'live' : 'warning'}>
                          {athlete.isVerified ? 'รับรองแล้ว' : 'รอตรวจสอบ'}
                        </StatusDotBadge>
                        {athlete.hasActiveEid && (
                          <StatusDotBadge status="verified">E-ID พร้อมใช้</StatusDotBadge>
                        )}
                      </div>
                      <span className="text-xs font-medium text-muted-foreground">
                        {athlete.teamName ??
                          data.teams.find((t) => t.id === athlete.teamId)?.name ??
                          ''}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      รหัส: {athlete.studentCode} ({athlete.identifierType})
                    </p>
                    {athlete.rejectionReason && (
                      <Notice kind="warning">เหตุผลที่ปฏิเสธ: {athlete.rejectionReason}</Notice>
                    )}
                    {!readOnly && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {!athlete.isVerified && (
                          <Button
                            primary
                            disabled={verifyMutation.isPending}
                            onClick={() => verifyMutation.mutate(athlete.id)}
                          >
                            <CheckCircle2 size={16} aria-hidden="true" />
                            รับรอง & ออก E-ID
                          </Button>
                        )}
                        {athlete.isVerified && (
                          <Button
                            disabled={reissueMutation.isPending}
                            onClick={() => reissueMutation.mutate(athlete.id)}
                          >
                            <QrCode size={16} aria-hidden="true" />
                            ออกบัตร E-ID ใหม่
                          </Button>
                        )}
                        <Button
                          onClick={() => {
                            setRejectTarget(athlete);
                            setRejectReason('');
                          }}
                        >
                          <XCircle size={16} aria-hidden="true" />
                          ปฏิเสธ
                        </Button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-5">
                <EmptyPanel
                  icon={IdCard}
                  title="ยังไม่มีรายชื่อนักกีฬาตามตัวกรอง"
                  description="กดปุ่ม เพิ่มนักกีฬา ด้านบนเพื่อลงทะเบียนนักกีฬาใหม่เข้าทีม"
                />
              </div>
            )}

            <TableFooter
              page={result.pagination.page}
              totalPages={result.pagination.totalPages}
              totalItems={result.pagination.total}
              unit="คน"
              onPrev={() => setPage(page - 1)}
              onNext={() => setPage(page + 1)}
            />
          </>
        )}
      </TableCard>

      {rejectTarget && (
        <Dialog
          title={`ปฏิเสธการรับรอง: ${rejectTarget.fullName}`}
          closeDisabled={rejectMutation.isPending}
          onClose={() => setRejectTarget(null)}
        >
          <form
            className="vs-stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (rejectReason.trim().length < 3) return;
              rejectMutation.mutate({ id: rejectTarget.id, reason: rejectReason });
            }}
          >
            {rejectMutation.isError && <ErrorNotice error={rejectMutation.error} />}
            <FormField label="เหตุผลในการปฏิเสธ (อย่างน้อย 3 ตัวอักษร)">
              <Textarea
                rows={3}
                required
                minLength={3}
                maxLength={1000}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
            </FormField>
            <div className="vs-actions">
              <Button
                primary
                type="submit"
                disabled={rejectMutation.isPending || rejectReason.trim().length < 3}
              >
                {rejectMutation.isPending ? 'กำลังบันทึก…' : 'ยืนยันปฏิเสธ'}
              </Button>
              <Button onClick={() => setRejectTarget(null)}>ยกเลิก</Button>
            </div>
          </form>
        </Dialog>
      )}

      {createOpen && (
        <Dialog
          title="เพิ่มนักกีฬาเข้าทีม"
          closeDisabled={createMutation.isPending}
          onClose={() => setCreateOpen(false)}
        >
          <form
            className="vs-stack"
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              createMutation.mutate({
                teamId: String(form.get('teamId') ?? ''),
                identifierType: String(form.get('identifierType') ?? 'student_code') as
                  'student_code' | 'national_id_last4' | 'employee_code',
                studentCode: String(form.get('studentCode') ?? ''),
                fullName: String(form.get('fullName') ?? ''),
              });
            }}
          >
            {createMutation.isError && <ErrorNotice error={createMutation.error} />}
            <FormField label={data.event.teamLabel}>
              <Select name="teamId" required defaultValue={data.teams[0]?.id ?? ''}>
                {data.teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="ประเภทเลขประจำตัว">
              <Select name="identifierType" defaultValue="student_code">
                <option value="student_code">รหัสนักศึกษา / นักเรียน</option>
                <option value="national_id_last4">เลขบัตรประชาชน 4 หลักท้าย</option>
                <option value="employee_code">รหัสบุคลากร</option>
              </Select>
            </FormField>
            <FormField label="รหัสประจำตัว">
              <Input name="studentCode" required maxLength={64} />
            </FormField>
            <FormField label="ชื่อ-นามสกุล">
              <Input name="fullName" required minLength={2} maxLength={255} />
            </FormField>
            <Notice>ยืนยันความยินยอมจัดเก็บข้อมูลตามนโยบาย PDPA ของงานกีฬา</Notice>
            <div className="vs-actions">
              <Button primary type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending ? 'กำลังบันทึก…' : 'บันทึกนักกีฬา'}
              </Button>
              <Button onClick={() => setCreateOpen(false)}>ยกเลิก</Button>
            </div>
          </form>
        </Dialog>
      )}

      {eidCard && <EidQrPreview card={eidCard} onClose={() => setEidCard(null)} />}
    </div>
  );
}
