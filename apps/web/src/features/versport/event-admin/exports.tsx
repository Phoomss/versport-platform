'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { BarChart3, Download, FileDown, FileSpreadsheet, FileText, RefreshCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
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
import { eventPath } from '../routes';
import { isReadonly } from './shell';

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

function ExportJobRow({
  job: initial,
  data,
  request,
}: {
  job: ExportJobResponseDto;
  data: ManagementData;
  request: AuthorizedRequestFn;
}) {
  const query = useQuery({
    queryKey: ['versport', 'private', 'manage', data.event.slug, 'exports', initial.jobId],
    initialData: initial,
    queryFn: () =>
      request((token) => tenantGetExportStatusApi(token, data.event.slug, initial.jobId)),
    retry: false,
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchInterval: (q) =>
      !q.state.error && ['queued', 'processing'].includes(q.state.data?.status ?? '')
        ? 3000
        : false,
  });
  const job = query.data;
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    setExpired(false);
    if (!job.downloadUrl) return;
    const remaining =
      query.dataUpdatedAt + Math.max(0, job.expiresInSeconds ?? 0) * 1000 - Date.now();
    if (remaining <= 0) {
      setExpired(true);
      return;
    }
    const timer = setTimeout(() => setExpired(true), remaining);
    return () => clearTimeout(timer);
  }, [job.downloadUrl, job.expiresInSeconds, query.dataUpdatedAt]);
  let downloadUrl: string | undefined;
  try {
    const url = new URL(job.downloadUrl ?? '');
    if (['https:', 'http:'].includes(url.protocol) && !url.username && !url.password)
      downloadUrl = url.href;
  } catch {
    /* The file does not have a usable download URL yet. */
  }
  return (
    <li className="grid min-w-0 gap-3 px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid min-w-0 gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <strong className="text-sm">รายงาน {job.format.toUpperCase()}</strong>
            <StatusDotBadge status={statusTones[job.status]}>
              {statusLabels[job.status]}
            </StatusDotBadge>
            {job.isDraft && <StatusDotBadge status="warning">ฉบับร่าง · DRAFT</StatusDotBadge>}
          </div>
          <p className="text-sm text-muted-foreground">
            {job.sportId
              ? (data.sports.find((s) => s.id === job.sportId)?.name ?? 'กีฬาที่เลือก')
              : 'ทุกชนิดกีฬาในงาน'}
          </p>
          <time className="text-xs text-muted-foreground" dateTime={job.createdAt}>
            {dateLabel(job.createdAt)} · {timeLabel(job.createdAt)} น.
          </time>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {job.status === 'completed' && !query.isError && downloadUrl && !expired && (
            <a
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
              href={downloadUrl}
              target="_blank"
              rel="noreferrer"
            >
              <Download size={16} aria-hidden="true" />
              ดาวน์โหลดไฟล์
            </a>
          )}
          <Button disabled={query.isFetching} onClick={() => void query.refetch()}>
            <RefreshCw size={16} aria-hidden="true" />
            {query.isFetching
              ? 'กำลังตรวจสอบ…'
              : job.status === 'completed'
                ? 'ขอลิงก์ดาวน์โหลดใหม่'
                : 'ตรวจสอบสถานะ'}
          </Button>
        </div>
      </div>
      {job.isDraft && (
        <p className="text-sm text-muted-foreground">
          ยังมีผลที่ไม่เป็นทางการในขอบเขตนี้ ไฟล์จึงมีลายน้ำฉบับร่างตามข้อมูลตอนขอสร้าง
        </p>
      )}
      {job.status === 'failed' && (
        <Notice kind="error">{job.error ?? 'สร้างไฟล์ไม่สำเร็จ กรุณาตรวจข้อมูลแล้วขอสร้างใหม่'}</Notice>
      )}
      {query.isError && (
        <div className="grid gap-2">
          <ErrorNotice error={query.error} />
          <p className="text-sm text-muted-foreground">
            หยุดติดตามอัตโนมัติชั่วคราว กดตรวจสอบสถานะเพื่อลองใหม่โดยไม่สร้างงานซ้ำ
          </p>
        </div>
      )}
      {job.status === 'completed' && expired && (
        <Notice kind="warning">ลิงก์ดาวน์โหลดหมดอายุแล้ว กดขอลิงก์ดาวน์โหลดใหม่</Notice>
      )}
      {job.status === 'completed' && !job.downloadUrl && (
        <Notice>งานเสร็จแล้วแต่ยังไม่มีลิงก์ดาวน์โหลด ลองตรวจสอบสถานะอีกครั้ง</Notice>
      )}
    </li>
  );
}

