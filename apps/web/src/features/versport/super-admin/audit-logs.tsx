'use client';

import { useQuery } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { Button, FormField, Input, Select, StatusChip } from '../primitives';
import type { ScreenRoute } from '../routes';
import { dateLabel, Empty, ErrorNotice, Notice, timeLabel } from '../ui';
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
    >
      <section className="vs-card vs-stack">
        <div className="vs-sa-filters vs-audit-filters">
          <FormField label="ขอบเขตบันทึก">
            <Select
              value={scope}
              onChange={(e) => {
                setScope(e.target.value as 'all' | 'platform' | 'tenant');
                setPage(1);
              }}
            >
              <option value="all">ทั้งหมด (แพลตฟอร์ม + งานกีฬา)</option>
              <option value="platform">เฉพาะระดับแพลตฟอร์ม</option>
              <option value="tenant">เฉพาะระดับงานกีฬา</option>
            </Select>
          </FormField>
          <FormField label="กรองตามงานกีฬา">
            <Select
              value={eventId}
              onChange={(e) => {
                setEventId(e.target.value);
                setPage(1);
              }}
            >
              <option value="">ทุกงานกีฬา</option>
              {data.events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.name}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="ค้นหา Action (เช่น EVENT_CREATED)">
            <Input
              type="search"
              placeholder="ระบุชื่อ Action…"
              value={action}
              onChange={(e) => {
                setAction(e.target.value);
                setPage(1);
              }}
            />
          </FormField>
          <Button onClick={() => void logsQuery.refetch()} disabled={logsQuery.isFetching}>
            <RefreshCw size={16} aria-hidden="true" />
            รีเฟรช
          </Button>
        </div>

        {logsQuery.isPending && <Notice>กำลังโหลดบันทึกเหตุการณ์…</Notice>}
        {logsQuery.isError && <ErrorNotice error={logsQuery.error} />}

        {result && (
          <>
            {result.items.length ? (
              <ul className="vs-audit-list">
                {result.items.map((log) => (
                  <li key={log.id} className="vs-audit-item">
                    <div className="vs-audit-head">
                      <div className="vs-audit-title">
                        <StatusChip status="finished">{log.action}</StatusChip>
                        <strong>{log.targetTable}</strong>
                        {log.eventId && (
                          <span className="vs-muted">
                            · {eventNameById.get(log.eventId) ?? log.eventId}
                          </span>
                        )}
                      </div>
                      <time className="vs-muted" dateTime={log.createdAt}>
                        {dateLabel(log.createdAt)} · {timeLabel(log.createdAt)} น.
                      </time>
                    </div>
                    <p className="vs-muted">
                      ผู้ดำเนินการ:{' '}
                      {log.actor
                        ? `${log.actor.fullName} (${log.actor.username})`
                        : log.userId ?? 'ระบบ'}
                      {log.ipAddress ? ` · IP ${log.ipAddress}` : ''}
                    </p>
                    {log.reason && <p>เหตุผล: {log.reason}</p>}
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
              <Empty>ไม่พบบันทึกเหตุการณ์ตามตัวกรอง</Empty>
            )}

            <nav className="vs-sa-pagination" aria-label="หน้าบันทึกเหตุการณ์">
              <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                ก่อนหน้า
              </Button>
              <span role="status">
                หน้า {result.pagination.page} / {Math.max(1, result.pagination.totalPages)} ·{' '}
                {result.pagination.total} รายการ
              </span>
              <Button
                disabled={page >= Math.max(1, result.pagination.totalPages)}
                onClick={() => setPage(page + 1)}
              >
                ถัดไป
              </Button>
            </nav>
          </>
        )}
      </section>
    </PlatformLayout>
  );
}
