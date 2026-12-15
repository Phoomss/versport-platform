'use client';

import { useQuery } from '@tanstack/react-query';
import { History, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { tenantListAuditLogsApi } from '../../../lib/api-event-admin-extended';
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
import { Button, Select } from '../primitives';
import { dateLabel, ErrorNotice, Notice, timeLabel } from '../ui';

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
    <TableCard>
      <TableToolbar countText={result ? `แสดง ${result.pagination.total} รายการ` : undefined}>
        <SearchField
          label="ค้นหา Action"
          placeholder="ค้นหา Action (เช่น SCORE_SUBMITTED, MATCH_OFFICIALIZED)..."
          value={action}
          onChange={(value) => {
            setAction(value);
            setPage(1);
          }}
        />
        <Select
          aria-label="หมวดตารางข้อมูล"
          className="w-auto min-w-[185px]"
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
        <Button onClick={() => void logsQuery.refetch()} disabled={logsQuery.isFetching}>
          <RefreshCw size={15} aria-hidden="true" />
          รีเฟรช
        </Button>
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
                  </p>
                  {log.reason && <p className="text-sm text-foreground">เหตุผล: {log.reason}</p>}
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
            <div className="p-5">
              <EmptyPanel
                icon={History}
                title="ไม่พบบันทึกเหตุการณ์ตามตัวกรอง"
                description="ประวัติการสร้างและแก้ไขข้อมูลในงานกีฬานี้จะถูกบันทึกไว้ที่นี่อัตโนมัติ"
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
  );
}
