'use client';

import { ShadcnButton } from '@/components/ui/button';

import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  Calendar,
  ExternalLink,
  History,
  Layers,
  RefreshCw,
  User,
} from 'lucide-react';
import { useState } from 'react';
import { tenantListAuditLogsApi } from '../../../lib/api-event-admin-extended';
import { useAuth } from '../auth/provider';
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
import { Button, Input, Select } from '../primitives';
import { Action, dateLabel, ErrorNotice, Notice, timeLabel } from '../ui';

const targetTables = [
  ['', 'หมวดตาราง: ทั้งหมด'],
  ['events', 'events (ตั้งค่างาน)'],
  ['sports', 'sports (ชนิดกีฬา)'],
  ['divisions', 'divisions (รุ่นการแข่งขัน)'],
  ['teams', 'teams (ทีม)'],
  ['athletes', 'athletes (นักกีฬา)'],
  ['matches', 'matches (แมตช์และคะแนน)'],
  ['placements', 'placements (อันดับและเหรียญ)'],
  ['disputes', 'disputes (คำประท้วง)'],
  ['certificates', 'certificates (เกียรติบัตร)'],
  ['event_memberships', 'event_memberships (สมาชิก)'],
] as const;

const tenantActions = [
  'SCORE_SUBMITTED',
  'RESULT_VERIFIED',
  'RESULT_OFFICIALIZED',
  'RESULT_UNLOCKED',
  'DISPUTE_OPENED',
  'DISPUTE_RESOLVED',
  'EXPORT_REQUESTED',
  'MEMBERSHIP_CREATED',
  'MEMBERSHIP_UPDATED',
] as const;

function actionTone(action: string): 'live' | 'warning' | 'danger' | 'finished' | 'neutral' {
  const upper = action.toUpperCase();
  if (/(FAIL|DENIED|LOCK|SUSPEND|REVOKE|DELETE|CANCEL|UNLOCK|DISPUTE)/.test(upper)) return 'danger';
  if (/(OVERRIDE|RESET|PENDING|WARN)/.test(upper)) return 'warning';
  if (/(CREATED|OFFICIAL|VERIFIED|ACTIVAT|APPROV|RESOLV)/.test(upper)) return 'live';
  if (/(UPDATED|CHANGED|STATUS|EXPORT|SUBMITTED)/.test(upper)) return 'finished';
  return 'neutral';
}

function formatBangkokDateOffset(daysAgo: number) {
  const now = new Date(Date.now() + 7 * 60 * 60 * 1000 - daysAgo * 24 * 60 * 60 * 1000);
  return now.toISOString().slice(0, 10);
}

