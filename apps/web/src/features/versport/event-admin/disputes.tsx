'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { Download, Scale, Upload } from 'lucide-react';
import { useState } from 'react';
import {
  tenantGetDisputeApi,
  tenantListDisputesApi,
  tenantReviewDisputeApi,
  tenantUploadDisputeAttachmentApi,
  type DisputeItemDto,
} from '../../../lib/api-event-admin-extended';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import type { ManagementData } from '../contracts';
import {
  EmptyPanel,
  StatusDotBadge,
  TableCard,
  TableFooter,
  TableToolbar,
} from '../control-ui';
import { Button, Dialog, FormField, Select, StatusChip } from '../primitives';
import { dateLabel, ErrorNotice, Notice, timeLabel } from '../ui';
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

export function DisputesManagement({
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

  const listQuery = useQuery({
    queryKey: ['versport', 'private', 'manage', slug, 'disputes', statusFilter, page],
    queryFn: () =>
      request((token) =>
        tenantListDisputesApi(token, slug, {
          ...(statusFilter ? { status: statusFilter } : {}),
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
    mutationFn: () =>
      request((token) =>
        tenantReviewDisputeApi(token, slug, activeId!, {
          status: decisionStatus,
          decisionNote: decisionNote.trim() || undefined,
        }),
      ),
    onSuccess: async () => {
      setFeedback('บันทึกผลการพิจารณาคำประท้วงแล้ว');
      setDecisionNote('');
      await detailQuery.refetch();
      await listQuery.refetch();
      await refresh();
    },
  });

  const uploadMutation = useMutation({
    mutationFn: (file: File) =>
      request((token) => tenantUploadDisputeAttachmentApi(token, slug, activeId!, file)),
    onSuccess: async () => {
      setFeedback('อัปโหลดไฟล์หลักฐานเพิ่มเติมแล้ว');
      await detailQuery.refetch();
    },
  });

  const result = listQuery.data;
  const detail = detailQuery.data;
  const needsNote = decisionStatus === 'upheld' || decisionStatus === 'dismissed';

  return (
    <div className="vs-stack">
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
        </TableToolbar>

        {listQuery.isPending && (
          <div className="p-5">
            <Notice>กำลังโหลดรายการคำประท้วง…</Notice>
          </div>
        )}
        {listQuery.isError && (
          <div className="p-5">
            <ErrorNotice error={listQuery.error} />
          </div>
        )}

        {result && (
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
                          setDecisionStatus(
                            item.status === 'open' ? 'under_review' : 'upheld',
                          );
                          setDecisionNote(item.decisionNote ?? '');
                          reviewMutation.reset();
                        }}
                      >
                        <Scale size={16} aria-hidden="true" />
                        ตรวจสอบและพิจารณา
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-5">
                <EmptyPanel
                  icon={Scale}
                  title="ไม่มีคำประท้วงผลการแข่งขันในงานนี้"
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
        <Dialog title="รายละเอียดและพิจารณาคำประท้วง" onClose={() => setActiveId(null)}>
          {detailQuery.isPending && <Notice>กำลังโหลดข้อมูลและหลักฐาน…</Notice>}
          {detailQuery.isError && <ErrorNotice error={detailQuery.error} />}
          {detail && (
            <div className="vs-stack">
              <div className="vs-audit-title">
                <StatusChip status={disputeStatusTones[detail.status]}>
                  {disputeStatusLabels[detail.status]}
                </StatusChip>
                <strong>
                  {detail.teamName ??
                    data.teams.find((t) => t.id === detail.teamId)?.name ??
                    detail.teamId}
                </strong>
              </div>
              <p className="vs-muted">แมตช์: {detail.matchId}</p>
              <p>{detail.reason}</p>

              <h3>ไฟล์หลักฐาน ({detail.attachments.length})</h3>
              {detail.attachments.length ? (
                <ul className="vs-stack">
                  {detail.attachments.map((att) => (
                    <li key={att.id} className="vs-actions">
                      {att.downloadSignedUrl ? (
                        <a
                          className="vs-button"
                          href={att.downloadSignedUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Download size={15} aria-hidden="true" />
                          {att.mimeType} ({Math.ceil(att.fileSizeBytes / 1024)} KB)
                        </a>
                      ) : (
                        <span className="vs-muted">{att.fileKey}</span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="vs-muted">ยังไม่มีไฟล์หลักฐานแนบ</p>
              )}

              {!readOnly &&
                (detail.status === 'open' || detail.status === 'under_review') && (
                  <>
                    <FormField label="แนบไฟล์หลักฐานเพิ่มเติม">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,application/pdf"
                        disabled={uploadMutation.isPending}
                        onChange={(e) => {
                          const file = e.currentTarget.files?.[0];
                          if (file) uploadMutation.mutate(file);
                          e.currentTarget.value = '';
                        }}
                      />
                    </FormField>
                    {uploadMutation.isPending && (
                      <Notice>
                        <Upload size={15} aria-hidden="true" /> กำลังอัปโหลดไฟล์…
                      </Notice>
                    )}

                    <form
                      className="vs-stack"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (needsNote && decisionNote.trim().length < 5) return;
                        reviewMutation.mutate();
                      }}
                    >
                      {reviewMutation.isError && <ErrorNotice error={reviewMutation.error} />}
                      <FormField label="ผลการพิจารณา">
                        <Select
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
                        <textarea
                          rows={3}
                          required={needsNote}
                          minLength={needsNote ? 5 : undefined}
                          maxLength={2000}
                          value={decisionNote}
                          onChange={(e) => setDecisionNote(e.target.value)}
                        />
                      </FormField>
                      <div className="vs-actions">
                        <Button
                          primary
                          type="submit"
                          disabled={
                            reviewMutation.isPending || (needsNote && decisionNote.trim().length < 5)
                          }
                        >
                          {reviewMutation.isPending ? 'กำลังบันทึก…' : 'บันทึกคำพิจารณา'}
                        </Button>
                        <Button onClick={() => setActiveId(null)}>ปิด</Button>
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
    </div>
  );
}
