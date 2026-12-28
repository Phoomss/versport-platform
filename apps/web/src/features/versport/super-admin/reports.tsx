'use client';

import { ShadcnButton } from '@/components/ui/button';

import Link from 'next/link';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  Building2,
  Calendar,
  CheckCircle2,
  Download,
  FileDown,
  FileSpreadsheet,
  FileText,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import {
  EmptyPanel,
  SearchField,
  StatStrip,
  StatusDotBadge,
  TableCard,
  TableFooter,
  TableToolbar,
} from '../control-ui';
import { Button, Input, Select } from '../primitives';
import { eventPath as tenantEventPath, type ScreenRoute } from '../routes';
import { dateLabel, ErrorNotice, Notice, timeLabel } from '../ui';
import type { EventStatus, SuperAdminAdapter } from './contracts';
import { PlatformLayout } from './shell';

const statusLabels: Record<EventStatus, string> = {
  draft: 'Draft',
  pending: 'Pending',
  active: 'Active',
  suspended: 'Suspended',
  archived: 'Archived',
};

const statusThaiLabels: Record<EventStatus, string> = {
  draft: 'ฉบับร่าง',
  pending: 'รออนุมัติ',
  active: 'เปิดใช้งาน',
  suspended: 'ถูกระงับ',
  archived: 'เก็บถาวร',
};

const statusTones: Record<EventStatus, 'neutral' | 'warning' | 'live' | 'danger' | 'finished'> = {
  draft: 'neutral',
  pending: 'warning',
  active: 'live',
  suspended: 'danger',
  archived: 'finished',
};

const statusBarColors: Record<EventStatus, string> = {
  active: 'bg-[var(--color-status-live-fg)]',
  draft: 'bg-[var(--color-status-neutral-fg)]',
  pending: 'bg-[var(--color-status-warning-fg)]',
  suspended: 'bg-[var(--color-status-danger-fg)]',
  archived: 'bg-[var(--color-status-finished-fg)]',
};

const pageSize = 10;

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

function dateRangeLabel(start?: string | null, end?: string | null) {
  if (!start && !end) return 'ยังไม่กำหนดวันจัดงาน';
  if (start && end) return `${dateLabel(start)} – ${dateLabel(end)}`;
  if (start) return `เริ่ม ${dateLabel(start)}`;
  return `ถึง ${dateLabel(end ?? null)}`;
}

