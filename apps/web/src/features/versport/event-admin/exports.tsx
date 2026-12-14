'use client';

import { useMutation } from '@tanstack/react-query';
import { Download, FileSpreadsheet, FileText, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  tenantGetExportStatusApi,
  tenantRequestExportApi,
  type ExportJobResponseDto,
} from '../../../lib/api-event-admin-extended';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import type { ManagementData } from '../contracts';
import { Button, FormField, Select, StatusChip } from '../primitives';
import { dateLabel, Empty, ErrorNotice, Notice, timeLabel } from '../ui';

const statusLabels: Record<ExportJobResponseDto['status'], string> = {
  queued: 'อยู่ในคิว',
  processing: 'กำลังสร้างไฟล์',
  completed: 'พร้อมดาวน์โหลด',
  failed: 'ไม่สำเร็จ',
};

const statusTones: Record<ExportJobResponseDto['status'], 'neutral' | 'warning' | 'live' | 'danger'> =
  {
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
      <section className="vs-card vs-stack">
        <h2>สร้างรายงานทางการ (Official Export)</h2>
        <p className="vs-muted">
          ระบบจะสร้างไฟล์ผ่าน Worker แบบเบื้องหลัง หากยังมีแมตช์ที่ยังไม่เป็นทางการ ระบบจะติดลายน้ำ
          DRAFT ให้อัตโนมัติ
        </p>
        {requestMutation.isError && <ErrorNotice error={requestMutation.error} />}
        <div className="vs-form-grid vs-ea-form-grid">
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
        <div className="vs-actions vs-ea-actions">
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
      </section>

      <section className="vs-card vs-stack">
        <h2>รายการส่งออกล่าสุด</h2>
        {jobs.length ? (
          <ul className="vs-audit-list">
            {jobs.map((job) => (
              <li key={job.jobId} className="vs-audit-item">
                <div className="vs-audit-head">
                  <div className="vs-audit-title">
                    <strong>รายงาน {job.format.toUpperCase()}</strong>
                    <StatusChip status={statusTones[job.status]}>
                      {statusLabels[job.status]}
                    </StatusChip>
                    {job.isDraft && <StatusChip status="warning">DRAFT</StatusChip>}
                  </div>
                  <time className="vs-muted" dateTime={job.createdAt}>
                    {dateLabel(job.createdAt)} · {timeLabel(job.createdAt)} น.
                  </time>
                </div>
                {job.sportId && (
                  <p className="vs-muted">
                    กีฬา: {data.sports.find((s) => s.id === job.sportId)?.name ?? job.sportId}
                  </p>
                )}
                {job.error && <Notice kind="error">{job.error}</Notice>}
                <div className="vs-actions">
                  {job.downloadUrl && (
                    <a
                      className="vs-button vs-primary"
                      href={job.downloadUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Download size={16} aria-hidden="true" />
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
          <Empty>ยังไม่มีคำขอส่งออกในเซสชันนี้ เลือกรูปแบบด้านบนเพื่อสร้างไฟล์</Empty>
        )}
      </section>
    </div>
  );
}
