'use client';

import { Medal, RotateCcw, Trophy } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { EventData, MedalRow } from '../contracts';
import { eventPath, type ScreenRoute } from '../routes';
import { FilterSelect, Heading, PublicShareButton, useFilters, withFilters } from './controls';

export function MedalTable({
  rows,
  label,
  showPoints = false,
}: {
  rows: MedalRow[];
  label: string;
  showPoints?: boolean;
}) {
  return (
    <Card className="overflow-hidden border-[#e3e8e1] bg-white shadow-[0_1px_3px_rgba(17,23,16,0.03)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[320px] border-collapse text-sm">
          <caption className="sr-only">สรุปเหรียญตามทีม</caption>
          <thead>
            <tr className="border-b border-[#e5eae3] bg-[#f8faf7] text-xs font-semibold text-[#4a564d]">
              <th scope="col" className="w-14 px-3 py-3 text-center">
                อันดับ
              </th>
              <th scope="col" className="px-3 py-3 text-left">
                {label}
              </th>
              <th scope="col" className="w-16 px-2 py-3 text-center">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#eab308]" aria-hidden="true" />
                  ทอง
                </span>
              </th>
              <th scope="col" className="w-16 px-2 py-3 text-center">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#94a3b8]" aria-hidden="true" />
                  เงิน
                </span>
              </th>
              <th scope="col" className="w-20 px-2 py-3 text-center">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#d97706]" aria-hidden="true" />
                  ทองแดง
                </span>
              </th>
              <th scope="col" className="w-16 px-3 py-3 text-center">
                รวม
              </th>
              {showPoints && (
                <th scope="col" className="w-16 px-3 py-3 text-center">
                  คะแนน
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eff3ee]">
            {rows.map((row) => {
              const total = row.gold + row.silver + row.bronze;
              const isTop3 = row.rank <= 3;
              return (
                <tr
                  key={row.teamId}
                  className="transition-colors hover:bg-[#f8faf7]"
                >
                  <td className="px-3 py-3 text-center">
                    <span
                      className={cn(
                        'inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold tabular-nums',
                        row.rank === 1
                          ? 'bg-[#fef3c7] text-[#92400e]'
                          : row.rank === 2
                            ? 'bg-[#f1f5f9] text-[#334155]'
                            : row.rank === 3
                              ? 'bg-[#ffedd5] text-[#9a3412]'
                              : 'text-[#525e55]',
                      )}
                    >
                      {row.rank}
                    </span>
                  </td>
                  <th
                    scope="row"
                    className={cn(
                      'px-3 py-3 text-left text-sm text-[#111710]',
                      isTop3 ? 'font-bold' : 'font-semibold',
                    )}
                  >
                    {row.team}
                  </th>
                  <td className="px-2 py-3 text-center font-bold tabular-nums text-[#111710]">
                    {row.gold}
                  </td>
                  <td className="px-2 py-3 text-center font-semibold tabular-nums text-[#3b463e]">
                    {row.silver}
                  </td>
                  <td className="px-2 py-3 text-center font-semibold tabular-nums text-[#3b463e]">
                    {row.bronze}
                  </td>
                  <td className="px-3 py-3 text-center font-extrabold tabular-nums text-[#2c5238]">
                    {total}
                  </td>
                  {showPoints && (
                    <td className="px-3 py-3 text-center font-semibold tabular-nums text-[#525e55]">
                      {row.totalPoints}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export function Medals({ route, data }: { route: ScreenRoute; data: EventData }) {
  const { params, setFilters, clear } = useFilters();
  const division = params.get('division') ?? '';
  const team = params.get('team') ?? '';
  const scoped = division ? (data.medalsByDivision?.[division] ?? []) : data.medals;
  const rows = team ? scoped.filter((row) => row.teamId === team) : scoped;
  const shared = new Set(scoped.map((row) => row.rank)).size < scoped.length;
  const path = eventPath(data.event.slug, '/medals');
  const availableDivisions = data.divisions.filter((item) =>
    Object.hasOwn(data.medalsByDivision ?? {}, item.id),
  );
  const hasFilters = Boolean(division || team);

  return (
    <div className="space-y-5">
      <Heading
        title={route.title}
        backHref={eventPath(data.event.slug, '/results')}
        backLabel="กลับผลการแข่งขัน"
      >
        เรียงอันดับตามเหรียญทอง → เงิน → ทองแดง → คะแนนรวม
      </Heading>

      {/* Inline Filter Bar */}
      {(data.teams.length > 0 || availableDivisions.length > 0) && (
        <Card className="border-[#e3e8e1] bg-white p-3.5 shadow-[0_1px_3px_rgba(17,23,16,0.03)] sm:p-4">
          <div className="flex flex-wrap items-end gap-3">
            <label className="grid min-w-[160px] flex-1 gap-1.5 text-xs font-semibold text-[#364038]">
              <span>{data.event.teamLabel}</span>
              <FilterSelect
                aria-label={data.event.teamLabel}
                all="ทุกทีม"
                value={team}
                options={data.teams.map((item) => [item.id, item.name])}
                onChange={(e) => setFilters({ team: e.target.value })}
              />
            </label>

            {availableDivisions.length > 0 && (
              <label className="grid min-w-[180px] flex-1 gap-1.5 text-xs font-semibold text-[#364038]">
                <span>รุ่นการแข่งขัน</span>
                <FilterSelect
                  aria-label="รุ่นการแข่งขัน"
                  all="ทุกรุ่น"
                  value={division}
                  options={availableDivisions.map((item) => [
                    item.id,
                    `${data.sports.find((sport) => sport.id === item.sportId)?.name ?? ''} · ${item.name}`,
                  ])}
                  onChange={(e) => setFilters({ division: e.target.value })}
                />
              </label>
            )}

            {hasFilters && (
              <ShadcnButton
                type="button"
                variant="ghost"
                onClick={clear}
                className="rounded-xl px-3 text-xs font-semibold text-[#4a564d] hover:bg-[#f2f6f0] hover:text-[#111710]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ล้างตัวกรอง</span>
              </ShadcnButton>
            )}
          </div>
        </Card>
      )}

      {/* Top 3 Highlight Podium (when viewing full event tally with >= 3 teams) */}
      {!hasFilters && rows.length >= 3 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {rows.slice(0, 3).map((row) => (
            <Card
              key={row.teamId}
              className="flex items-center gap-3.5 border-[#e3e8e1] bg-white p-4 shadow-[0_1px_3px_rgba(17,23,16,0.03)]"
            >
              <div
                className={cn(
                  'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-extrabold',
                  row.rank === 1
                    ? 'bg-[#fef3c7] text-[#92400e]'
                    : row.rank === 2
                      ? 'bg-[#f1f5f9] text-[#334155]'
                      : 'bg-[#ffedd5] text-[#9a3412]',
                )}
              >
                <Trophy className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <Badge className="rounded-full bg-[#eaf1e8] px-2 py-0 text-[0.7rem] font-bold text-[#235431]">
                    อันดับ {row.rank}
                  </Badge>
                </div>
                <p className="mt-1 truncate text-sm font-bold text-[#111710]">{row.team}</p>
                <p className="mt-0.5 text-xs text-[#525e55] tabular-nums">
                  ทอง {row.gold} · เงิน {row.silver} · ทองแดง {row.bronze}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Full Medal Table */}
      {rows.length > 0 ? (
        <>
          <MedalTable rows={rows} label={data.event.teamLabel} />
          <p className="text-xs text-[#647067]">
            {shared ? 'มีอันดับร่วม · ' : ''}ข้อมูลคำนวณจากผลการรับรองอันดับที่เผยแพร่แล้ว
          </p>
        </>
      ) : (
        <Card className="flex flex-col items-center gap-3 border-dashed border-[#cfd7cd] bg-white/80 px-6 py-12 text-center shadow-none">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf1e8] text-[#2c5238]">
            <Medal className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-base font-bold text-[#111710]">
            ยังไม่มีตารางเหรียญสำหรับรายการที่เลือก
          </p>
          {hasFilters && (
            <ShadcnButton
              type="button"
              variant="outline"
              onClick={clear}
              className="mt-1 rounded-full border-[#cdd5cb] bg-white px-5 text-sm font-semibold text-[#111710]"
            >
              ดูตารางเหรียญทั้งหมด
            </ShadcnButton>
          )}
        </Card>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <PublicShareButton
          path={withFilters(path, params)}
          label="แชร์ตารางเหรียญ / QR"
          title="แชร์ตารางเหรียญรางวัล"
          primary
        />
      </div>
    </div>
  );
}
