'use client';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import type { CompetitionData, CompetitionMatch } from './view-data';
import { Button, FormField, Input } from '../primitives';
import { eventPath, type ScreenRoute } from '../routes';
import { Action, dateLabel, Empty, MatchCard, matchStatusLabels, resultStatusLabels } from '../ui';
import {
  filterKeys,
  FilterSelect,
  Heading,
  useFilters,
  withFilters,
  type Option,
} from './controls';

const dayFormat = new Intl.DateTimeFormat('sv-SE', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Asia/Bangkok',
});
const shortDate = new Intl.DateTimeFormat('th-TH', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

function isoDay(date: string | null) {
  return date ? dayFormat.format(new Date(date)) : '';
}

function localLabel(day: string, short = false) {
  const date = `${day}T00:00:00Z`;
  return short ? shortDate.format(new Date(date)) : dateLabel(date, 'long');
}

function daysAround(value: string) {
  const base = Date.parse(`${value}T00:00:00Z`);
  return [-1, 0, 1].map((offset) =>
    new Date(base + offset * 86_400_000).toISOString().slice(0, 10),
  );
}

export function CompetitionList({ route, data }: { route: ScreenRoute; data: CompetitionData }) {
  const results = route.section === 'results';
  const { params, setFilters, clear } = useFilters();
  const panel = useId();
  const [expanded, setExpanded] = useState(false);
  const filterHeading = useRef<HTMLHeadingElement>(null);
  const filterTrigger = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  useEffect(() => {
    if (expanded) filterHeading.current?.focus();
    else if (restoreFocus.current) {
      filterTrigger.current?.focus();
      restoreFocus.current = false;
    }
  }, [expanded]);
  const day = params.get('date') ?? '';
  const sport = params.get('sport') ?? '';
  const team = params.get('team') ?? '';
  const venue = params.get('venue') ?? '';
  const status = params.get('status') ?? '';
  const division = params.get('division') ?? '';
  const active = [day, sport, team, venue, status, division].some(Boolean);
  const sports = data.sports.map((item): Option => [item.id, item.name]);
  const divisions = data.divisions.map((item): Option => [
    item.id,
    `${data.sports.find((sport) => sport.id === item.sportId)?.name ?? ''} · ${item.name}`,
  ]);
  const baseline = results
    ? data.matches.filter(
        (match) => match.scoreDisplay !== null || match.matchStatus === 'finished',
      )
    : data.matches;
  const dates = [
    ...new Set(baseline.map((match) => isoDay(match.startsAt)).filter(Boolean)),
  ].sort();
  const focusDay =
    /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(Date.parse(day)) ? day : dates[0];
  const sportByDivision = new Map(data.divisions.map((item) => [item.id, item.sportId]));
  const matched = baseline
    .filter(
      (match) =>
        (!day || isoDay(match.startsAt) === day) &&
        (!sport || sportByDivision.get(match.divisionId) === sport) &&
        (!team || [match.homeId, match.awayId].includes(team)) &&
        (!venue || match.venueId === venue) &&
        (!division || match.divisionId === division) &&
        (!status || (results ? match.resultStatus : match.matchStatus) === status),
    )
    .sort(
      (a, b) =>
        (results
          ? Number(b.matchStatus === 'finished') - Number(a.matchStatus === 'finished')
          : 0) || (a.startsAt ?? '\uffff').localeCompare(b.startsAt ?? '\uffff'),
    );
  const path = (tail: string) => eventPath(data.event.slug, tail);
  const bracket = firstBracket(data, division);
  const statuses = results ? resultStatusLabels : matchStatusLabels;
  function closeFilters() {
    restoreFocus.current = true;
    setExpanded(false);
  }
  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const draft = new FormData(event.currentTarget);
    setFilters(
      Object.fromEntries(
        filterKeys.filter((key) => draft.has(key)).map((key) => [key, String(draft.get(key))]),
      ),
    );
    closeFilters();
  }
  function cards(matches: CompetitionMatch[]) {
    return matches.map((match) => {
      const url = new URL(
        withFilters(path(`/matches/${match.id}`), params),
        'https://versport.invalid',
      );
      if (results) url.searchParams.set('from', 'results');
      return (
        <MatchCard
          key={match.id}
          match={match}
          data={data}
          href={url.pathname + url.search}
          featured
          published={data.published}
        />
      );
    });
  }
  if (!results && !expanded && baseline.length > 0 && !matched.length) {
    return (
      <section className="vs-competition">
        <Heading title={route.title}>ไม่พบข้อมูลตามตัวกรอง</Heading>
        <div className="vs-card vs-competition-empty">
          <Empty>
            <strong>ไม่พบการแข่งขันที่ตรงกับตัวกรอง</strong>
            <span>ลองล้างตัวกรองแล้วค้นหาอีกครั้ง</span>
          </Empty>
        </div>
        <Button primary onClick={clear}>
          ล้างตัวกรอง
        </Button>
        <Button ref={filterTrigger} onClick={() => setExpanded(true)}>
          แก้ไขตัวกรอง
        </Button>
      </section>
    );
  }
  return (
    <section className="vs-competition">
      {(!expanded || results) && (
        <Heading title={route.title}>
          {results
            ? 'ผลการแข่งขันตามสถานะการรับรอง'
            : day && focusDay === day
              ? `${localLabel(day)} · ${data.event.title}`
              : `${data.event.title} · ทุกวัน`}
        </Heading>
      )}
      {(!expanded || results) && (
        <div className="vs-competition-controls">
          <label className="vs-competition-select">
            <span>กีฬา:</span>
            <FilterSelect
              aria-label="กีฬา"
              all="ทั้งหมด"
              options={sports}
              value={sport}
              onChange={(e) => setFilters({ sport: e.target.value, division: '' })}
            />
          </label>
          {results ? (
            <label className="vs-competition-select">
              <span>วันที่:</span>
              <FilterSelect
                aria-label="วันที่"
                all="ทุกวัน"
                options={dates.map((date) => [date, localLabel(date, true)])}
                value={day}
                onChange={(e) => setFilters({ date: e.target.value })}
              />
            </label>
          ) : (
            <Button
              ref={filterTrigger}
              aria-expanded={expanded}
              aria-controls={panel}
              onClick={() => setExpanded(!expanded)}
            >
              ตัวกรองเพิ่มเติม
            </Button>
          )}
        </div>
      )}
      <div id={panel} hidden={!expanded}>
        {expanded && (
          <form
            className={results ? 'vs-card vs-stack' : 'vs-competition vs-filter-screen'}
            key={params.toString()}
            onSubmit={apply}
          >
            {results ? (
              <h2 ref={filterHeading} tabIndex={-1}>
                ตัวกรองการแข่งขัน
              </h2>
            ) : (
              <header className="vs-competition-heading">
                <h1 ref={filterHeading} tabIndex={-1}>
                  ตัวกรองการแข่งขัน
                </h1>
                <p>เลือกหลายเงื่อนไขร่วมกัน</p>
              </header>
            )}
            <div className="vs-form-grid">
              {!results && (
                <FormField label="กีฬา">
                  <FilterSelect name="sport" options={sports} all="ทั้งหมด" defaultValue={sport} />
                </FormField>
              )}
              {(results || data.published) && (
                <FormField label="รุ่นการแข่งขัน">
                  <FilterSelect
                    name="division"
                    options={divisions}
                    all="ทุกรุ่น"
                    defaultValue={division}
                  />
                </FormField>
              )}
              <FormField label={data.event.teamLabel}>
                <FilterSelect
                  name="team"
                  options={data.teams.map((item) => [item.id, item.name])}
                  all="ทั้งหมด"
                  defaultValue={team}
                />
              </FormField>
              {!results && (
                <FormField label="วันที่">
                  <Input type="date" name="date" defaultValue={day} />
                </FormField>
              )}
              <FormField label="สนาม">
                <FilterSelect
                  name="venue"
                  options={data.venues.map((item) => [item.id, item.name])}
                  all="ทุกสนาม"
                  defaultValue={venue}
                />
              </FormField>
              <FormField label="สถานะ">
                <FilterSelect
                  name="status"
                  options={Object.entries(statuses)}
                  all="ทุกสถานะ"
                  defaultValue={status}
                />
              </FormField>
            </div>
            <div className="vs-actions">
              <Button primary type="submit">
                แสดงผลการแข่งขัน
              </Button>
              <Button
                onClick={() => {
                  clear();
                  closeFilters();
                }}
              >
                ล้างตัวกรอง
              </Button>
              {!results && <Button onClick={closeFilters}>กลับตารางการแข่งขัน</Button>}
            </div>
          </form>
        )}
      </div>
      {expanded && !results ? null : (
        <>
          {!results && focusDay && (
            <div className="vs-competition-days" aria-label="เลือกวันที่">
              {daysAround(focusDay).map((date) => (
                <Button
                  key={date}
                  aria-pressed={day === date}
                  aria-label={`${localLabel(date, true)} · ${localLabel(date)}`}
                  onClick={() => setFilters({ date })}
                >
                  {localLabel(date, true)}
                </Button>
              ))}
            </div>
          )}
          {matched.length ? (
            <>
              <div
                className="vs-competition-list"
                aria-label={results ? 'รายการผลการแข่งขัน' : 'รายการแข่งขัน'}
              >
                {cards(matched.slice(0, 2))}
              </div>
              {!results && !expanded && (
                <Button onClick={clear} disabled={!active}>
                  ล้างตัวกรอง
                </Button>
              )}
            </>
          ) : (
            <Empty>
              {baseline.length
                ? 'ไม่พบการแข่งขันที่ตรงกับตัวกรอง'
                : results
                  ? 'ยังไม่มีผลการแข่งขัน'
                  : 'ยังไม่มีรายการแข่งขัน'}
            </Empty>
          )}
          {!matched.length && active && !expanded && <Button onClick={clear}>ล้างตัวกรอง</Button>}
          {results && (
            <>
              {matched.length > 0 && active && !expanded && (
                <Button onClick={clear}>ล้างตัวกรอง</Button>
              )}
              <div className="vs-actions">
                {(bracket || data.published) && (
                  <Action href={path(bracket ? `/bracket/${bracket}` : '/bracket')}>สายแข่งขัน</Action>
                )}
                <Action href={path('/medals')}>ตารางเหรียญ</Action>
              </div>
              <Button
                ref={filterTrigger}
                aria-expanded={expanded}
                aria-controls={panel}
                onClick={() => (expanded ? closeFilters() : setExpanded(true))}
              >
                ตัวกรองผลการแข่งขัน
              </Button>
            </>
          )}
          {matched.length > 2 && (
            <div className="vs-competition-list" aria-label="รายการเพิ่มเติม">
              {cards(matched.slice(2))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

function firstBracket(data: CompetitionData, division?: string) {
  const selectable = new Set(data.bracket.map((slot) => slot.matchId));
  const match =
    data.matches.find((item) => item.divisionId === division && selectable.has(item.id)) ??
    data.matches.find((item) => selectable.has(item.id));
  return match?.divisionId;
}