export function TenantAuditLogs({
  data,
  request,
}: {
  data: ManagementData;
  request: AuthorizedRequestFn;
}) {
  const { profile } = useAuth();
  const slug = data.event.slug;
  const [action, setAction] = useState('');
  const [targetTable, setTargetTable] = useState('');
  const [userId, setUserId] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [datePreset, setDatePreset] = useState<'all' | 'today' | '7d' | '30d' | 'custom'>('all');
  const [page, setPage] = useState(1);

  const invalidDateRange = Boolean(fromDate && toDate && fromDate > toDate);
  const fromIso = !invalidDateRange && fromDate ? `${fromDate}T00:00:00+07:00` : undefined;
  const toIso = !invalidDateRange && toDate ? `${toDate}T23:59:59+07:00` : undefined;

  const logsQuery = useQuery({
    queryKey: [
      'versport',
      'private',
      'manage',
      slug,
      'audit-logs',
      action,
      targetTable,
      userId,
      fromIso ?? '',
      toIso ?? '',
      page,
    ],
    queryFn: () =>
      request((token) =>
        tenantListAuditLogsApi(token, slug, {
          ...(action.trim() ? { action: action.trim() } : {}),
          ...(targetTable ? { targetTable } : {}),
          ...(userId ? { userId } : {}),
          ...(fromIso ? { from: fromIso } : {}),
          ...(toIso ? { to: toIso } : {}),
          page,
          limit: 20,
        }),
      ),
    enabled: !invalidDateRange,
  });

  const result = logsQuery.data;
  const hasFilters = Boolean(action.trim() || targetTable || userId || fromDate || toDate);

  function applyDatePreset(preset: 'all' | 'today' | '7d' | '30d') {
    setDatePreset(preset);
    setPage(1);
    if (preset === 'all') {
      setFromDate('');
      setToDate('');
      return;
    }
    const today = formatBangkokDateOffset(0);
    if (preset === 'today') {
      setFromDate(today);
      setToDate(today);
    } else if (preset === '7d') {
      setFromDate(formatBangkokDateOffset(6));
      setToDate(today);
    } else {
      setFromDate(formatBangkokDateOffset(29));
      setToDate(today);
    }
  }

  function resetFilters() {
    setAction('');
    setTargetTable('');
    setUserId('');
    setFromDate('');
    setToDate('');
    setDatePreset('all');
    setPage(1);
  }

  return (
    <div className="vs-stack">
      {profile?.isSuperAdmin && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card px-4 py-3 text-xs">
          <span className="text-muted-foreground">
            กำลังดูบันทึกเหตุการณ์เฉพาะงาน <strong className="text-foreground">{data.event.title}</strong>
          </span>
          <Action href="/super-admin/audit-logs">
            <ExternalLink size={14} aria-hidden="true" />
            ดูบันทึกทั้งแพลตฟอร์ม (Super Admin)
          </Action>
        </div>
      )}

      <TableCard>
        <div className="flex flex-wrap items-center gap-2 border-b border-border bg-muted/20 px-4 py-2.5 sm:px-5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <Calendar size={13} aria-hidden="true" />
            ช่วงเวลา:
          </span>
          {(
            [
              ['all', 'ทั้งหมด'],
              ['today', 'วันนี้'],
              ['7d', '7 วันล่าสุด'],
              ['30d', '30 วันล่าสุด'],
            ] as const
          ).map(([key, label]) => (
            <ShadcnButton
              variant="ghost"
              key={key}
              type="button"
              onClick={() => applyDatePreset(key)}
              className={`inline-flex min-h-[44px] items-center rounded-full border px-3 text-xs font-semibold transition-colors ${
                datePreset === key
                  ? 'border-[#86b817] bg-accent text-foreground'
                  : 'border-border bg-card text-muted-foreground hover:bg-muted/40'
              }`}
            >
              {label}
            </ShadcnButton>
          ))}
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            <Input
              type="date"
              aria-label="ตั้งแต่วันที่"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                setDatePreset('custom');
                setPage(1);
              }}
              className="w-auto min-w-[145px]"
            />
            <span className="text-xs text-muted-foreground">ถึง</span>
            <Input
              type="date"
              aria-label="ถึงวันที่"
              value={toDate}
              onChange={(e) => {
                setToDate(e.target.value);
                setDatePreset('custom');
                setPage(1);
              }}
              className="w-auto min-w-[145px]"
            />
          </div>
        </div>

        <TableToolbar
          countText={
            <span className="flex items-center gap-2.5">
              <span>{result ? `แสดง ${result.pagination.total} รายการ` : undefined}</span>
              {hasFilters && (
                <ShadcnButton
                  variant="ghost"
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex min-h-[44px] items-center text-xs font-semibold text-accent-foreground underline underline-offset-4 hover:opacity-80"
                >
                  ล้างตัวกรอง
                </ShadcnButton>
              )}
            </span>
          }
        >
          <SearchField
            label="ค้นหา Action"
            placeholder="รหัส Action เช่น SCORE_SUBMITTED, RESULT_OFFICIALIZED..."
            value={action}
            onChange={(value) => {
              setAction(value);
              setPage(1);
            }}
          />
          <Select
            aria-label="เลือก Action ด่วน"
            className="w-auto min-w-[165px]"
            value={tenantActions.includes(action as (typeof tenantActions)[number]) ? action : ''}
            onChange={(e) => {
              setAction(e.target.value);
              setPage(1);
            }}
          >
            <option value="">เลือก Action ยอดนิยม</option>
            {tenantActions.map((act) => (
              <option key={act} value={act}>
                {act}
              </option>
            ))}
          </Select>
          <Select
            aria-label="หมวดตารางข้อมูล"
            className="w-auto min-w-[180px]"
            value={targetTable}
            onChange={(e) => {
              setTargetTable(e.target.value);
              setPage(1);
            }}
          >
            {targetTables.map(([val, label]) => (
              <option key={val || 'all'} value={val}>
                {label}
              </option>
            ))}
          </Select>
          <Select
            aria-label="กรองตามผู้ดำเนินการ"
            className="w-auto min-w-[160px]"
            value={userId}
            onChange={(e) => {
              setUserId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">ผู้ดำเนินการ: ทั้งหมด</option>
            {data.members.map((m) => (
              <option key={m.userId} value={m.userId}>
                {m.name} (@{m.username})
              </option>
            ))}
          </Select>
          <Button onClick={() => void logsQuery.refetch()} disabled={logsQuery.isFetching}>
            <RefreshCw
              size={15}
              aria-hidden="true"
              className={logsQuery.isFetching ? 'animate-spin' : undefined}
            />
            รีเฟรช
          </Button>
        </TableToolbar>

        {invalidDateRange && (
          <div className="border-b border-amber-200 bg-amber-50/80 px-5 py-2.5 text-xs font-medium text-amber-950">
            วันที่เริ่มต้นต้องไม่เกินวันที่สิ้นสุด กรุณาปรับช่วงวันที่ให้ถูกต้อง
          </div>
        )}

        {logsQuery.isPending && !invalidDateRange && (
          <div className="p-5">
            <Notice>กำลังโหลดบันทึกเหตุการณ์…</Notice>
          </div>
        )}
        {logsQuery.isError && (
          <div className="p-5">
            <ErrorNotice error={logsQuery.error} />
          </div>
        )}

        {result && !invalidDateRange && (
          <>
            {result.items.length ? (
              <ul className="divide-y divide-border">
                {result.items.map((log) => {
                  const breakGlass =
                    typeof log.newValue === 'object' &&
                    log.newValue !== null &&
                    (log.newValue as Record<string, unknown>).break_glass === true;
                  const hasDiff = log.oldValue !== null || log.newValue !== null;
                  return (
                    <li
                      key={log.id}
                      className={`grid gap-2.5 px-4 py-4 transition-colors hover:bg-muted/20 sm:px-5 ${
                        breakGlass ? 'bg-red-50/35' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <ShadcnButton
                            variant="ghost"
                            type="button"
                            onClick={() => {
                              setAction(log.action);
                              setPage(1);
                            }}
                            title="คลิกเพื่อกรองเฉพาะ Action นี้"
                            className="cursor-pointer transition-opacity hover:opacity-80"
                          >
                            <StatusDotBadge status={actionTone(log.action)}>
                              {log.action}
                            </StatusDotBadge>
                          </ShadcnButton>
                          {breakGlass && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-800">
                              <AlertTriangle size={12} aria-hidden="true" />
                              Break-Glass
                            </span>
                          )}
                          <ShadcnButton
                            variant="ghost"
                            type="button"
                            onClick={() => {
                              setTargetTable(log.targetTable);
                              setPage(1);
                            }}
                            className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-0.5 font-mono text-xs font-semibold text-foreground hover:bg-muted"
                          >
                            <Layers size={11} aria-hidden="true" />
                            {log.targetTable}
                          </ShadcnButton>
                        </div>
                        <time
                          className="text-xs font-medium tabular-nums text-muted-foreground"
                          dateTime={log.createdAt}
                        >
                          {dateLabel(log.createdAt)} · {timeLabel(log.createdAt)} น.
                        </time>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <User size={12} aria-hidden="true" />
                          ผู้ดำเนินการ:{' '}
                          <strong className="font-semibold text-foreground/90">
                            {log.actor
                              ? `${log.actor.fullName} (@${log.actor.username})`
                              : (log.userId ?? 'ระบบอัตโนมัติ')}
                          </strong>
                        </span>
                        {log.ipAddress && (
                          <span className="font-mono text-[0.73rem]">IP {log.ipAddress}</span>
                        )}
                      </div>

                      {log.reason && (
                        <div className="rounded-xl border border-border bg-muted/25 px-3.5 py-2 text-xs text-foreground">
                          <strong className="font-semibold">เหตุผล:</strong> {log.reason}
                        </div>
                      )}

                      {log.disputeNote && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2 text-xs text-amber-950">
                          <strong className="font-semibold">หมายเหตุคำประท้วง:</strong>{' '}
                          {log.disputeNote}
                        </div>
                      )}

                      {hasDiff && (
                        <details className="rounded-xl border border-border/80 bg-muted/15 px-3.5 py-2 text-xs">
                          <summary className="cursor-pointer font-semibold text-foreground/85 hover:text-foreground">
                            ดูรายละเอียดข้อมูลก่อน / หลัง
                          </summary>
                          <div className="mt-3 grid gap-3 md:grid-cols-2">
                            {log.oldValue !== null && (
                              <div className="overflow-hidden rounded-lg border border-border bg-card">
                                <div className="border-b border-border bg-muted/40 px-3 py-1.5 text-[0.7rem] font-bold uppercase tracking-wider text-muted-foreground">
                                  ค่าเดิม (Old Value)
                                </div>
                                <pre className="max-h-60 overflow-auto p-3 font-mono text-[0.72rem] leading-relaxed text-foreground">
                                  {JSON.stringify(log.oldValue, null, 2)}
                                </pre>
                              </div>
                            )}
                            {log.newValue !== null && (
                              <div className="overflow-hidden rounded-lg border border-border bg-card">
                                <div className="border-b border-border bg-accent/40 px-3 py-1.5 text-[0.7rem] font-bold uppercase tracking-wider text-accent-foreground">
                                  ค่าใหม่ (New Value)
                                </div>
                                <pre className="max-h-60 overflow-auto p-3 font-mono text-[0.72rem] leading-relaxed text-foreground">
                                  {JSON.stringify(log.newValue, null, 2)}
                                </pre>
                              </div>
                            )}
                          </div>
                        </details>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="p-5">
                <EmptyPanel
                  icon={History}
                  title="ไม่พบบันทึกเหตุการณ์ตามตัวกรอง"
                  description="ประวัติการสร้างและแก้ไขข้อมูลในงานกีฬานี้จะถูกบันทึกไว้ที่นี่อัตโนมัติ"
                  action={
                    hasFilters ? <Button onClick={resetFilters}>ล้างตัวกรองทั้งหมด</Button> : undefined
                  }
                />
              </div>
            )}

            <TableFooter
              page={result.pagination.page}
              totalPages={result.pagination.totalPages}
              totalItems={result.pagination.total}
              onPrev={() => setPage(Math.max(1, page - 1))}
              onNext={() => setPage(Math.min(Math.max(1, result.pagination.totalPages), page + 1))}
            />
          </>
        )}
      </TableCard>
    </div>
  );
}
