'use client';

import { buttonVariants } from '@/components/ui/button';
import { Input } from '../primitives';
import { ShadcnTextarea as Textarea } from '@/components/ui/textarea';

import { useMutation, useQuery } from '@tanstack/react-query';
import { Download, Scale, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import {
  tenantGetDisputeApi,
  tenantListDisputesApi,
  tenantReviewDisputeApi,
  tenantUploadDisputeAttachmentApi,
  type DisputeItemDto,
} from '../../../lib/api-event-admin-extended';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import { AdapterError, type ManagementData } from '../contracts';
import { validateDemoFile } from './assets';
import { EmptyPanel, StatusDotBadge, TableCard, TableFooter, TableToolbar } from '../control-ui';
import { Button, Dialog, FormField, Select, StatusChip } from '../primitives';
import { Action, dateLabel, ErrorNotice, Notice, timeLabel } from '../ui';
import { eventPath } from '../routes';
import { isReadonly } from './shell';

const disputeStatusLabels: Record<DisputeItemDto['status'], string> = {
  open: 'เปิดคำประท้วงใหม่',
  under_review: 'กำลังพิจารณา',
  upheld: 'เห็นชอบตามคำประท้วง',
  dismissed: 'ยกคำร้อง',
};

const disputeStatusTones: Record<
  DisputeItemDto['status'],
  'warning' | 'submitted' | 'live' | 'neutral'
> = {
  open: 'warning',
  under_review: 'submitted',
  upheld: 'live',
  dismissed: 'neutral',
};

export function DisputesManagement(props: {
  data: ManagementData;
  request: AuthorizedRequestFn;
  refresh: () => Promise<void>;
}) {
  return <DisputesWorkspace key={props.data.event.slug} {...props} />;
}

function DisputesWorkspace({
  data,
  request,
  refresh,
}: {
  data: ManagementData;
  request: AuthorizedRequestFn;
  refresh: () => Promise<void>;
}) {
  const slug = data.event.slug;
  const readOnly = isReadonly(data.event);
  const [statusFilter, setStatusFilter] = useState<'' | DisputeItemDto['status']>('');
  const [page, setPage] = useState(1);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [decisionStatus, setDecisionStatus] = useState<'under_review' | 'upheld' | 'dismissed'>(
    'under_review',
  );
  const [decisionNote, setDecisionNote] = useState('');
  const [feedback, setFeedback] = useState('');
  const [teamFilter, setTeamFilter] = useState('');
  const [matchFilter, setMatchFilter] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [discardClose, setDiscardClose] = useState(false);
  const lock = useRef(false);

  const listQuery = useQuery({
    queryKey: [
      'versport',
      'private',
      'manage',
      slug,
      'disputes',
      statusFilter,
      teamFilter,
      matchFilter,
      page,
    ],
    queryFn: () =>
      request((token) =>
        tenantListDisputesApi(token, slug, {
          ...(statusFilter ? { status: statusFilter } : {}),
          ...(teamFilter ? { teamId: teamFilter } : {}),
          ...(matchFilter ? { matchId: matchFilter } : {}),
          page,
          limit: 20,
        }),
      ),
  });

  const detailQuery = useQuery({
    queryKey: ['versport', 'private', 'manage', slug, 'disputes', 'detail', activeId],
    queryFn: () => request((token) => tenantGetDisputeApi(token, slug, activeId!)),
    enabled: Boolean(activeId),
  });

  const reviewMutation = useMutation({
    retry: false,
    onSettled: () => {
      lock.current = false;
    },
    mutationFn: () =>
      request((token) =>
        tenantReviewDisputeApi(token, slug, activeId!, {
          status: decisionStatus,
          decisionNote: decisionNote.trim() || undefined,
        }),
      ),
    onSuccess: async () => {
      setConfirm(false);
      setFeedback('บันทึกผลการพิจารณาคำประท้วงแล้ว');
      setDecisionNote('');
      await detailQuery.refetch();
      await listQuery.refetch();
      await refresh();
    },
  });

  const uploadMutation = useMutation({
    retry: false,
    onSettled: () => {
      lock.current = false;
    },
    mutationFn: async (file: File) => {
      if (file.size === 0 || file.size > 5 * 1024 * 1024)
        throw new AdapterError('VALIDATION', 'หลักฐานต้องมีข้อมูลและมีขนาดไม่เกิน 5 MB');
      if (!['image/png', 'image/jpeg', 'image/webp', 'application/pdf'].includes(file.type))
        throw new AdapterError('VALIDATION', 'รองรับหลักฐาน PNG, JPEG, WebP หรือ PDF เท่านั้น');
      await validateDemoFile(
        file,
        ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'],
        5 * 1024 * 1024,
      );
      return request((token) => tenantUploadDisputeAttachmentApi(token, slug, activeId!, file));
    },
    onSuccess: async () => {
      setFeedback('อัปโหลดไฟล์หลักฐานเพิ่มเติมแล้ว');
      await detailQuery.refetch();
    },
  });

  const result = listQuery.data;
  const detail = detailQuery.data;
  const needsNote = decisionStatus === 'upheld' || decisionStatus === 'dismissed';
  const busy = reviewMutation.isPending || uploadMutation.isPending;
  const writable = !readOnly && detail && ['open', 'under_review'].includes(detail.status);
  const closeDetail = () => {
    if (busy) return;
    if (writable && decisionNote.trim() !== (detail.decisionNote ?? '').trim())
      setDiscardClose(true);
    else setActiveId(null);
  };
  const review = () => {
    if (lock.current || busy || !writable || (needsNote && decisionNote.trim().length < 5)) return;
    lock.current = true;
    reviewMutation.mutate();
  };

  return (
    <div className="grid content-start gap-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted-foreground">
          เลือกคำร้อง → ตรวจแมตช์และหลักฐาน → บันทึกการพิจารณา คำร้องที่ปิดแล้วจะเปิดให้อ่านอย่างเดียว
        </p>
        <Action href={eventPath(slug, '/manage/results')}>ตรวจผลการแข่งขัน</Action>
      </div>
      {readOnly && <Notice kind="warning">งานนี้เปิดให้อ่านข้อมูลอย่างเดียว</Notice>}
      {feedback && <Notice kind="success">{feedback}</Notice>}

      <TableCard>
        <TableToolbar countText={result ? `แสดง ${result.pagination.total} รายการ` : undefined}>
          <Select
            aria-label="กรองตามสถานะคำประท้วง"
            className="w-auto min-w-[180px]"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as '' | DisputeItemDto['status']);
              setPage(1);
            }}
          >
            <option value="">สถานะคำประท้วง: ทั้งหมด</option>
            {Object.entries(disputeStatusLabels).map(([key, label]) => (
              <option key={key} value={key}>
                สถานะ: {label}
              </option>
            ))}
          </Select>
          <Select
            aria-label="กรองทีมผู้ยื่นคำร้อง"
            className="w-auto min-w-[160px]"
            value={teamFilter}
            onChange={(e) => {
              setTeamFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">ทุกทีม</option>
            {data.teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </Select>
          <Select
            aria-label="กรองแมตช์คำร้อง"
            className="w-auto min-w-[160px]"
            value={matchFilter}
            onChange={(e) => {
              setMatchFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">ทุกแมตช์</option>
            {data.matches.map((match) => (
              <option key={match.id} value={match.id}>
                {match.round} · #{match.matchNumber ?? match.id}
              </option>
            ))}
          </Select>
          {(statusFilter || teamFilter || matchFilter) && (
            <Button
              onClick={() => {
                setStatusFilter('');
                setTeamFilter('');
                setMatchFilter('');
                setPage(1);
              }}
            >
              ล้างตัวกรอง
            </Button>
          )}
        </TableToolbar>

        {listQuery.isPending && (
          <div className="p-5">
            <Notice>กำลังโหลดรายการคำประท้วง…</Notice>
          </div>
        )}
        {listQuery.isError && (
          <div className="p-5">
            <ErrorNotice error={listQuery.error} />
            <Button onClick={() => void listQuery.refetch()}>โหลดคำร้องอีกครั้ง</Button>
          </div>
        )}

        {result && !listQuery.isError && (
          <>
            {result.items.length ? (
              <ul className="divide-y divide-border">
                {result.items.map((item) => (
                  <li
                    key={item.id}
                    className="grid gap-2 px-5 py-4 transition-colors hover:bg-muted/20"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusDotBadge status={disputeStatusTones[item.status]}>
                          {disputeStatusLabels[item.status]}
                        </StatusDotBadge>
                        <strong className="text-sm font-semibold text-foreground">
                          {item.teamName ??
                            data.teams.find((t) => t.id === item.teamId)?.name ??
                            item.teamId}
                        </strong>
                      </div>
                      <time className="text-xs text-muted-foreground" dateTime={item.submittedAt}>
                        {dateLabel(item.submittedAt)} · {timeLabel(item.submittedAt)} น.
                      </time>
                    </div>
                    <p className="text-sm text-foreground">{item.reason}</p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Button
                        onClick={() => {
                          setActiveId(item.id);
                          setDecisionStatus('under_review');
                          setDecisionNote(item.decisionNote ?? '');
                          reviewMutation.reset();
                          uploadMutation.reset();
                          setConfirm(false);
                          setFeedback('');
                        }}
                      >
                        <Scale size={16} aria-hidden="true" />
                        {readOnly || ['upheld', 'dismissed'].includes(item.status)
                          ? 'ดูรายละเอียดคำร้อง'
                          : 'ตรวจสอบและพิจารณา'}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-5">
                <EmptyPanel
                  icon={Scale}
                  title={
                    statusFilter || teamFilter || matchFilter
                      ? 'ไม่พบคำร้องตามตัวกรอง'
                      : 'ไม่มีคำประท้วงผลการแข่งขันในงานนี้'
                  }
                  description="เมื่อผู้จัดการทีมยื่นคำประท้วงผลการแข่งขัน รายการจะปรากฏที่นี่เพื่อพิจารณา"
                />
              </div>
            )}

            <TableFooter
              page={result.pagination.page}
              totalPages={result.pagination.totalPages}
              totalItems={result.pagination.total}
              onPrev={() => setPage(page - 1)}
              onNext={() => setPage(page + 1)}
            />
          </>
        )}
      </TableCard>

      {activeId && (
        <Dialog title="รายละเอียดและพิจารณาคำประท้วง" closeDisabled={busy} onClose={closeDetail}>
          {detailQuery.isPending && <Notice>กำลังโหลดข้อมูลและหลักฐาน…</Notice>}
          {detailQuery.isError && <ErrorNotice error={detailQuery.error} />}
          {detailQuery.isError && (
            <Button onClick={() => void detailQuery.refetch()}>โหลดรายละเอียดอีกครั้ง</Button>
          )}
          {detail && !detailQuery.isError && (
            <div className="grid content-start gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusChip status={disputeStatusTones[detail.status]}>
                  {disputeStatusLabels[detail.status]}
                </StatusChip>
                <strong>
                  {detail.teamName ??
                    data.teams.find((t) => t.id === detail.teamId)?.name ??
                    detail.teamId}
                </strong>
              </div>
              <p className="text-sm text-muted-foreground">แมตช์: {detail.matchId}</p>
              <Action
                href={eventPath(slug, `/manage/results/${encodeURIComponent(detail.matchId)}`)}
              >
                เปิดผลแมตช์ที่เกี่ยวข้อง
              </Action>
              <p>{detail.reason}</p>

              <h3>ไฟล์หลักฐาน ({detail.attachments.length})</h3>
              <Button
                disabled={busy || detailQuery.isFetching}
                onClick={() => void detailQuery.refetch()}
              >
                โหลดข้อมูลและลิงก์หลักฐานล่าสุด
              </Button>
              {detail.resolvedAt && (
                <p className="text-sm text-muted-foreground">
                  ปิดคำร้องเมื่อ {dateLabel(detail.resolvedAt)} · {timeLabel(detail.resolvedAt)}
                </p>
              )}
              {detail.attachments.length ? (
                <ul className="grid content-start gap-3">
                  {detail.attachments.map((att) => (
                    <li key={att.id} className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
                      {att.downloadSignedUrl ? (
                        <a
                          className={buttonVariants({ variant: 'outline' })}
                          href={att.downloadSignedUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Download size={15} aria-hidden="true" />
                          {att.mimeType} ({Math.ceil(att.fileSizeBytes / 1024)} KB)
                        </a>
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          ยังเปิดหลักฐานไม่ได้ กรุณาโหลดรายละเอียดอีกครั้ง
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">ยังไม่มีไฟล์หลักฐานแนบ</p>
              )}

              {!readOnly && (detail.status === 'open' || detail.status === 'under_review') && (
                <>
                  <FormField label="แนบไฟล์หลักฐานเพิ่มเติม">
                    <Input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,application/pdf"
                      disabled={busy}
                      onChange={(e) => {
                        const file = e.currentTarget.files?.[0];
                        if (file && !lock.current && writable) {
                          lock.current = true;
                          uploadMutation.mutate(file);
                        }
                        e.currentTarget.value = '';
                      }}
                    />
                  </FormField>
                  <p className="text-sm text-muted-foreground">
                    PNG, JPEG, WebP หรือ PDF ไม่เกิน 5 MB ต่อไฟล์
                  </p>
                  {uploadMutation.isError && <ErrorNotice error={uploadMutation.error} />}
                  {uploadMutation.isPending && (
                    <Notice>
                      <Upload size={15} aria-hidden="true" /> กำลังอัปโหลดไฟล์…
                    </Notice>
                  )}

                  <form
                    className="grid content-start gap-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (needsNote && decisionNote.trim().length < 5) return;
                      if (needsNote) setConfirm(true);
                      else review();
                    }}
                  >
                    {reviewMutation.isError && <ErrorNotice error={reviewMutation.error} />}
                    <FormField label="ผลการพิจารณา">
                      <Select
                        disabled={busy}
                        value={decisionStatus}
                        onChange={(e) =>
                          setDecisionStatus(
                            e.target.value as 'under_review' | 'upheld' | 'dismissed',
                          )
                        }
                      >
                        <option value="under_review">รับเรื่องไว้พิจารณา (Under Review)</option>
                        <option value="upheld">เห็นชอบตามคำประท้วง (Upheld)</option>
                        <option value="dismissed">ยกคำร้อง (Dismissed)</option>
                      </Select>
                    </FormField>
                    <FormField
                      label={
                        needsNote
                          ? 'หมายเหตุคำตัดสิน (บังคับอย่างน้อย 5 ตัวอักษร)'
                          : 'หมายเหตุเพิ่มเติม (ไม่บังคับ)'
                      }
                    >
                      <Textarea
                        rows={3}
                        required={needsNote}
                        minLength={needsNote ? 5 : undefined}
                        maxLength={2000}
                        value={decisionNote}
                        disabled={busy}
                        onChange={(e) => setDecisionNote(e.target.value)}
                      />
                    </FormField>
                    <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
                      <Button
                        primary
                        type="submit"
                        disabled={busy || (needsNote && decisionNote.trim().length < 5)}
                      >
                        {reviewMutation.isPending ? 'กำลังบันทึก…' : 'บันทึกคำพิจารณา'}
                      </Button>
                      <Button disabled={busy} onClick={closeDetail}>
                        ปิด
                      </Button>
                    </div>
                  </form>
                </>
              )}

              {detail.decisionNote &&
                (detail.status === 'upheld' || detail.status === 'dismissed') && (
                  <Notice kind="neutral">คำตัดสิน: {detail.decisionNote}</Notice>
                )}
            </div>
          )}
        </Dialog>
      )}
      {confirm && writable && (
        <Dialog title="ยืนยันปิดคำร้อง" closeDisabled={busy} onClose={() => setConfirm(false)}>
          <div className="grid gap-4">
            <p className="font-semibold">{disputeStatusLabels[decisionStatus]}</p>
            <p className="whitespace-pre-wrap break-words">{decisionNote.trim()}</p>
            <Notice kind="warning">
              เมื่อปิดคำร้องแล้วจะพิจารณาซ้ำหรือแนบหลักฐานเพิ่มไม่ได้ การเห็นชอบคำร้องไม่ได้แก้คะแนนแมตช์ให้อัตโนมัติ
            </Notice>
            {reviewMutation.isError && <ErrorNotice error={reviewMutation.error} />}
            <div className="flex flex-wrap gap-2">
              <Button primary disabled={busy} onClick={review}>
                {busy ? 'กำลังบันทึก…' : 'ยืนยันคำตัดสิน'}
              </Button>
              <Button disabled={busy} onClick={() => setConfirm(false)}>
                กลับไปตรวจคำร้อง
              </Button>
            </div>
          </div>
        </Dialog>
      )}
      {discardClose && (
        <Dialog title="ยังไม่ได้บันทึกหมายเหตุ" onClose={() => setDiscardClose(false)}>
          <p>หมายเหตุที่ยังไม่บันทึกจะหายไปเมื่อปิดคำร้อง</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setDiscardClose(false)}>แก้ไขต่อ</Button>
            <Button
              onClick={() => {
                setDiscardClose(false);
                setActiveId(null);
              }}
            >
              ทิ้งการแก้ไข
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