export function OfficialExports(props: { data: ManagementData; request: AuthorizedRequestFn }) {
  return <ExportsWorkspace key={props.data.event.slug} {...props} />;
}

function ExportsWorkspace({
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
  const requestLock = useRef(false);
  const readOnly = isReadonly(data.event);

  const requestMutation = useMutation({
    retry: false,
    onSettled: () => {
      requestLock.current = false;
    },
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

  return (
    <div className="grid content-start gap-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted-foreground">
          เลือกรูปแบบและขอบเขต → สั่งสร้างรายงาน → รอไฟล์พร้อม → ดาวน์โหลด
        </p>
        <Action href={eventPath(slug, '/manage/results')}>ตรวจผลการแข่งขัน</Action>
      </div>
      {readOnly && <Notice kind="warning">งานนี้เปิดให้อ่านอย่างเดียว ไม่สามารถขอสร้างรายงานใหม่ได้</Notice>}
      <TableCard className="p-5">
        <div className="grid content-start gap-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-foreground">ส่งออกผลการแข่งขันและเหรียญ</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                สร้างไฟล์เบื้องหลังโดยไม่ต้องเปิดหน้านี้ค้างเพื่อสร้างไฟล์ หากยังมีแมตช์ที่ยังไม่เป็นทางการ ระบบจะติดลายน้ำ
                DRAFT ให้อัตโนมัติ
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
          <div className="grid grid-cols-1 items-start gap-3 min-[601px]:grid-cols-2">
            <FormField label="รูปแบบไฟล์">
              <Select
                value={format}
                disabled={requestMutation.isPending || readOnly}
                onChange={(e) => setFormat(e.target.value === 'pdf' ? 'pdf' : 'xlsx')}
              >
                <option value="xlsx">Excel (.xlsx) — ตารางผลและเหรียญ</option>
                <option value="pdf">PDF (.pdf) — เอกสารสรุปทางการ</option>
              </Select>
            </FormField>
            <FormField label="ขอบเขตชนิดกีฬา">
              <Select
                value={sportId}
                disabled={requestMutation.isPending || readOnly}
                onChange={(e) => setSportId(e.target.value)}
              >
                <option value="">ทุกชนิดกีฬาในงาน</option>
                {data.sports.map((sport) => (
                  <option key={sport.id} value={sport.id}>
                    {sport.name}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
          <Notice>
            ขอบเขตที่เลือก:{' '}
            {sportId ? data.sports.find((s) => s.id === sportId)?.name : 'ทุกชนิดกีฬาในงาน'} ·{' '}
            {format === 'xlsx' ? 'Excel สำหรับนำข้อมูลไปใช้งานต่อ' : 'PDF สำหรับอ่านและพิมพ์เอกสาร'}
          </Notice>
          <div className="flex flex-wrap items-end gap-2 [&>*]:flex-[1_1_100%] min-[601px]:[&>*]:flex-[0_1_auto]">
            <Button
              primary
              disabled={requestMutation.isPending || readOnly}
              onClick={() => {
                if (!requestLock.current && !readOnly) {
                  requestLock.current = true;
                  requestMutation.mutate();
                }
              }}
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
          <h2 className="text-base font-bold text-foreground">รายการส่งออกในครั้งนี้</h2>
          <span className="text-xs font-medium text-muted-foreground">{jobs.length} รายการ</span>
        </div>
        <p className="border-b border-border px-5 py-3 text-sm text-muted-foreground">
          แสดงงานที่ขอสร้างระหว่างเปิดหน้านี้ รายการจะไม่ถูกเก็บไว้เมื่อออกจากหน้า ดาวน์โหลดไฟล์ที่พร้อมแล้วก่อนออก
        </p>
        {jobs.length ? (
          <ul className="divide-y divide-border">
            {jobs.map((job) => (
              <ExportJobRow key={job.jobId} job={job} data={data} request={request} />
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
