'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { History, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import {
  EmptyPanel,
  SearchField,
  StatusDotBadge,
  TableCard,
  TableFooter,
  TableToolbar,
} from '../control-ui';
import { Button, Select } from '../primitives';
import type { ScreenRoute } from '../routes';
import { dateLabel, ErrorNotice, Notice, timeLabel } from '../ui';
import type { PlatformSnapshot, SuperAdminAdapter } from './contracts';
import { PlatformLayout } from './shell';

export function PlatformAuditLogsWorkspace({
  route,
  data,
  adapter,
}: {
  route: ScreenRoute;
  data: PlatformSnapshot;
  adapter: SuperAdminAdapter;
}) {
  const [scope, setScope] = useState<'all' | 'platform' | 'tenant'>('all');
  const [eventId, setEventId] = useState('');
  const [action, setAction] = useState('');
  const [page, setPage] = useState(1);

  const logsQuery = useQuery({
    queryKey: ['versport', 'private', 'super-admin', 'audit-logs', scope, eventId, action, page],
    queryFn: () =>
      adapter.listAuditLogs!({
        scope,
        ...(eventId ? { eventId } : {}),
        ...(action.trim() ? { action: action.trim() } : {}),
        page,
        limit: 20,
      }),
    enabled: Boolean(adapter.listAuditLogs),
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

  return (
    <PlatformLayout
      route={route}
      heading="บันทึกเหตุการณ์ระบบ"
      subtitle="ตรวจสอบประวัติการดำเนินการทั้งหมดในแพลตฟอร์มและแต่ละงานกีฬา (Append-Only Audit Trail)"
      headerActions={
        <Button onClick={() => void logsQuery.refetch()} disabled={logsQuery.isFetching}>
          <RefreshCw size={16} aria-hidden="true" />
          รีเฟรช
        </Button>
      }
    >
      <TableCard>
        <TableToolbar
          countText={result ? `แสดง ${result.pagination.total} รายการ` : undefined}
        >
          <SearchField
            label="ค้นหา Action (เช่น EVENT_CREATED)"
            placeholder="ค้นหาชื่อ Action (เช่น EVENT_CREATED, AUTH_LOGIN)..."
            value={action}
            onChange={(value) => {
              setAction(value);
              setPage(1);
            }}
          />
          <Select
            aria-label="ขอบเขตบันทึก"
            className="w-auto min-w-[175px]"
            value={scope}
            onChange={(e) => {
              setScope(e.target.value as 'all' | 'platform' | 'tenant');
              setPage(1);
            }}
          >
            <option value="all">ขอบเขต: ทั้งหมด</option>
            <option value="platform">ขอบเขต: แพลตฟอร์ม</option>
            <option value="tenant">ขอบเขต: งานกีฬา</option>
          </Select>
          <Select
            aria-label="กรองตามงานกีฬา"
            className="w-auto min-w-[165px]"
            value={eventId}
            onChange={(e) => {
              setEventId(e.target.value);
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
        </TableToolbar>

        {logsQuery.isPending && (
          <div className="p-5">
            <Notice>กำลังโหลดบันทึกเหตุการณ์…</Notice>
          </div>
        )}
        {logsQuery.isError && (
          <div className="p-5">
            <ErrorNotice error={logsQuery.error} />
          </div>
        )}

        {result && (
          <>
            {result.items.length ? (
              <ul className="divide-y divide-border">
                {result.items.map((log) => (
                  <li
                    key={log.id}
                    className="grid gap-1.5 px-5 py-3.5 transition-colors hover:bg-muted/20"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusDotBadge status="finished">{log.action}</StatusDotBadge>
                        <strong className="text-sm font-semibold text-foreground">
                          {log.targetTable}
                        </strong>
                        {log.eventId && (
                          <Link
                            href={`/super-admin/events/${encodeURIComponent(log.eventId)}`}
                            className="text-xs font-medium text-accent-foreground hover:underline"
                          >
                            · {eventNameById.get(log.eventId) ?? log.eventId}
                          </Link>
                        )}
                      </div>
                      <time className="text-xs text-muted-foreground" dateTime={log.createdAt}>
                        {dateLabel(log.createdAt)} · {timeLabel(log.createdAt)} น.
                      </time>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      ผู้ดำเนินการ:{' '}
                      {log.actor
                        ? `${log.actor.fullName} (${log.actor.username})`
                        : log.userId ?? 'ระบบ'}
                      {log.ipAddress ? ` · IP ${log.ipAddress}` : ''}
                    </p>
                    {log.reason && <p className="text-sm text-foreground">เหตุผล: {log.reason}</p>}
                    {(log.oldValue !== null || log.newValue !== null) && (
                      <details className="vs-audit-details">
                        <summary>ดูรายละเอียดข้อมูลก่อน / หลัง</summary>
                        <div className="vs-audit-diff">
                          {log.oldValue !== null && (
                            <pre>{JSON.stringify(log.oldValue, null, 2)}</pre>
                          )}
                          {log.newValue !== null && (
                            <pre>{JSON.stringify(log.newValue, null, 2)}</pre>
                          )}
                        </div>
                      </details>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-5">
                <EmptyPanel
                  icon={History}
                  title="ไม่พบบันทึกเหตุการณ์ตามตัวกรอง"
                  description="ลองเปลี่ยนขอบเขตหรืองานกีฬาที่ต้องการตรวจสอบ"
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
    </PlatformLayout>
  );
}