export function PlatformReportsWorkspace({
  route,
  adapter,
}: {
  route: ScreenRoute;
  adapter: SuperAdminAdapter;
}) {
  const currentYear = new Date().getFullYear();
  const presetYears = [currentYear - 1, currentYear, currentYear + 1];

  const [year, setYear] = useState('');
  const [status, setStatus] = useState<EventStatus | ''>('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'default' | 'progress' | 'matches' | 'athletes' | 'name'>(
    'default',
  );
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState('');

  const trimmedYear = year.trim();
  const parsedYear = trimmedYear ? Number(trimmedYear) : undefined;
  const validYear =
    parsedYear !== undefined &&
    Number.isInteger(parsedYear) &&
    parsedYear >= 2000 &&
    parsedYear <= 2100
      ? parsedYear
      : undefined;
  const buddhistYearSuggestion =
    parsedYear !== undefined &&
    Number.isInteger(parsedYear) &&
    parsedYear >= 2543 &&
    parsedYear <= 2643
      ? parsedYear - 543
      : undefined;
  const invalidYear = Boolean(trimmedYear && validYear === undefined);

  const reportQuery = useQuery({
    queryKey: [
      'versport',
      'private',
      'super-admin',
      'reports',
      validYear ?? 'all',
      status || 'all',
    ],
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
  const query = search.trim().toLowerCase();
  const filteredRows = (report?.events ?? []).filter(
    (row) =>
      !query ||
      [row.name, row.institutionName, row.slug].some((val) => val.toLowerCase().includes(query)),
  );
  const sortedRows =
    sortBy === 'progress'
      ? [...filteredRows].sort((a, b) => b.progressPercent - a.progressPercent)
      : sortBy === 'matches'
        ? [...filteredRows].sort((a, b) => b.matchesCount - a.matchesCount)
        : sortBy === 'athletes'
          ? [...filteredRows].sort((a, b) => b.athletesCount - a.athletesCount)
          : sortBy === 'name'
            ? [...filteredRows].sort((a, b) => a.name.localeCompare(b.name, 'th'))
            : filteredRows;

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const visiblePage = Math.min(page, totalPages);
  const pagedRows = sortedRows.slice((visiblePage - 1) * pageSize, visiblePage * pageSize);

  const hasFilters = Boolean(trimmedYear || status || search.trim());
  const activeScopeSummary = [
    validYear ? `ปี ค.ศ. ${validYear}` : 'ทุกปี',
    status ? `สถานะ ${statusLabels[status]}` : 'ทุกสถานะ',
  ].join(' · ');

  const statusOrder: EventStatus[] = ['active', 'draft', 'pending', 'suspended', 'archived'];

  function resetFilters() {
    setYear('');
    setStatus('');
    setSearch('');
    setSortBy('default');
    setPage(1);
  }

  return (
    <PlatformLayout
      route={route}
      heading="รายงานแพลตฟอร์ม"
      subtitle="วิเคราะห์สถิติการแข่งขันข้ามสถาบัน (Zero PII) และส่งออกไฟล์สรุป CSV / JSON"
      headerActions={
        <>
          <Button
            disabled={reportQuery.isFetching}
            onClick={() => {
              setNotice('');
              void reportQuery.refetch();
            }}
          >
            <RefreshCw
              size={15}
              aria-hidden="true"
              className={reportQuery.isFetching ? 'animate-spin' : undefined}
            />
            รีเฟรช
          </Button>
          <Button
            disabled={exportMutation.isPending || reportQuery.isPending}
            onClick={() => {
              setNotice('');
              exportMutation.mutate('json');
            }}
          >
            <FileText size={15} aria-hidden="true" />
            ส่งออก JSON
          </Button>
          <ShadcnButton
            type="button"
            variant="default"
            className="border-[#111710] bg-[#111710] text-white hover:bg-[#232e21] hover:brightness-100"
            disabled={exportMutation.isPending || reportQuery.isPending}
            onClick={() => {
              setNotice('');
              exportMutation.mutate('csv');
            }}
          >
            <FileSpreadsheet size={15} aria-hidden="true" />
            {exportMutation.isPending ? 'กำลังส่งออก…' : 'ส่งออก CSV'}
          </ShadcnButton>
        </>
      }
    >
      {notice && <Notice kind="success">{notice}</Notice>}
      {exportMutation.isError && <ErrorNotice error={exportMutation.error} />}
      {reportQuery.isPending && <Notice>กำลังคำนวณข้อมูลรายงานแพลตฟอร์ม…</Notice>}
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
                active: status === '',
                onClick: () => {
                  setStatus('');
                  setPage(1);
                },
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
                key: 'active',
                label: 'งานเปิดใช้งาน (Active)',
                value: report.totals.byStatus.active,
                caption: `Draft ${report.totals.byStatus.draft} · Archived ${report.totals.byStatus.archived}`,
                icon: Building2,
                tone: 'finished',
                active: status === 'active',
                onClick: () => {
                  setStatus(status === 'active' ? '' : 'active');
                  setPage(1);
                },
              },
            ]}
          />

          <div className="grid gap-4 lg:grid-cols-2">
            <TableCard className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <BarChart3 size={16} className="text-accent-foreground" aria-hidden="true" />
                    <h2 className="text-sm font-bold text-foreground">ความคืบหน้าการรับรองผลภาพรวม</h2>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    ขอบเขตรายงาน: {activeScopeSummary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[0.72rem] font-semibold text-emerald-800">
                  <ShieldCheck size={12} aria-hidden="true" />
                  Zero PII
                </span>
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-2">
                <strong className="text-2xl font-bold tabular-nums text-foreground">
                  {report.totals.completionRatePercent}%
                </strong>
                <span className="text-xs font-medium text-muted-foreground">
                  รับรองผลทางการแล้ว {report.totals.officialMatches} จาก {report.totals.totalMatches}{' '}
                  แมตช์
                </span>
              </div>
              <div
                className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-label="ความคืบหน้าการรับรองผลภาพรวม"
                aria-valuenow={Math.round(report.totals.completionRatePercent)}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-accent-foreground transition-all"
                  style={{
                    width: `${Math.min(100, Math.max(0, report.totals.completionRatePercent))}%`,
                  }}
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
                <span>
                  คำนวณล่าสุด: {dateLabel(report.generatedAt, 'long')} ·{' '}
                  {timeLabel(report.generatedAt)} น.
                </span>
                <span className="inline-flex items-center gap-1">
                  <Download size={12} aria-hidden="true" />
                  ส่งออกจะใช้ตัวกรองปัจจุบัน
                </span>
              </div>
            </TableCard>

            <TableCard className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-foreground">สัดส่วนงานกีฬาตามสถานะ</h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    คลิกที่สถานะด้านล่างเพื่อกรองตารางและไฟล์ส่งออกได้ทันที
                  </p>
                </div>
                <span className="text-xs font-semibold text-muted-foreground">
                  รวม {report.totals.totalEvents} งาน
                </span>
              </div>

              <div
                className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-muted"
                aria-hidden="true"
              >
                {report.totals.totalEvents > 0 &&
                  statusOrder.map((key) => {
                    const count = report.totals.byStatus[key];
                    if (!count) return null;
                    const pct = (count / report.totals.totalEvents) * 100;
                    return (
                      <div
                        key={key}
                        className={`${statusBarColors[key]} h-full transition-all`}
                        style={{ width: `${pct}%` }}
                        title={`${statusLabels[key]}: ${count}`}
                      />
                    );
                  })}
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                {statusOrder.map((key) => {
                  const count = report.totals.byStatus[key];
                  const isActive = status === key;
                  return (
                    <ShadcnButton
                      variant="ghost"
                      key={key}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => {
                        setStatus(isActive ? '' : key);
                        setPage(1);
                      }}
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'border-accent-foreground bg-accent text-foreground'
                          : 'border-border bg-card text-foreground/85 hover:bg-muted/40'
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${statusBarColors[key]}`}
                        aria-hidden="true"
                      />
                      <span>{statusThaiLabels[key]}</span>
                      <span className="rounded bg-muted/70 px-1.5 py-0.5 text-[0.7rem] tabular-nums text-muted-foreground">
                        {count}
                      </span>
                    </ShadcnButton>
                  );
                })}
              </div>
            </TableCard>
          </div>

          <TableCard>
            <div className="flex flex-wrap items-center gap-2 border-b border-border bg-muted/20 px-4 py-2.5 sm:px-5">
              <span className="text-xs font-semibold text-muted-foreground">เลือกปีอย่างรวดเร็ว:</span>
              <ShadcnButton
                variant="ghost"
                type="button"
                onClick={() => {
                  setYear('');
                  setPage(1);
                }}
                className={`inline-flex min-h-[44px] items-center rounded-full border px-3 text-xs font-semibold transition-colors ${
                  year === ''
                    ? 'border-accent-foreground bg-accent text-foreground'
                    : 'border-border bg-card text-muted-foreground hover:bg-muted/40'
                }`}
              >
                ทุกปี
              </ShadcnButton>
              {presetYears.map((y) => (
                <ShadcnButton
                  variant="ghost"
                  key={y}
                  type="button"
                  onClick={() => {
                    setYear(String(y));
                    setPage(1);
                  }}
                  className={`inline-flex min-h-[44px] items-center rounded-full border px-3 text-xs font-semibold tabular-nums transition-colors ${
                    validYear === y
                      ? 'border-accent-foreground bg-accent text-foreground'
                      : 'border-border bg-card text-muted-foreground hover:bg-muted/40'
                  }`}
                >
                  ค.ศ. {y} (พ.ศ. {y + 543})
                </ShadcnButton>
              ))}
            </div>

            <TableToolbar
              countText={
                <span className="flex items-center gap-2.5">
                  <span>แสดง {sortedRows.length} รายการ</span>
                  {hasFilters && (
                    <ShadcnButton
                      variant="ghost"
                      type="button"
                      className="inline-flex min-h-[40px] items-center text-xs font-semibold text-accent-foreground underline underline-offset-4 hover:opacity-80"
                      onClick={resetFilters}
                    >
                      ล้างตัวกรอง
                    </ShadcnButton>
                  )}
                </span>
              }
            >
              <SearchField
                label="ค้นหางานกีฬาหรือสถาบัน"
                placeholder="ค้นหางานกีฬา, สถาบัน หรือ slug..."
                value={search}
                onChange={(val) => {
                  setSearch(val);
                  setPage(1);
                }}
              />
              <Input
                type="number"
                aria-label="กรองตามปี ค.ศ. (2000–2100)"
                min={2000}
                max={2100}
                placeholder="ปี ค.ศ. (เช่น 2026)"
                className="w-full sm:w-44"
                value={year}
                onChange={(e) => {
                  setYear(e.target.value);
                  setPage(1);
                }}
              />
              <Select
                aria-label="สถานะงานกีฬา"
                className="w-auto min-w-[148px]"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value as EventStatus | '');
                  setPage(1);
                }}
              >
                <option value="">สถานะ: ทั้งหมด</option>
                {Object.entries(statusLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    สถานะ: {label}
                  </option>
                ))}
              </Select>
              <Select
                aria-label="เรียงลำดับรายงาน"
                className="w-auto min-w-[158px]"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(
                    e.target.value as 'default' | 'progress' | 'matches' | 'athletes' | 'name',
                  );
                  setPage(1);
                }}
              >
                <option value="default">เรียง: ล่าสุด</option>
                <option value="progress">เรียง: ความคืบหน้ามากสุด</option>
                <option value="matches">เรียง: แมตช์มากสุด</option>
                <option value="athletes">เรียง: นักกีฬามากสุด</option>
                <option value="name">เรียง: ชื่องาน ก–ฮ</option>
              </Select>
            </TableToolbar>

            {invalidYear && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-950 sm:px-5">
                <span>
                  กรุณาระบุปีเป็น <strong>ค.ศ. ระหว่าง 2000–2100</strong> (ขณะนี้แสดงข้อมูลทุกปี)
                </span>
                {buddhistYearSuggestion && (
                  <ShadcnButton
                    variant="ghost"
                    type="button"
                    onClick={() => {
                      setYear(String(buddhistYearSuggestion));
                      setPage(1);
                    }}
                    className="inline-flex min-h-[34px] items-center rounded-lg border border-amber-300 bg-white px-3 font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    เปลี่ยนเป็น ค.ศ. {buddhistYearSuggestion}
                  </ShadcnButton>
                )}
              </div>
            )}

            {pagedRows.length ? (
              <div className="divide-y divide-border">
                <div
                  className="hidden grid-cols-[minmax(0,1.8fr)_minmax(0,1.25fr)_175px_auto] items-center gap-4 bg-muted/30 px-5 py-3 text-xs font-semibold text-muted-foreground lg:grid"
                  aria-hidden="true"
                >
                  <span>งานกีฬา / สถาบัน & กำหนดการ</span>
                  <span>ทีม / นักกีฬา / แมตช์</span>
                  <span>สถานะ & ความคืบหน้า</span>
                  <span className="text-right">การดำเนินการ</span>
                </div>
                <ul className="divide-y divide-border">
                  {pagedRows.map((row) => (
                    <li
                      key={row.eventId}
                      className="grid grid-cols-1 gap-3.5 px-4 py-4 transition-colors hover:bg-muted/20 sm:px-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(0,1.25fr)_175px_auto] lg:items-center lg:gap-4"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/super-admin/events/${encodeURIComponent(row.eventId)}`}
                          className="block truncate text-[0.95rem] font-bold text-foreground transition-colors hover:text-accent-foreground hover:underline"
                        >
                          {row.name}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
                          <span className="font-medium text-foreground/85">
                            {row.institutionName}
                          </span>
                          <span className="rounded bg-muted/60 px-1.5 py-0.5 font-mono text-[0.72rem]">
                            {row.slug}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar size={11} aria-hidden="true" />
                            {dateRangeLabel(row.startDate, row.endDate)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span className="rounded-md bg-muted/55 px-2 py-1 font-medium text-foreground/90">
                          ทีม {row.teamsCount}
                        </span>
                        <span className="rounded-md bg-muted/55 px-2 py-1 font-medium text-foreground/90">
                          นักกีฬา {row.athletesCount}
                        </span>
                        <span className="rounded-md bg-accent/60 px-2 py-1 font-semibold text-accent-foreground">
                          ผลทางการ {row.officialMatchesCount}/{row.matchesCount}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <StatusDotBadge status={statusTones[row.status]}>
                            {statusLabels[row.status]}
                          </StatusDotBadge>
                          <span className="text-xs font-bold tabular-nums text-foreground">
                            {row.progressPercent}%
                          </span>
                        </div>
                        <div
                          className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
                          aria-hidden="true"
                        >
                          <div
                            className="h-full rounded-full bg-accent-foreground"
                            style={{
                              width: `${Math.min(100, Math.max(0, row.progressPercent))}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                        <Link
                          className="inline-flex min-h-[44px] items-center rounded-xl border border-transparent px-3 text-xs font-semibold text-foreground/85 transition-colors hover:border-border hover:bg-muted/50 hover:text-foreground"
                          href={`/super-admin/events/${encodeURIComponent(row.eventId)}`}
                        >
                          ดูรายละเอียด
                        </Link>
                        <Link
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-medium text-foreground/85 transition-colors hover:bg-muted/50 hover:text-foreground"
                          href={tenantEventPath(row.slug, '/manage/exports')}
                          title="ส่งออกรายงานทางการ (Excel / PDF) ของงานนี้"
                        >
                          <FileDown size={13} aria-hidden="true" />
                          ส่งออกงาน
                        </Link>
                        <Link
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-accent-foreground/30 bg-accent px-3.5 text-xs font-bold text-accent-foreground transition-colors hover:bg-accent"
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
                  title={hasFilters ? 'ไม่พบข้อมูลงานกีฬาตามตัวกรอง' : 'ยังไม่มีข้อมูลงานกีฬาในรายงาน'}
                  description={
                    hasFilters
                      ? 'ลองเปลี่ยนปี ค.ศ. สถานะ หรือคำค้นหาเพื่อดูสรุปสถิติทั้งหมด'
                      : 'สร้างงานกีฬาใหม่เพื่อเริ่มต้นบันทึกสถิติการแข่งขันในแพลตฟอร์ม'
                  }
                  action={
                    hasFilters ? (
                      <Button onClick={resetFilters}>ล้างตัวกรองทั้งหมด</Button>
                    ) : (
                      <ShadcnButton
                        asChild
                        variant="default"
                        className="border-[#111710] bg-[#111710] text-white hover:bg-[#232e21] hover:brightness-100"
                      >
                        <Link href="/super-admin/events/new">
                          <Plus size={16} aria-hidden="true" />
                          สร้างงานใหม่
                        </Link>
                      </ShadcnButton>
                    )
                  }
                />
              </div>
            )}

            <TableFooter
              page={visiblePage}
              totalPages={totalPages}
              totalItems={sortedRows.length}
              onPrev={() => setPage(Math.max(1, visiblePage - 1))}
              onNext={() => setPage(Math.min(totalPages, visiblePage + 1))}
            />
          </TableCard>
        </>
      )}
    </PlatformLayout>
  );
}
