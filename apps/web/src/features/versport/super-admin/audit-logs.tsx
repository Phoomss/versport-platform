'use client';

import { ShadcnButton } from '@/components/ui/button';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  AlertTriangle,
  Calendar,
  Check,
  Copy,
  Download,
  Filter,
  Globe,
  History,
  Layers,
  RefreshCw,
  ShieldAlert,
  Trophy,
  User,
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
import type { ScreenRoute } from '../routes';
import { dateLabel, ErrorNotice, Notice, timeLabel } from '../ui';
import type { PlatformAuditLogItem, PlatformSnapshot, SuperAdminAdapter } from './contracts';
import { PlatformLayout } from './shell';

const targetTables = [
  ['', 'หมวดตาราง: ทั้งหมด'],
  ['events', 'events (งานกีฬา)'],
  ['users', 'users (บัญชีผู้ใช้)'],
  ['event_memberships', 'event_memberships (สิทธิ์สมาชิก)'],
  ['sports', 'sports (ชนิดกีฬา)'],
  ['divisions', 'divisions (รุ่นการแข่งขัน)'],
  ['teams', 'teams (ทีม)'],
  ['athletes', 'athletes (นักกีฬา)'],
  ['matches', 'matches (แมตช์และผล)'],
  ['placements', 'placements (อันดับและเหรียญ)'],
  ['disputes', 'disputes (คำประท้วง)'],
  ['certificates', 'certificates (เกียรติบัตร)'],
  ['news', 'news (ข่าวสาร)'],
] as const;

const commonActions = [
  'AUTH_LOGIN_SUCCESS',
  'AUTH_LOGIN_FAILED',
  'AUTH_LOGOUT',
  'EVENT_CREATED',
  'EVENT_CLONED',
  'EVENT_STATUS_CHANGED',
  'USER_CREATED',
  'USER_UPDATED',
  'USER_STATUS_CHANGED',
  'MEMBERSHIP_CREATED',
  'MEMBERSHIP_UPDATED',
  'SCORE_SUBMITTED',
  'RESULT_VERIFIED',
  'RESULT_OFFICIALIZED',
  'RESULT_UNLOCKED',
  'DISPUTE_OPENED',
  'DISPUTE_RESOLVED',
] as const;

function actionTone(action: string): 'live' | 'warning' | 'danger' | 'finished' | 'neutral' {
  const upper = action.toUpperCase();
  if (/(FAIL|DENIED|LOCK|SUSPEND|REVOKE|DELETE|CANCEL|UNLOCK|DISPUTE)/.test(upper)) return 'danger';
  if (/(OVERRIDE|RESET|PENDING|WARN)/.test(upper)) return 'warning';
  if (/(CREATED|OFFICIAL|VERIFIED|ACTIVAT|LOGIN_SUCCESS|APPROV|RESOLV)/.test(upper)) return 'live';
  if (/(UPDATED|CHANGED|STATUS|CLONED|EXPORT|SUBMITTED)/.test(upper)) return 'finished';
  return 'neutral';
}

function isBreakGlassLog(log: PlatformAuditLogItem): boolean {
  return (
    typeof log.newValue === 'object' &&
    log.newValue !== null &&
    (log.newValue as Record<string, unknown>).break_glass === true
  );
}

function toBangkokDayStart(dateStr: string) {
  return `${dateStr}T00:00:00+07:00`;
}

function toBangkokDayEnd(dateStr: string) {
  return `${dateStr}T23:59:59+07:00`;
}

function formatBangkokDateOffset(daysAgo: number) {
  const now = new Date(Date.now() + 7 * 60 * 60 * 1000 - daysAgo * 24 * 60 * 60 * 1000);
  return now.toISOString().slice(0, 10);
}

