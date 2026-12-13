'use client';

import { useId, useState } from 'react';
import type { EventData } from './contracts';
import { Button, FormField, Select } from './primitives';
import { eventPath, type ScreenRoute } from './routes';
import { bangkokInput } from './setup-screens';
import { Action, dateLabel, Empty, MatchCard, matchStatusLabels, Notice } from './ui';

const initialFilters = { date: '', sport: '', status: '' };
const readonlyMessages = {
  pending: 'งานนี้รออนุมัติ · เปิดให้อ่านอย่างเดียว',
  suspended: 'งานนี้ถูกระงับ · เปิดให้อ่านอย่างเดียว',
  archived: 'งานนี้เก็บถาวร · เปิดให้อ่านอย่างเดียว',
};

export function Scorekeeper({ route, data }: { route: ScreenRoute; data: EventData }) {
  const [filters, setFilters] = useState(initialFilters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filtersId = useId();
  const { event, divisions, matches, sports } = data;
  const back = eventPath(event.slug, '/scorekeeper');
  const readonly =
    event.status in readonlyMessages
      ? readonlyMessages[event.status as keyof typeof readonlyMessages]
      : undefined;
  if (route.section === 'score') {
    const match = matches[0];
    return (
      <>
        {readonly && <Notice kind="warning">{readonly}</Notice>}
        {match && <MatchCard match={match} data={data} scorekeeper />}
        <Notice kind="warning">ยังไม่เปิดให้บันทึกคะแนน · ดูรายละเอียดได้อย่างเดียว</Notice>
        <Action href={back}>กลับแมตช์ที่ได้รับมอบหมาย</Action>
      </>
    );
  }

  const matchDate = (value: string | null) => bangkokInput(value).slice(0, 10) || 'unscheduled';
  const dates = [...new Set(matches.map(({ startsAt }) => matchDate(startsAt)))].sort();
  const matchesInView = matches.filter(
    (match) =>
      (!filters.date || filters.date === matchDate(match.startsAt)) &&
      (!filters.sport ||
        divisions.some(
          ({ id, sportId }) => id === match.divisionId && sportId === filters.sport,
        )) &&
      (!filters.status || filters.status === match.matchStatus),
  );
  return (
    <>
      <p className="vs-muted">เฉพาะกีฬาที่ได้รับมอบหมาย · ข้อมูลตัวอย่าง</p>
      {readonly && <Notice kind="warning">{readonly}</Notice>}
      {!sports.length ? (
        <Empty>ยังไม่ได้รับมอบหมายชนิดกีฬา</Empty>
      ) : (
        <>
          <Button
            aria-expanded={filtersOpen}
            aria-controls={filtersId}
            onClick={() => setFiltersOpen(!filtersOpen)}
          >
            กรองแมตช์
          </Button>
          <div id={filtersId} hidden={!filtersOpen}>
            <section className="vs-card vs-stack" aria-label="ตัวกรองแมตช์ที่ได้รับมอบหมาย">
              <FormField label="วันที่แข่งขัน (เวลาไทย)">
                <Select
                  value={filters.date}
                  onChange={(e) => setFilters({ ...filters, date: e.target.value })}
                >
                  <option value="">ทุกวัน</option>
                  {dates.map((day) => (
                    <option key={day} value={day}>
                      {day === 'unscheduled'
                        ? 'รอยืนยันวัน'
                        : dateLabel(`${day}T00:00:00+07:00`, 'long')}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="ชนิดกีฬา">
                <Select
                  value={filters.sport}
                  onChange={(e) => setFilters({ ...filters, sport: e.target.value })}
                >
                  <option value="">กีฬาที่ได้รับมอบหมายทั้งหมด</option>
                  {sports.map(({ id, name }) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="สถานะแมตช์">
                <Select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <option value="">ทุกสถานะ</option>
                  {Object.entries(matchStatusLabels).map(([status, label]) => (
                    <option key={status} value={status}>
                      {label}
                    </option>
                  ))}
                </Select>
              </FormField>
              <Button onClick={() => setFilters(initialFilters)}>ล้างตัวกรอง</Button>
            </section>
          </div>
          {matchesInView.length ? (
            <section className="vs-stack" aria-label="รายการแมตช์ที่ได้รับมอบหมาย">
              {matchesInView.map((match) => (
                <MatchCard
                  key={match.id}
                  {...{ match, data }}
                  scorekeeper
                  href={`${back}/matches/${encodeURIComponent(match.id)}`}
                />
              ))}
            </section>
          ) : (
            <Empty>{matches.length ? 'ไม่พบแมตช์ตามตัวกรอง' : 'ยังไม่มีแมตช์ที่ได้รับมอบหมาย'}</Empty>
          )}
        </>
      )}
    </>
  );
}
