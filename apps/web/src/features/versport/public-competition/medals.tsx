'use client';
import { useId, useState } from 'react';
import type { EventData, MedalRow } from '../contracts';
import { Button, FormField } from '../primitives';
import { eventPath, type ScreenRoute } from '../routes';
import { Action, Empty, Share } from '../ui';
import { FilterSelect, Heading, useFilters, withFilters } from './controls';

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
    <table className="vs-medal-table">
      <caption>สรุปเหรียญตามทีม</caption>
      <colgroup>
        <col />
        <col />
        <col />
        <col />
        <col />
        {showPoints && <col />}
      </colgroup>
      <thead>
        <tr>
          {['อันดับ', label, 'ทอง', 'เงิน', 'ทองแดง', ...(showPoints ? ['คะแนน'] : [])].map(
            (heading) => (
              <th key={heading} scope="col">
                {heading}
              </th>
            ),
          )}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.teamId}>
            <td>{String(row.rank).padStart(2, '0')}</td>
            <th scope="row">{row.team}</th>
            <td>{row.gold}</td>
            <td>{row.silver}</td>
            <td>{row.bronze}</td>
            {showPoints && <td>{row.totalPoints}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Medals({ route, data }: { route: ScreenRoute; data: EventData }) {
  const { params, setFilters, clear } = useFilters();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const panelId = useId();
  const division = params.get('division') ?? '';
  const team = params.get('team') ?? '';
  const scoped = division ? (data.medalsByDivision?.[division] ?? []) : data.medals;
  const rows = team ? scoped.filter((row) => row.teamId === team) : scoped;
  const shared = new Set(scoped.map((row) => row.rank)).size < scoped.length;
  const path = eventPath(data.event.slug, '/medals');
  return (
    <section className="vs-competition">
      <Heading title={route.title}>อันดับตามทอง → เงิน → ทองแดง → คะแนน</Heading>
      {rows.length ? (
        <MedalTable rows={rows} label={data.event.teamLabel} />
      ) : (
        <Empty>ยังไม่มีตารางเหรียญสำหรับรายการที่เลือก</Empty>
      )}
      {rows.length > 0 && (
        <p className="vs-muted">{shared ? 'มีอันดับร่วม · ' : ''}ข้อมูลจากอันดับที่เผยแพร่</p>
      )}
      <Share path={withFilters(path, params)} label="แชร์ตารางเหรียญ" primary />
      <Action href={eventPath(data.event.slug, '/results')}>กลับผลการแข่งขัน</Action>
      {(data.medals.length > 0 || division || team) && (
        <Button
          aria-expanded={filtersOpen}
          aria-controls={panelId}
          onClick={() => setFiltersOpen(!filtersOpen)}
        >
          กรองตารางเหรียญ
        </Button>
      )}
      <div id={panelId} hidden={!filtersOpen}>
        {filtersOpen && (
          <div className="vs-card vs-stack">
            <FormField label={data.event.teamLabel}>
              <FilterSelect
                all="ทุกทีม"
                value={team}
                options={data.teams.map((item) => [item.id, item.name])}
                onChange={(e) => setFilters({ team: e.target.value })}
              />
            </FormField>
            <FormField label="รุ่นการแข่งขัน">
              <FilterSelect
                all="ทุกรุ่น"
                value={division}
                options={data.divisions
                  .filter((item) => Object.hasOwn(data.medalsByDivision ?? {}, item.id))
                  .map((item) => [
                    item.id,
                    `${data.sports.find((sport) => sport.id === item.sportId)?.name ?? ''} · ${item.name}`,
                  ])}
                onChange={(e) => setFilters({ division: e.target.value })}
              />
            </FormField>
            <Button onClick={clear}>ล้างตัวกรอง</Button>
          </div>
        )}
      </div>
    </section>
  );
}