export function PlatformAuditLogsWorkspace({
  route,
  data,
  adapter,
}: {
  route: ScreenRoute;
  data: PlatformSnapshot;
  adapter: SuperAdminAdapter;
}) {
  const searchParams = useSearchParams();
  const initialEventId = searchParams.get('eventId') ?? '';
  const initialUserId = searchParams.get('userId') ?? '';

  const [scope, setScope] = useState<'all' | 'platform' | 'tenant'>(
    initialEventId ? 'tenant' : 'all',
  );
  const [eventId, setEventId] = useState(initialEventId);
  const [userId, setUserId] = useState(initialUserId);
  const [targetTable, setTargetTable] = useState('');
  const [action, setAction] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [datePreset, setDatePreset] = useState<'all' | 'today' | '7d' | '30d' | 'custom'>('all');
  const [page, setPage] = useState(1);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const invalidDateRange = Boolean(fromDate && toDate && fromDate > toDate);
  const fromIso = !invalidDateRange && fromDate ? toBangkokDayStart(fromDate) : undefined;
  const toIso = !invalidDateRange && toDate ? toBangkokDayEnd(toDate) : undefined;

  const logsQuery = useQuery({
    queryKey: [
      'versport',
      'private',
      'super-admin',
      'audit-logs',
      scope,
      eventId,
      userId,
      targetTable,
      action,
      fromIso ?? '',
      toIso ?? '',
      page,
    ],
    queryFn: () =>
      adapter.listAuditLogs!({
        scope,
        ...(eventId ? { eventId } : {}),
        ...(userId ? { userId } : {}),
        ...(targetTable ? { targetTable } : {}),
        ...(action.trim() ? { action: action.trim() } : {}),
        ...(fromIso ? { from: fromIso } : {}),
        ...(toIso ? { to: toIso } : {}),
        page,
        limit: 20,
      }),
    enabled: Boolean(adapter.listAuditLogs) && !invalidDateRange,
  });

  if (!adapter.listAuditLogs) {
    return (
      <PlatformLayout route={route} heading="บันทึกเหตุการณ์ระบบ" subtitle="Append-Only Audit Trail">
        <Notice>บันทึกเหตุการณ์ระบบรองรับเฉพาะโหมดเชื่อมต่อระบบจริง</Notice>
      </PlatformLayout>
    );
  }

  const result = logsQuery.data;
  const eventNameById = new Map(data.events.map((ev) => [ev.id, ev.name]));
  const items = result?.items ?? [];
  const breakGlassInPage = items.filter(isBreakGlassLog).length;
  const platformInPage = items.filter((item) => item.eventId === null).length;
  const tenantInPage = items.filter((item) => item.eventId !== null).length;
  const hasFilters = Boolean(
    scope !== 'all' || eventId || userId || targetTable || action.trim() || fromDate || toDate,
  );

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

  function resetAllFilters() {
    setScope('all');
    setEventId('');
    setUserId('');
    setTargetTable('');
    setAction('');
    setFromDate('');
    setToDate('');
    setDatePreset('all');
    setPage(1);
  }

  function exportCurrentPageJson() {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `versport-audit-logs-p${result.pagination.page}-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function copyTargetId(id: string) {
    void navigator.clipboard?.writeText(id);
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
  }

  return (
    <PlatformLayout
      route={route}
      heading="บันทึกเหตุการณ์ระบบ"
      subtitle="ตรวจสอบประวัติการดำเนินการทั้งหมดแบบ Append-Only พร้อมหลักฐานก่อน/หลัง และ Break-Glass Trail"
      headerActions={
        <>
          <Button disabled={!result || !result.items.length} onClick={exportCurrentPageJson}>
            <Download size={15} aria-hidden="true" />
            ส่งออก JSON หน้านี้
          </Button>
          <ShadcnButton
            type="button"
            variant="default"
            className="border-[#111710] bg-[#111710] text-white hover:bg-[#232e21] hover:brightness-100"
            onClick={() => void logsQuery.refetch()}
            disabled={logsQuery.isFetching}
          >
            <RefreshCw
              size={15}
              aria-hidden="true"
              className={logsQuery.isFetching ? 'animate-spin' : undefined}
            />
            รีเฟรช
          </ShadcnButton>
        </>
      }
    >
      <StatStrip
        label="สรุปบันทึกเหตุการณ์ตามขอบเขต"
        items={[
          {
            key: 'all',
            label: 'บันทึกที่ตรงเงื่อนไข',
            value: result?.pagination.total ?? '—',
            caption: 'Append-Only Trail',
            icon: History,
            tone: 'default',
            active: scope === 'all' && !eventId,
            onClick: () => {
              setScope('all');
              setEventId('');
              setPage(1);
            },
          },
          {
            key: 'platform',
            label: 'ระดับแพลตฟอร์ม',
            value: scope === 'platform' ? (result?.pagination.total ?? 0) : platformInPage,
            caption: scope === 'platform' ? 'กำลังกรองขอบเขตนี้' : 'ในหน้าปัจจุบัน',
            icon: Globe,
            tone: 'finished',
            active: scope === 'platform',
            onClick: () => {
              setScope(scope === 'platform' ? 'all' : 'platform');
              setEventId('');
              setPage(1);
            },
          },
          {
            key: 'tenant',
            label: 'ระดับงานกีฬา',
            value: scope === 'tenant' ? (result?.pagination.total ?? 0) : tenantInPage,
            caption: scope === 'tenant' ? 'กำลังกรองขอบเขตนี้' : 'ในหน้าปัจจุบัน',
            icon: Trophy,
            tone: 'live',
            active: scope === 'tenant',
            onClick: () => {
              setScope(scope === 'tenant' ? 'all' : 'tenant');
              setPage(1);
            },
          },
          {
            key: 'breakglass',
            label: 'Break-Glass / พิเศษ',
            value: breakGlassInPage,
            caption: `จาก ${items.length} รายการในหน้านี้`,
            icon: ShieldAlert,
            tone: breakGlassInPage > 0 ? 'danger' : 'default',
          },
        ]}
      />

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
                  ? 'border-accent-foreground bg-accent text-foreground'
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
              <span>{result ? `แสดง ${result.pagination.total} รายการ` : 'กำลังโหลด…'}</span>
              {hasFilters && (
                <ShadcnButton
                  variant="ghost"
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex min-h-[40px] items-center text-xs font-semibold text-accent-foreground underline underline-offset-4 hover:opacity-80"
                >
                  ล้างตัวกรอง
                </ShadcnButton>
              )}
            </span>
          }
        >
          <div className="min-w-[210px] flex-1">
            <SearchField
              label="กรองตามรหัส Action (ตรงตัว เช่น EVENT_CREATED)"
              placeholder="รหัส Action เช่น EVENT_CREATED, AUTH_LOGIN_SUCCESS..."
              value={action}
              onChange={(value) => {
                setAction(value);
                setPage(1);
              }}
            />
          </div>
          <Select
            aria-label="เลือก Action ด่วน"
            className="w-auto min-w-[165px]"
            value={commonActions.includes(action as (typeof commonActions)[number]) ? action : ''}
            onChange={(e) => {
              setAction(e.target.value);
              setPage(1);
            }}
          >
            <option value="">เลือก Action ยอดนิยม</option>
            {commonActions.map((act) => (
              <option key={act} value={act}>
                {act}
              </option>
            ))}
          </Select>
          <Select
            aria-label="ขอบเขตบันทึก"
            className="w-auto min-w-[152px]"
            value={scope}
            onChange={(e) => {
              const nextScope = e.target.value as 'all' | 'platform' | 'tenant';
              setScope(nextScope);
              if (nextScope === 'platform') setEventId('');
              setPage(1);
            }}
          >
            <option value="all">ขอบเขต: ทั้งหมด</option>
            <option value="platform">ขอบเขต: แพลตฟอร์ม</option>
            <option value="tenant">ขอบเขต: งานกีฬา</option>
          </Select>
          <Select
            aria-label="กรองตามงานกีฬา"
            className="w-auto min-w-[158px]"
            value={eventId}
            onChange={(e) => {
              setEventId(e.target.value);
              if (e.target.value) setScope('tenant');
              setPage(1);
            }}
          >
            <option value="">งานกีฬา: ทั้งหมด</option>
            {data.events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.name}
              </option>
            ))}
          </Select>
          <Select
            aria-label="กรองตามหมวดตาราง"
            className="w-auto min-w-[165px]"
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
            className="w-auto min-w-[165px]"
            value={userId}
            onChange={(e) => {
              setUserId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">ผู้ดำเนินการ: ทั้งหมด</option>
            {data.users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.fullName} (@{u.username})
              </option>
            ))}
          </Select>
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
                  const breakGlass = isBreakGlassLog(log);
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
                            title="คลิกเพื่อกรองเฉพาะตารางนี้"
                            className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-0.5 font-mono text-xs font-semibold text-foreground hover:bg-muted"
                          >
                            <Layers size={11} aria-hidden="true" />
                            {log.targetTable}
                          </ShadcnButton>
                          {log.eventId ? (
                            <Link
                              href={`/super-admin/events/${encodeURIComponent(log.eventId)}`}
                              className="inline-flex items-center gap-1 rounded-md bg-accent/60 px-2 py-0.5 text-xs font-semibold text-accent-foreground hover:underline"
                            >
                              <Trophy size={11} aria-hidden="true" />
                              {eventNameById.get(log.eventId) ?? log.eventId}
                            </Link>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-md bg-muted/50 px-2 py-0.5 text-xs font-medium text-muted-foreground">
                              <Globe size={11} aria-hidden="true" />
                              แพลตฟอร์ม
                            </span>
                          )}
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
                          <span>
                            ผู้ดำเนินการ:{' '}
                            <strong className="font-semibold text-foreground/90">
                              {log.actor
                                ? `${log.actor.fullName} (@${log.actor.username})`
                                : (log.userId ?? 'ระบบอัตโนมัติ')}
                            </strong>
                          </span>
                          {log.userId && (
                            <ShadcnButton
                              variant="ghost"
                              type="button"
                              onClick={() => {
                                setUserId(log.userId!);
                                setPage(1);
                              }}
                              className="inline-flex items-center gap-0.5 font-semibold text-accent-foreground hover:underline"
                            >
                              <Filter size={10} aria-hidden="true" />
                              กรองผู้ใช้นี้
                            </ShadcnButton>
                          )}
                        </span>
                        {log.ipAddress && (
                          <span className="font-mono text-[0.73rem]">IP {log.ipAddress}</span>
                        )}
                        {log.targetId && (
                          <ShadcnButton
                            variant="ghost"
                            type="button"
                            onClick={() => copyTargetId(log.targetId!)}
                            className="inline-flex items-center gap-1 font-mono text-[0.73rem] text-muted-foreground hover:text-foreground"
                            title={`Target ID: ${log.targetId}`}
                          >
                            {copiedId === log.targetId ? (
                              <>
                                <Check size={11} className="text-emerald-600" aria-hidden="true" />
                                <span className="text-emerald-700">คัดลอก ID แล้ว</span>
                              </>
                            ) : (
                              <>
                                <Copy size={11} aria-hidden="true" />
                                ID: {log.targetId.slice(0, 8)}…
                              </>
                            )}
                          </ShadcnButton>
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

                      {(hasDiff || log.userAgent) && (
                        <details className="rounded-xl border border-border/80 bg-muted/15 px-3.5 py-2 text-xs">
                          <summary className="cursor-pointer font-semibold text-foreground/85 hover:text-foreground">
                            ดูรายละเอียดข้อมูลก่อน / หลัง และข้อมูลเทคนิค
                          </summary>
                          <div className="mt-3 space-y-2.5">
                            {hasDiff && (
                              <div className="grid gap-3 md:grid-cols-2">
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
                            )}
                            {log.userAgent && (
                              <p className="truncate font-mono text-[0.7rem] text-muted-foreground">
                                User-Agent: {log.userAgent}
                              </p>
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
                  description="ลองล้างตัวกรอง ช่วงวันที่ หรือเลือก Action อื่นเพื่อตรวจสอบประวัติระบบ"
                  action={
                    hasFilters ? (
                      <Button onClick={resetAllFilters}>ล้างตัวกรองทั้งหมด</Button>
                    ) : undefined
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
    </PlatformLayout>
  );
}
