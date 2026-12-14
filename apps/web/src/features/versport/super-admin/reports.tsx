'use client';

import Link from 'next/link';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Building2, CheckCircle2, Download, Trophy, Users } from 'lucide-react';
import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button, FormField, Input, Select, StatusChip } from '../primitives';
import { eventPath as tenantEventPath, type ScreenRoute } from '../routes';
import { dateLabel, Empty, ErrorNotice, Notice } from '../ui';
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
    >
      {notice && <Notice kind="success">{notice}</Notice>}
      {exportMutation.isError && <ErrorNotice error={exportMutation.error} />}

      <Card>
        <CardContent className="p-5">
          <div className="vs-sa-filters">
            <FormField label="กรองตามปี ค.ศ. (2000–2100)">
              <Input
                type="number"
                min={2000}
                max={2100}
                placeholder="ทุกปี (เช่น 2026)"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </FormField>
            <FormField label="สถานะงานกีฬา">
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value as EventStatus | '')}
              >
                <option value="">ทุกสถานะ</option>
                {Object.entries(statusLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </Select>
            </FormField>
            <div className="vs-actions">
              <Button
                primary
                disabled={exportMutation.isPending}
                onClick={() => {
                  setNotice('');
                  exportMutation.mutate('csv');
                }}
              >
                <Download size={17} aria-hidden="true" />
                {exportMutation.isPending ? 'กำลังส่งออก…' : 'ส่งออก CSV'}
              </Button>
              <Button
                disabled={exportMutation.isPending}
                onClick={() => {
                  setNotice('');
                  exportMutation.mutate('json');
                }}
              >
                <Download size={17} aria-hidden="true" />
                ส่งออก JSON
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {reportQuery.isPending && <Notice>กำลังคำนวณข้อมูลรายงาน…</Notice>}
      {reportQuery.isError && <ErrorNotice error={reportQuery.error} />}

      {report && (
        <>
          <div className="vs-kpi-strip" role="group" aria-label="สรุปสถิติแพลตฟอร์ม">
            <div className="vs-kpi-card vs-kpi-static" data-tone="all">
              <span className="vs-kpi-head">
                <span>งานกีฬาทั้งหมด</span>
                <Trophy size={18} aria-hidden="true" />
              </span>
              <strong>{report.totals.totalEvents}</strong>
              <small>{report.totals.totalInstitutions} สถาบัน</small>
            </div>
            <div className="vs-kpi-card vs-kpi-static" data-tone="all">
              <span className="vs-kpi-head">
                <span>ทีมและนักกีฬา</span>
                <Users size={18} aria-hidden="true" />
              </span>
              <strong>{report.totals.totalTeams}</strong>
              <small>นักกีฬา {report.totals.totalAthletes} คน</small>
            </div>
            <div className="vs-kpi-card vs-kpi-static" data-tone="live">
              <span className="vs-kpi-head">
                <span>แมตช์ผลทางการ</span>
                <CheckCircle2 size={18} aria-hidden="true" />
              </span>
              <strong>
                {report.totals.officialMatches} / {report.totals.totalMatches}
              </strong>
              <small>ความคืบหน้า {report.totals.completionRatePercent}%</small>
            </div>
            <div className="vs-kpi-card vs-kpi-static" data-tone="finished">
              <span className="vs-kpi-head">
                <span>แยกตามสถานะงาน</span>
                <Building2 size={18} aria-hidden="true" />
              </span>
              <strong>{report.totals.byStatus.active} Active</strong>
              <small>
                Draft {report.totals.byStatus.draft} · Archived {report.totals.byStatus.archived}
              </small>
            </div>
          </div>

          <Card>
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
              <CardTitle>ความคืบหน้ารายงานกีฬา</CardTitle>
              <CardDescription>อัปเดตเมื่อ {dateLabel(report.generatedAt, 'long')}</CardDescription>
            </CardHeader>
            <CardContent>
            {report.events.length ? (
              <div className="vs-sa-records">
                <div className="vs-sa-record vs-sa-columns" aria-hidden="true">
                  <span>งานกีฬา / สถาบัน</span>
                  <span>ทีม / นักกีฬา / แมตช์</span>
                  <span>สถานะ / คืบหน้า</span>
                  <span>การดำเนินการ</span>
                </div>
                <ul>
                  {report.events.map((row) => (
                    <li key={row.eventId} className="vs-sa-record">
                      <div>
                        <strong>{row.name}</strong>
                        <small>
                          {row.institutionName} · {row.slug}
                        </small>
                      </div>
                      <div>
                        <span>
                          ทีม {row.teamsCount} · นักกีฬา {row.athletesCount}
                        </span>
                        <small>
                          แมตช์ทางการ {row.officialMatchesCount} / {row.matchesCount}
                        </small>
                      </div>
                      <div className="vs-stack">
                        <StatusChip status={statusTones[row.status]}>
                          {statusLabels[row.status]}
                        </StatusChip>
                        <small>{row.progressPercent}% เสร็จสิ้น</small>
                      </div>
                      <div className="vs-sa-row-actions">
                        <Link
                          className="vs-sa-link"
                          href={`/super-admin/events/${encodeURIComponent(row.eventId)}`}
                        >
                          รายละเอียด
                        </Link>
                        <Link
                          className="vs-sa-link vs-sa-link-secondary"
                          href={tenantEventPath(row.slug, '/manage')}
                        >
                          จัดการ
                        </Link>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <Empty>ไม่พบข้อมูลงานกีฬาตามตัวกรอง</Empty>
            )}
            </CardContent>
          </Card>
        </>
      )}
    </PlatformLayout>
  );
}
