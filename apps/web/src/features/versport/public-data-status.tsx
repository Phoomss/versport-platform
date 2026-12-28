'use client';

import { RefreshCw } from 'lucide-react';
import { ShadcnButton } from '@/components/ui/button';
import type { EventData, PublicDataSection } from './contracts';

export function publicDataUnavailable(data: EventData, sections: PublicDataSection[]) {
  return sections.some((section) => data.unavailableSections?.includes(section));
}

const labels: Record<PublicDataSection, string> = {
  sports: 'กีฬาและรุ่นแข่งขัน',
  venues: 'สนาม',
  teams: 'ทีม',
  news: 'ข่าวสาร',
  tickers: 'ข่าวด่วน',
  media: 'ภาพกิจกรรม',
  matches: 'ตารางและผลการแข่งขัน',
  medals: 'ตารางเหรียญ',
  entries: 'รายการสมัคร',
  placements: 'อันดับรายรุ่น',
};

export function PublicDataStatus({
  data,
  live,
  onRetry,
  refreshing,
  refreshError,
  updatedAt,
}: {
  data: EventData;
  live?: boolean;
  onRetry?: () => void;
  refreshing?: boolean;
  refreshError?: boolean;
  updatedAt?: number;
}) {
  const failed = data.unavailableSections ?? [];
  const warning = failed.length > 0 || refreshError;
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm">
      <div role={warning ? 'status' : undefined} className="min-w-0 space-y-1">
        {warning ? (
          <>
            <p className="font-semibold text-foreground">
              {refreshError ? 'อัปเดตข้อมูลไม่สำเร็จ กำลังแสดงข้อมูลก่อนหน้า' : 'ข้อมูลบางส่วนโหลดไม่สำเร็จ'}
            </p>
            {failed.length > 0 && (
              <p className="text-muted-foreground">
                {failed.map((key) => labels[key]).join(' · ')}
              </p>
            )}
          </>
        ) : (
          <p className="text-muted-foreground">
            ข้อมูลจากผู้จัดการแข่งขัน
            {data.event.status === 'active' && (live ? ' · เชื่อมต่อคะแนนสดแล้ว' : ' · อัปเดตเป็นระยะ')}
          </p>
        )}
        {updatedAt ? (
          <p className="text-xs text-muted-foreground">
            อัปเดตล่าสุด{' '}
            {new Intl.DateTimeFormat('th-TH', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              timeZone: 'Asia/Bangkok',
            }).format(updatedAt)}{' '}
            น.
          </p>
        ) : null}
      </div>
      {onRetry && (
        <ShadcnButton type="button" variant="outline" disabled={refreshing} onClick={onRetry}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          {refreshing ? 'กำลังอัปเดต…' : warning ? 'ลองอีกครั้ง' : 'อัปเดตข้อมูล'}
        </ShadcnButton>
      )}
    </div>
  );
}
