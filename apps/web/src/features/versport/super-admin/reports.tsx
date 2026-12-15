'use client';

import Link from 'next/link';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Building2, CheckCircle2, Download, Settings, Trophy, Users } from 'lucide-react';
import { useState } from 'react';
import {
  EmptyPanel,
  StatStrip,
  StatusDotBadge,
  TableCard,
  TableToolbar,
} from '../control-ui';
import { Button, Input, Select } from '../primitives';
import { eventPath as tenantEventPath, type ScreenRoute } from '../routes';
import { dateLabel, ErrorNotice, Notice } from '../ui';
import type { EventStatus, SuperAdminAdapter } from './contracts';
import { PlatformLayout } from './shell';

const statusLabels: Record<EventStatus, string> = {
  draft: 'Draft',
  pending: 'Pending',
  active: 'Active',
  suspended: 'Suspended',
  archived: 'Archived',
};

const statusTones: Record<EventStatus, 'neutral' | 'warning' | 'live' | 'danger' | 'finished'> = {
  draft: 'neutral',
  pending: 'warning',
  active: 'live',
  suspended: 'danger',
  archived: 'finished',
};

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function PlatformReportsWorkspace({
  route,
  adapter,
}: {
  route: ScreenRoute;
  adapter: SuperAdminAdapter;
}) {
  const [year, setYear] = useState('');
  const [status, setStatus] = useState<EventStatus | ''>('');
  const [notice, setNotice] = useState('');

  const parsedYear = year.trim() ? Number(year.trim()) : undefined;
  const validYear =
    parsedYear !== undefined && Number.isInteger(parsedYear) && parsedYear >= 2000 && parsedYear <= 2100
      ? parsedYear
      : undefined;

  const reportQuery = useQuery({
    queryKey: ['versport', 'private', 'super-admin', 'reports', validYear ?? 'all', status || 'all'],
    queryFn: () =>
      adapter.getOverviewReport!({
        ...(validYear ? { year: validYear } : {}),
        ...(status ? { status } : {}),
      }),
    enabled: Boolean(adapter.getOverviewReport),
  });

  const exportMutation = useMutation({
    mutationFn: async (format: 'csv' | 'json') => {
      if (!adapter.exportOverviewReport) {
        throw new Error('ฟีเจอร์ส่งออกรายงานยังไม่เปิดใช้งาน');
      }
      return adapter.exportOverviewReport({
        ...(validYear ? { year: validYear } : {}),
        ...(status ? { status } : {}),
        format,
      });
    },
    onSuccess: ({ blob, filename }) => {
      triggerBlobDownload(blob, filename);
      setNotice(`ดาวน์โหลดรายงาน ${filename} เรียบร้อยแล้ว`);
    },
  });

  if (!adapter.getOverviewReport) {
    return (
      <PlatformLayout route={route} heading="รายงานแพลตฟอร์ม" subtitle="สถิติภาพรวมทุกสถาบัน">
        <Notice>รายงานภาพรวมรองรับเฉพาะโหมดเชื่อมต่อระบบจริง</Notice>
      </PlatformLayout>
    );
  }

  const report = reportQuery.data;

  return (
    <PlatformLayout
      route={route}
      heading="รายงานแพลตฟอร์ม"
      subtitle="ภาพรวมสถิติการแข่งขันข้ามสถาบัน (Zero PII) และส่งออกไฟล์ CSV / JSON"
      headerActions={
        <>
          <Button
            disabled={exportMutation.isPending}
            onClick={() => {
              setNotice('');
              exportMutation.mutate('json');
            }}
          >
            <Download size={16} aria-hidden="true" />
            ส่งออก JSON
          </Button>
          <Button
            primary
            className="vs-btn-dark"
            disabled={exportMutation.isPending}
            onClick={() => {
              setNotice('');
              exportMutation.mutate('csv');
            }}
          >
            <Download size={16} aria-hidden="true" />
            {exportMutation.isPending ? 'กำลังส่งออก…' : 'ส่งออก CSV'}
          </Button>
        </>
      }
    >
      {notice && <Notice kind="success">{notice}</Notice>}
      {exportMutation.isError && <ErrorNotice error={exportMutation.error} />}
      {reportQuery.isPending && <Notice>กำลังคำนวณข้อมูลรายงาน…</Notice>}
      {reportQuery.isError && <ErrorNotice error={reportQuery.error} />}

      {report && (
        <>
          <StatStrip
            label="สรุปสถิติแพลตฟอร์ม"
            items={[
              {
                key: 'events',
                label: 'งานกีฬาทั้งหมด',
                value: report.totals.totalEvents,
                caption: `${report.totals.totalInstitutions} สถาบัน`,
                icon: Trophy,
                tone: 'default',
              },
              {
                key: 'teams',
                label: 'ทีมและนักกีฬา',
                value: report.totals.totalTeams,
                caption: `นักกีฬา ${report.totals.totalAthletes} คน`,
                icon: Users,
                tone: 'default',
              },
              {
                key: 'matches',
                label: 'แมตช์ผลทางการ',
                value: `${report.totals.officialMatches} / ${report.totals.totalMatches}`,
                caption: `ความคืบหน้า ${report.totals.completionRatePercent}%`,
                icon: CheckCircle2,
                tone: 'live',
              },
              {
                key: 'status',
                label: 'แยกตามสถานะงาน',
                value: `${report.totals.byStatus.active} Active`,
                caption: `Draft ${report.totals.byStatus.draft} · Archived ${report.totals.byStatus.archived}`,
                icon: Building2,
                tone: 'finished',
              },
            ]}
          />

          <TableCard>
            <TableToolbar
              countText={`อัปเดตเมื่อ ${dateLabel(report.generatedAt, 'long')} · ${report.events.length} รายการ`}
            >
              <Input
                type="number"
                aria-label="กรองตามปี ค.ศ. (2000–2100)"
                min={2000}
                max={2100}
                placeholder="กรองตามปี ค.ศ. (เช่น 2026)"
                className="w-full sm:w-56"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
              <Select
                aria-label="สถานะงานกีฬา"
                className="w-auto min-w-[160px]"
                value={status}
                onChange={(e) => setStatus(e.target.value as EventStatus | '')}
              >
                <option value="">สถานะ: ทั้งหมด</option>
                {Object.entries(statusLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    สถานะ: {label}
                  </option>
                ))}
              </Select>
            </TableToolbar>

            {report.events.length ? (
              <div className="vs-sa-records">
                <div
                  className="vs-sa-record vs-sa-columns border-b border-border bg-muted/30 px-5 py-3 text-xs font-semibold text-muted-foreground"
                  aria-hidden="true"
                >
                  <span>งานกีฬา / สถาบัน</span>
                  <span>ทีม / นักกีฬา / แมตช์</span>
                  <span>สถานะ / คืบหน้า</span>
                  <span className="text-right">การดำเนินการ</span>
                </div>
                <ul className="divide-y divide-border">
                  {report.events.map((row) => (
                    <li
                      key={row.eventId}
                      className="vs-sa-record px-5 py-4 transition-colors hover:bg-muted/20"
                    >
                      <div>
                        <strong className="text-[0.94rem] font-semibold text-foreground">
                          {row.name}
                        </strong>
                        <small className="text-xs text-muted-foreground">
                          {row.institutionName} · {row.slug}
                        </small>
                      </div>
                      <div>
                        <span className="text-sm text-foreground">
                          ทีม {row.teamsCount} · นักกีฬา {row.athletesCount}
                        </span>
                        <small className="text-xs text-muted-foreground">
                          แมตช์ทางการ {row.officialMatchesCount} / {row.matchesCount}
                        </small>
                      </div>
                      <div className="grid justify-items-start gap-1">
                        <StatusDotBadge status={statusTones[row.status]}>
                          {statusLabels[row.status]}
                        </StatusDotBadge>
                        <small className="text-xs text-muted-foreground">
                          {row.progressPercent}% เสร็จสิ้น
                        </small>
                      </div>
                      <div className="vs-sa-row-actions sm:justify-end">
                        <Link
                          className="inline-flex min-h-[38px] items-center rounded-lg px-2.5 text-sm font-medium text-foreground/85 transition-colors hover:bg-muted/60 hover:text-foreground"
                          href={`/super-admin/events/${encodeURIComponent(row.eventId)}`}
                        >
                          ดูรายละเอียด
                        </Link>
                        <Link
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-accent/70"
                          href={tenantEventPath(row.slug, '/manage')}
                        >
                          <Settings size={14} aria-hidden="true" />
                          จัดการ
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="p-5">
                <EmptyPanel
                  icon={Trophy}
                  title="ไม่พบข้อมูลงานกีฬาตามตัวกรอง"
                  description="ลองเลือกปีหรือสถานะอื่นเพื่อดูสรุปสถิติ"
                />
              </div>
            )}
          </TableCard>
        </>
      )}
    </PlatformLayout>
  );
}
