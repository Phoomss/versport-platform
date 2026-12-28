'use client';

import {
  ArrowRight,
  Award,
  BarChart3,
  CalendarDays,
  ExternalLink,
  FileBadge,
  Medal,
  Trophy,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  EmptyPanel,
  SearchField,
  StatStrip,
  StatusDotBadge,
  TableCard,
  TableToolbar,
} from '../control-ui';
import type { TeamWorkspaceData } from '../contracts';
import { MedalTable } from '../public-competition/medals';
import { TeamCrest } from '../team-crest';
import type { TeamOperationalSummary } from './operation-ui';

type StandingRow = {
  entryId: string;
  divisionId: string;
  groupName: string | null;
  rank: number;
  points: number;
  needsManualTieBreak: boolean;
};

type MedalFilter = 'all' | 'gold' | 'silver' | 'bronze' | 'other';

const medalConfig = {
  gold: {
    label: 'เหรียญทอง',
    shortLabel: 'ทอง',
    cardClass: 'border-amber-200 bg-amber-50 text-amber-900',
    rankClass: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  silver: {
    label: 'เหรียญเงิน',
    shortLabel: 'เงิน',
    cardClass: 'border-border bg-muted text-foreground',
    rankClass: 'bg-muted text-foreground border-border',
  },
  bronze: {
    label: 'เหรียญทองแดง',
    shortLabel: 'ทองแดง',
    cardClass: 'border-orange-200 bg-orange-50 text-orange-900',
    rankClass: 'bg-orange-100 text-orange-900 border-orange-300',
  },
} as const;

export function TeamPlacementsPanel({
  data,
  standings = [],
  hasOperations,
  isPublic,
  publicMedalsHref,
  summary,
  onOpenSportResults,
  onOpenCertificates,
  onOpenMatches,
}: {
  data: TeamWorkspaceData;
  standings?: StandingRow[];
  hasOperations: boolean;
  isPublic: boolean;
  publicMedalsHref: string;
  summary?: TeamOperationalSummary;
  onOpenSportResults: (sportId: string) => void;
  onOpenCertificates: () => void;
  onOpenMatches: () => void;
}) {
  const [search, setSearch] = useState('');
  const [medalFilter, setMedalFilter] = useState<MedalFilter>('all');

  const { event, divisions, sports, placements } = data;
  const team = data.teams[0];
  const medalRow = data.medals.find(({ teamId }) => teamId === team?.id);
  const goldCount = medalRow?.gold ?? placements.filter((p) => p.medalType === 'gold').length;
  const silverCount = medalRow?.silver ?? placements.filter((p) => p.medalType === 'silver').length;
  const bronzeCount = medalRow?.bronze ?? placements.filter((p) => p.medalType === 'bronze').length;
  const totalMedals = goldCount + silverCount + bronzeCount;

  const divisionById = new Map(divisions.map((d) => [d.id, d]));
  const sportById = new Map(sports.map((s) => [s.id, s]));

  const enrichedPlacements = placements
    .map((placement) => {
      const division = divisionById.get(placement.divisionId);
      const sport = division ? sportById.get(division.sportId) : undefined;
      return {
        ...placement,
        divisionName: division?.name ?? 'รุ่นการแข่งขัน',
        sportId: sport?.id,
        sportName: sport?.name ?? 'กีฬา',
      };
    })
    .sort((a, b) => a.rank - b.rank || a.sportName.localeCompare(b.sportName));

  const query = search.trim().toLowerCase();
  const filteredPlacements = enrichedPlacements.filter((row) => {
    if (medalFilter === 'gold' && row.medalType !== 'gold') return false;
    if (medalFilter === 'silver' && row.medalType !== 'silver') return false;
    if (medalFilter === 'bronze' && row.medalType !== 'bronze') return false;
    if (
      medalFilter === 'other' &&
      (row.medalType === 'gold' || row.medalType === 'silver' || row.medalType === 'bronze')
    )
      return false;
    if (query) {
      const hay = `${row.sportName} ${row.divisionName} อันดับ ${row.rank}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  function resetFilters() {
    setSearch('');
    setMedalFilter('all');
  }

  return (
    <div className="grid min-w-0 gap-5">
      {/* 1. 4-Column Clickable Medal KPI StatStrip */}
      <StatStrip
        label="สรุปเหรียญรางวัลและอันดับของทีม"
        items={[
          {
            key: 'gold',
            label: 'เหรียญทอง',
            value: goldCount,
            caption: goldCount > 0 ? 'คลิกเพื่อกรองเหรียญทอง' : 'ยังไม่มีเหรียญทอง',
            icon: Medal,
            tone: goldCount > 0 ? 'warning' : 'default',
            active: medalFilter === 'gold',
            onClick: () => setMedalFilter((c) => (c === 'gold' ? 'all' : 'gold')),
          },
          {
            key: 'silver',
            label: 'เหรียญเงิน',
            value: silverCount,
            caption: silverCount > 0 ? 'คลิกเพื่อกรองเหรียญเงิน' : 'ยังไม่มีเหรียญเงิน',
            icon: Medal,
            tone: 'default',
            active: medalFilter === 'silver',
            onClick: () => setMedalFilter((c) => (c === 'silver' ? 'all' : 'silver')),
          },
          {
            key: 'bronze',
            label: 'เหรียญทองแดง',
            value: bronzeCount,
            caption: bronzeCount > 0 ? 'คลิกเพื่อกรองเหรียญทองแดง' : 'ยังไม่มีเหรียญทองแดง',
            icon: Medal,
            tone: 'default',
            active: medalFilter === 'bronze',
            onClick: () => setMedalFilter((c) => (c === 'bronze' ? 'all' : 'bronze')),
          },
          {
            key: 'total',
            label: 'รวมเหรียญ / อันดับ',
            value: totalMedals,
            caption: `ประกาศอันดับแล้ว ${placements.length} รุ่น`,
            icon: Trophy,
            tone: totalMedals > 0 ? 'live' : 'default',
            active: medalFilter === 'all',
            onClick: resetFilters,
          },
        ]}
      />

      {/* 2. Team Medal Summary Banner */}
      {team && medalRow && (
        <Card className="border-border bg-card shadow-xs">
          <CardContent className="grid items-center gap-4 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div className="flex min-w-0 items-center gap-3.5">
              <TeamCrest name={team.name} logoUrl={team.logoUrl} size="lg" highlighted />
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusDotBadge status="finished">
                    อันดับที่ {medalRow.rank} ในตารางเหรียญรวม
                  </StatusDotBadge>
                  {medalRow.totalPoints > 0 && (
                    <Badge variant="outline" className="font-numeric tabular-nums">
                      {medalRow.totalPoints} คะแนนรวม
                    </Badge>
                  )}
                </div>
                <h2 className="mt-1 text-lg font-bold text-foreground sm:text-xl">{team.name}</h2>
                <p className="text-xs text-muted-foreground">
                  สรุปเหรียญรางวัลอย่างเป็นทางการในงาน {event.title}
                </p>
              </div>
            </div>

            <ul className="grid grid-cols-3 gap-2.5 sm:min-w-[270px]" aria-label="เหรียญของทีม">
              {(['gold', 'silver', 'bronze'] as const).map((type) => (
                <li
                  key={type}
                  className={`grid justify-items-center gap-1 rounded-xl border px-3 py-2.5 text-center ${medalConfig[type].cardClass}`}
                >
                  <Medal size={16} aria-hidden="true" />
                  <span className="text-[0.7rem] font-semibold">
                    {medalConfig[type].shortLabel}
                  </span>
                  <strong className="font-numeric text-2xl font-bold leading-none tabular-nums">
                    {medalRow[type]}
                  </strong>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* 3. Main 2-Column Content: Placements List + Standings & Medal Table */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        {/* Left Column: Detailed Placements by Division */}
        <section aria-labelledby="team-placements-list" className="grid min-w-0 gap-4">
          <TableCard>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-4 sm:px-5">
              <div>
                <h2 id="team-placements-list" className="text-base font-bold text-foreground">
                  อันดับและเหรียญรางวัลแยกตามรุ่น
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  แสดงทุกรุ่นการแข่งขันที่มีการประกาศอันดับอย่างเป็นทางการแล้ว
                </p>
              </div>
              <Badge variant="secondary" className="font-numeric tabular-nums">
                {placements.length} รายการ
              </Badge>
            </div>

            {placements.length > 0 && (
              <>
                <TableToolbar
                  className="border-b border-border"
                  countText={`แสดง ${filteredPlacements.length} จาก ${placements.length} รายการ`}
                >
                  <SearchField
                    label="ค้นหาอันดับตามกีฬาหรือรุ่น"
                    placeholder="ค้นหาชื่อกีฬาหรือรุ่นการแข่งขัน..."
                    value={search}
                    onChange={setSearch}
                  />
                  {(query || medalFilter !== 'all') && (
                    <ShadcnButton type="button" variant="outline" onClick={resetFilters}>
                      ล้างตัวกรอง
                    </ShadcnButton>
                  )}
                </TableToolbar>

                <div
                  role="group"
                  aria-label="กรองตามประเภทเหรียญ"
                  className="flex flex-wrap items-center gap-1.5 border-b border-border bg-muted/20 px-4 py-2.5 sm:px-5"
                >
                  {(
                    [
                      ['all', 'ทั้งหมด'],
                      ['gold', 'เหรียญทอง'],
                      ['silver', 'เหรียญเงิน'],
                      ['bronze', 'เหรียญทองแดง'],
                      ['other', 'อันดับอื่น'],
                    ] as const
                  ).map(([key, label]) => (
                    <ShadcnButton
                      key={key}
                      type="button"
                      size="sm"
                      variant={medalFilter === key ? 'default' : 'ghost'}
                      aria-pressed={medalFilter === key}
                      onClick={() => setMedalFilter(key)}
                      className="h-auto min-h-11 px-3 text-xs"
                    >
                      {label}
                    </ShadcnButton>
                  ))}
                </div>
              </>
            )}

            {filteredPlacements.length > 0 ? (
              <ul className="divide-y divide-border">
                {filteredPlacements.map((row) => {
                  const medal =
                    row.medalType && row.medalType in medalConfig
                      ? medalConfig[row.medalType as keyof typeof medalConfig]
                      : undefined;
                  return (
                    <li
                      key={row.id}
                      className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-muted/25 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span
                          className={`inline-flex size-10 shrink-0 items-center justify-center rounded-xl border font-numeric text-sm font-bold tabular-nums ${
                            medal?.rankClass ?? 'border-border bg-muted/60 text-foreground'
                          }`}
                        >
                          #{row.rank}
                        </span>
                        <div className="min-w-0 [overflow-wrap:anywhere]">
                          <strong className="block text-sm font-bold text-foreground">
                            {row.sportName}
                          </strong>
                          <p className="text-xs text-muted-foreground">{row.divisionName}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                        <Badge variant="outline" className={medal?.cardClass}>
                          อันดับ {row.rank}
                          {medal && ` · ${medal.label}`}
                        </Badge>
                        {row.sportId && (
                          <ShadcnButton
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenSportResults(row.sportId!)}
                            className="px-3 text-xs"
                          >
                            <CalendarDays size={14} aria-hidden="true" />
                            ดูผลแข่ง
                          </ShadcnButton>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="p-4 sm:p-6">
                <EmptyPanel
                  icon={Award}
                  title={
                    placements.length > 0
                      ? 'ไม่พบอันดับหรือเหรียญตามเงื่อนไขที่เลือก'
                      : 'ยังไม่มีการประกาศอันดับและเหรียญรางวัลของทีม'
                  }
                  description={
                    placements.length > 0
                      ? 'ลองล้างตัวกรองเพื่อดูอันดับทั้งหมดของทีม'
                      : 'เมื่อผู้จัดงานรับรองผลและสรุปอันดับในแต่ละรุ่น รายการจะแสดงที่นี่ทันที'
                  }
                  action={
                    placements.length > 0 ? (
                      <ShadcnButton type="button" variant="outline" onClick={resetFilters}>
                        แสดงทั้งหมด
                      </ShadcnButton>
                    ) : (
                      <ShadcnButton type="button" variant="outline" onClick={onOpenMatches}>
                        <CalendarDays size={15} aria-hidden="true" />
                        ดูตารางและผลการแข่งขัน
                      </ShadcnButton>
                    )
                  }
                />
              </div>
            )}
          </TableCard>
        </section>

        {/* Right Column: Standings + Medal Table + Certificate Shortcut */}
        <div className="grid min-w-0 gap-5">
          {/* Group / Round-Robin Standings */}
          <Card asChild>
            <section aria-labelledby="team-standings">
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
                <CardTitle id="team-standings" className="flex items-center gap-2 text-base">
                  <BarChart3 size={17} aria-hidden="true" className="text-accent-foreground" />
                  ตารางคะแนนของทีม
                </CardTitle>
                <span className="text-xs font-medium text-muted-foreground">
                  {standings.length} รุ่น
                </span>
              </CardHeader>
              <CardContent>
                {standings.length > 0 ? (
                  <ul className="divide-y divide-border rounded-xl border border-border">
                    {standings.map(
                      ({ entryId, divisionId, groupName, rank, points, needsManualTieBreak }) => {
                        const division = divisionById.get(divisionId);
                        const sport = division ? sportById.get(division.sportId) : undefined;
                        return (
                          <li
                            key={entryId}
                            className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-3 text-sm [overflow-wrap:anywhere]"
                          >
                            <div className="min-w-0">
                              <strong className="block text-sm font-semibold text-foreground">
                                {[sport?.name, division?.name].filter(Boolean).join(' · ') ||
                                  'รุ่นการแข่งขัน'}
                              </strong>
                              {groupName && (
                                <span className="text-xs text-muted-foreground">
                                  กลุ่ม {groupName}
                                </span>
                              )}
                            </div>
                            <StatusDotBadge status={needsManualTieBreak ? 'warning' : 'finished'}>
                              อันดับ {rank} · {points} คะแนน
                              {needsManualTieBreak && ' · รอตัดสินอันดับ'}
                            </StatusDotBadge>
                          </li>
                        );
                      },
                    )}
                  </ul>
                ) : (
                  <EmptyPanel
                    icon={BarChart3}
                    title="ยังไม่มีตารางคะแนนรอบแบ่งกลุ่ม"
                    description="ตารางคะแนนจะแสดงสำหรับรุ่นที่เป็นระบบพบกันหมดหรือรอบกลุ่ม"
                  />
                )}
              </CardContent>
            </section>
          </Card>

          {/* Team Medal Table */}
          {data.medals.length > 0 && (
            <Card>
              <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 pb-3">
                <CardTitle className="text-base">สรุปเหรียญในตารางรวม</CardTitle>
                {isPublic && (
                  <ShadcnButton
                    asChild
                    variant="ghost"
                    size="sm"
                    className="h-auto min-h-9 px-2 text-xs text-accent-foreground"
                  >
                    <Link href={publicMedalsHref}>
                      ดูทุกทีม <ExternalLink size={13} aria-hidden="true" />
                    </Link>
                  </ShadcnButton>
                )}
              </CardHeader>
              <CardContent className="pt-0">
                <div className="min-w-0 overflow-hidden rounded-xl border border-border [&_caption]:!m-0 [&_caption]:!px-3 [&_caption]:!py-2 [&_caption]:!text-sm [&_col:last-child]:!w-[20%] [&_table]:!border-spacing-y-0 [&_th]:[overflow-wrap:anywhere] [&_thead_th]:!bg-muted/60 [&_thead_th]:!py-2">
                  <MedalTable rows={data.medals} label={event.teamLabel} />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Contextual Next Step: Certificates */}
          {hasOperations && (
            <Card className="border-border bg-card shadow-xs">
              <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-accent text-accent-foreground">
                    <FileBadge size={19} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <strong className="block text-sm font-bold text-foreground">
                      เกียรติบัตรอิเล็กทรอนิกส์ (E-Certificate)
                    </strong>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {summary && summary.certificatesReady > 0
                        ? `มีเกียรติบัตรพร้อมดาวน์โหลดแล้ว ${summary.certificatesReady} ฉบับ`
                        : 'ตรวจสอบสถานะการออกเกียรติบัตรและดาวน์โหลดไฟล์ PDF ของทีม'}
                    </p>
                  </div>
                </div>
                <ShadcnButton
                  type="button"
                  variant={summary && summary.certificatesReady > 0 ? 'default' : 'outline'}
                  size="sm"
                  onClick={onOpenCertificates}
                >
                  ไปหน้าเกียรติบัตร
                  <ArrowRight size={14} aria-hidden="true" />
                </ShadcnButton>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
