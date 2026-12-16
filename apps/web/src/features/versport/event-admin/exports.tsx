'use client';

import { useMutation } from '@tanstack/react-query';
import { BarChart3, Download, FileDown, FileSpreadsheet, FileText, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  tenantGetExportStatusApi,
  tenantRequestExportApi,
  type ExportJobResponseDto,
} from '../../../lib/api-event-admin-extended';
import { useAuth } from '../auth/provider';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import type { ManagementData } from '../contracts';
import { EmptyPanel, StatusDotBadge, TableCard } from '../control-ui';
import { Button, FormField, Select } from '../primitives';
import { Action, dateLabel, ErrorNotice, Notice, timeLabel } from '../ui';

const statusLabels: Record<ExportJobResponseDto['status'], string> = {
  queued: 'อยู่ในคิว',
  processing: 'กำลังสร้างไฟล์',
  completed: 'พร้อมดาวน์โหลด',
  failed: 'ไม่สำเร็จ',
};

const statusTones: Record<
  ExportJobResponseDto['status'],
  'neutral' | 'warning' | 'live' | 'danger'
> = {
  queued: 'neutral',
  processing: 'warning',
  completed: 'live',
  failed: 'danger',
};

export function OfficialExports({
  data,
  request,
}: {
  data: ManagementData;
  request: AuthorizedRequestFn;
}) {
  const { profile } = useAuth();
  const slug = data.event.slug;
  const [format, setFormat] = useState<'xlsx' | 'pdf'>('xlsx');
  const [sportId, setSportId] = useState('');
  const [jobs, setJobs] = useState<ExportJobResponseDto[]>([]);

  const requestMutation = useMutation({
    mutationFn: () =>
      request((token) =>
        tenantRequestExportApi(token, slug, {
          format,
          ...(sportId ? { sportId } : {}),
        }),
      ),
    onSuccess: (job) => {
      setJobs((prev) => [job, ...prev.filter((item) => item.jobId !== job.jobId)]);
    },
  });

  const refreshJob = async (jobId: string) => {
    const updated = await request((token) => tenantGetExportStatusApi(token, slug, jobId));
    setJobs((prev) => prev.map((item) => (item.jobId === jobId ? updated : item)));
  };

  // Auto-poll queued/processing jobs every 3 seconds
  const hasActiveJobs = jobs.some((j) => j.status === 'queued' || j.status === 'processing');
  useEffect(() => {
    if (!hasActiveJobs) return;
    const timer = setInterval(() => {
      for (const job of jobs) {
        if (job.status === 'queued' || job.status === 'processing') {
          void refreshJob(job.jobId).catch(() => {});
        }
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [hasActiveJobs, jobs]);

  return (
    <div className="vs-stack">
      <TableCard className="p-5">
        <div className="vs-stack">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-foreground">
                สร้างรายงานทางการ (Official Export)
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                ระบบจะสร้างไฟล์ผ่าน Worker แบบเบื้องหลัง หากยังมีแมตช์ที่ยังไม่เป็นทางการ ระบบจะติดลายน้ำ DRAFT
                ให้อัตโนมัติ
              </p>
            </div>
            {profile?.isSuperAdmin && (
              <Action href="/super-admin/reports">
                <BarChart3 size={15} aria-hidden="true" />
                รายงานรวมแพลตฟอร์ม
              </Action>
            )}
          </div>
          {requestMutation.isError && <ErrorNotice error={requestMutation.error} />}
          <div className="vs-form-grid vs-ea-form-grid grid !grid-cols-1 min-[601px]:!grid-cols-2">
            <FormField label="รูปแบบไฟล์">
              <Select
                value={format}
                onChange={(e) => setFormat(e.target.value === 'pdf' ? 'pdf' : 'xlsx')}
              >
                <option value="xlsx">Excel (.xlsx) — ตารางผลและเหรียญ</option>
                <option value="pdf">PDF (.pdf) — เอกสารสรุปทางการ</option>
              </Select>
            </FormField>
            <FormField label="ขอบเขตชนิดกีฬา">
              <Select value={sportId} onChange={(e) => setSportId(e.target.value)}>
                <option value="">ทุกชนิดกีฬาในงาน</option>
                {data.sports.map((sport) => (
                  <option key={sport.id} value={sport.id}>
                    {sport.name}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
          <div className="vs-actions vs-ea-actions [&>*]:flex-[1_1_100%] min-[601px]:[&>*]:flex-[0_1_auto]">
            <Button
              primary
              disabled={requestMutation.isPending}
              onClick={() => requestMutation.mutate()}
            >
              {format === 'xlsx' ? (
                <FileSpreadsheet size={17} aria-hidden="true" />
              ) : (
                <FileText size={17} aria-hidden="true" />
              )}
              {requestMutation.isPending ? 'กำลังส่งคำขอ…' : `สั่งสร้างรายงาน ${format.toUpperCase()}`}
            </Button>
          </div>
        </div>
      </TableCard>

      <TableCard>
        <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-3.5">
          <h2 className="text-base font-bold text-foreground">รายการส่งออกล่าสุด</h2>
          <span className="text-xs font-medium text-muted-foreground">{jobs.length} รายการ</span>
        </div>
        {jobs.length ? (
          <ul className="divide-y divide-border">
            {jobs.map((job) => (
              <li
                key={job.jobId}
                className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-muted/25 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-sm font-semibold text-foreground">
                      รายงาน {job.format.toUpperCase()}
                    </strong>
                    <StatusDotBadge status={statusTones[job.status]}>
                      {statusLabels[job.status]}
                    </StatusDotBadge>
                    {job.isDraft && <StatusDotBadge status="warning">DRAFT</StatusDotBadge>}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <time dateTime={job.createdAt}>
                      {dateLabel(job.createdAt)} · {timeLabel(job.createdAt)} น.
                    </time>
                    {job.sportId && (
                      <span>
                        กีฬา: {data.sports.find((s) => s.id === job.sportId)?.name ?? job.sportId}
                      </span>
                    )}
                  </div>
                  {job.error && <Notice kind="error">{job.error}</Notice>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {job.downloadUrl && (
                    <a
                      className="vs-button vs-primary inline-flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-semibold"
                      href={job.downloadUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Download size={15} aria-hidden="true" />
                      ดาวน์โหลดไฟล์
                    </a>
                  )}
                  <Button onClick={() => void refreshJob(job.jobId)}>
                    <RefreshCw size={15} aria-hidden="true" />
                    ตรวจสอบสถานะ
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-5">
            <EmptyPanel
              icon={FileDown}
              title="ยังไม่มีคำขอส่งออกในเซสชันนี้"
              description="เลือกรูปแบบไฟล์ Excel หรือ PDF ด้านบนแล้วกดสั่งสร้างรายงานทางการ"
            />
          </div>
        )}
      </TableCard>
    </div>
  );
}
