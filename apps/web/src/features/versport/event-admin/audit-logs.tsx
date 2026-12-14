'use client';

import { useQuery } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { tenantListAuditLogsApi } from '../../../lib/api-event-admin-extended';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import type { ManagementData } from '../contracts';
import { Button, FormField, Input, Select, StatusChip } from '../primitives';
import { dateLabel, Empty, ErrorNotice, Notice, timeLabel } from '../ui';

const targetTables = [
  ['', 'ทุกตารางข้อมูล'],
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

export function TenantAuditLogs({
  data,
  request,
}: {
  data: ManagementData;
  request: AuthorizedRequestFn;
}) {
  const slug = data.event.slug;
  const [action, setAction] = useState('');
  const [targetTable, setTargetTable] = useState('');
  const [page, setPage] = useState(1);

  const logsQuery = useQuery({
    queryKey: ['versport', 'private', 'manage', slug, 'audit-logs', action, targetTable, page],
    queryFn: () =>
      request((token) =>
        tenantListAuditLogsApi(token, slug, {
          ...(action.trim() ? { action: action.trim() } : {}),
          ...(targetTable ? { targetTable } : {}),
          page,
          limit: 20,
        }),
      ),
  });

  const result = logsQuery.data;

  return (
    <section className="vs-card vs-stack">
      <div className="vs-sa-filters">
        <FormField label="ค้นหา Action">
          <Input
            type="search"
            placeholder="เช่น SCORE_SUBMITTED, MATCH_OFFICIALIZED…"
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setPage(1);
            }}
          />
        </FormField>
        <FormField label="หมวดตารางข้อมูล">
          <Select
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
                  </p>
                  {log.reason && <p>เหตุผล: {log.reason}</p>}
                  {(log.oldValue !== null || log.newValue !== null) && (
                    <details className="vs-audit-details">
                      <summary>ดูรายละเอียดก่อน / หลัง</summary>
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

          <nav className="vs-ea-pagination" aria-label="หน้าบันทึกเหตุการณ์งานกีฬา">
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
  );
}
