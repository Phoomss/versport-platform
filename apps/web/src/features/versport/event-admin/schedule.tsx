'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useAuthMode } from '../auth/provider';
import {
  AdapterError,
  type EventData,
  type Match,
  type MatchSlot,
  type MatchStatus,
  type VersportAdapter,
} from '../contracts';
import { Button, StatusChip } from '../primitives';
import { eventPath, type ScreenRoute } from '../routes';
import { bangkokInput, SelectField } from '../setup-screens';
import {
  Action,
  dateLabel,
  Empty,
  ErrorNotice,
  Field,
  matchStatusLabels,
  Modal,
  Notice,
  timeLabel,
} from '../ui';
import {
  editableMatchStatuses,
  eligibleScheduleEntries,
  ScheduleConflict,
  scheduleLocked,
  scheduleNumbers,
} from './schedule-model';
import { EventAdminShell, isReadonly } from './shell';

const pageSize = 10;
const legacyEntry = 'legacy-entry';
const statusOptions = Object.entries(matchStatusLabels) as [MatchStatus, string][];
const nameOf = (items: { id: string; name: string }[], id: string) =>
  items.find((item) => item.id === id)?.name;
const participants = (data: EventData, match: Match) =>
  [match.homeId, match.awayId].map((id) => nameOf(data.teams, id) ?? 'รอคู่แข่งขัน').join(' — ');

const initialFilters = { search: '', sport: '', division: '', venue: '', status: '', date: '' };

function ScheduleList({
  data,
  open,
}: {
  data: EventData;
  open: (match: Match | undefined, opener: HTMLButtonElement) => void;
}) {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  function filter(next: Partial<typeof filters>) {
    setFilters((current) => ({ ...current, ...next }));
    setPage(1);
  }

  const divisionOptions = data.divisions.filter(
    ({ sportId }) => !filters.sport || sportId === filters.sport,
  );
  const search = filters.search.trim().toLocaleLowerCase('th');
  const matches = data.matches
    .filter((match) => {
      const division = divisionOptions.find(({ id }) => id === match.divisionId);
      if (!division || (filters.division && division.id !== filters.division)) return false;
      if (filters.venue && match.venueId !== filters.venue) return false;
      if (filters.status && match.matchStatus !== filters.status) return false;
      if (filters.date && !bangkokInput(match.startsAt).startsWith(filters.date)) return false;
      const text = [
        match.id,
        scheduleNumbers(match).matchNumber,
        division.name,
        participants(data, match),
      ].join(' ');
      return text.toLocaleLowerCase('th').includes(search);
    })
    .sort((a, b) => {
      if (a.startsAt !== b.startsAt) {
        if (!a.startsAt) return 1;
        if (!b.startsAt) return -1;
        const difference = Date.parse(a.startsAt) - Date.parse(b.startsAt);
        if (difference) return difference;
      }
      const left = scheduleNumbers(a);
      const right = scheduleNumbers(b);
      return left.roundNumber - right.roundNumber || left.matchNumber - right.matchNumber;
    });
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  const visiblePage = Math.min(page, pages);

  return (
    <div className="vs-stack vs-schedule">
      {(!isReadonly(data.event) || data.divisions.length > 0) && (
        <div className="vs-actions vs-schedule-actions">
          {!isReadonly(data.event) && (
            <Button primary onClick={(event) => open(undefined, event.currentTarget)}>
              สร้างแมตช์
            </Button>
          )}
          {data.divisions.length > 0 && (
            <Action
              href={eventPath(
                data.event.slug,
                `/manage/bracket${filters.division ? `/${encodeURIComponent(filters.division)}` : ''}`,
              )}
            >
              เปิดสายแข่งขัน
            </Action>
          )}
        </div>
      )}
      <section className="vs-card vs-form-grid vs-schedule-filters" aria-label="ตัวกรองตารางแข่งขัน">
        <Field label="ค้นหาแมตช์">
          <input
            type="search"
            value={filters.search}
            onChange={(event) => filter({ search: event.target.value })}
          />
        </Field>
        <FilterSelect
          label="ชนิดกีฬา"
          value={filters.sport}
          options={data.sports.map(({ id, name }) => [id, name])}
          onChange={(sport) => filter({ sport, division: '' })}
        />
        <FilterSelect
          label="รุ่นการแข่งขัน"
          value={filters.division}
          options={divisionOptions.map(({ id, name }) => [id, name])}
          onChange={(division) => filter({ division })}
        />
        <FilterSelect
          label="สนามแข่งขัน"
          value={filters.venue}
          options={data.venues.map(({ id, name }) => [id, name])}
          onChange={(venue) => filter({ venue })}
        />
        <FilterSelect
          label="สถานะแมตช์"
          value={filters.status}
          options={statusOptions}
          onChange={(status) => filter({ status })}
        />
        <Field label="วันแข่งขัน (เวลาไทย)">
          <input
            type="date"
            value={filters.date}
            onChange={(event) => filter({ date: event.target.value })}
          />
        </Field>
      </section>
      <p className="vs-muted" role="status">
        {matches.length} แมตช์
      </p>
      {matches.length ? (
        <ul className="vs-card vs-schedule-records" aria-label="รายการแมตช์">
          {matches.slice((visiblePage - 1) * pageSize, visiblePage * pageSize).map((match) => (
            <li className="vs-management-record vs-schedule-record" key={match.id}>
              <div>
                <strong>
                  {match.id} · {participants(data, match)}
                </strong>
                <small>
                  {nameOf(data.divisions, match.divisionId)} · {match.round} · แมตช์{' '}
                  {scheduleNumbers(match).matchNumber}
                </small>
              </div>
              <div>
                {nameOf(data.venues, match.venueId) ?? 'ยังไม่ระบุสนาม'}
                <small>
                  {dateLabel(match.startsAt)} {match.startsAt && timeLabel(match.startsAt)}
                </small>
              </div>
              <StatusChip
                status={
                  match.matchStatus === 'live' || match.matchStatus === 'finished'
                    ? match.matchStatus
                    : undefined
                }
              >
                {matchStatusLabels[match.matchStatus]}
              </StatusChip>
              <Button
                aria-label={`เปิดรายละเอียด ${match.id}`}
                onClick={(event) => open(match, event.currentTarget)}
              >
                เปิดรายละเอียด
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>{data.matches.length ? 'ไม่พบแมตช์ตามตัวกรอง' : 'ยังไม่มีการแข่งขัน'}</Empty>
      )}
      {pages > 1 && (
        <nav className="vs-actions" aria-label="หน้ารายการแมตช์">
          <Button disabled={visiblePage === 1} onClick={() => setPage(visiblePage - 1)}>
            ก่อนหน้า
          </Button>
          <span>
            หน้า {visiblePage} / {pages}
          </span>
          <Button disabled={visiblePage === pages} onClick={() => setPage(visiblePage + 1)}>
            ถัดไป
          </Button>
        </nav>
      )}
    </div>
  );
}

function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: [string, string][];
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">ทั้งหมด</option>
        {options.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </Field>
  );
}

function formValues(data: EventData, match?: Match) {
  const entryValue = (slot: 1 | 2, teamId = '') => {
    if (!teamId) return '';
    const entry =
      match?.entries?.find((item) => item.slot === slot)?.entryId ??
      data.entries.find((item) => item.divisionId === match?.divisionId && item.teamId === teamId)
        ?.id;
    return entry && (data.entries.find(({ id }) => id === entry)?.status ?? 'active') === 'active'
      ? entry
      : legacyEntry;
  };
  const numbers = match ? scheduleNumbers(match) : { roundNumber: 1, matchNumber: 1 };
  return {
    sportId: data.divisions.find(({ id }) => id === match?.divisionId)?.sportId ?? '',
    divisionId: match?.divisionId ?? '',
    venueId: match?.venueId ?? '',
    home: entryValue(1, match?.homeId),
    away: entryValue(2, match?.awayId),
    roundNumber: String(numbers.roundNumber),
    matchNumber: String(numbers.matchNumber),
    startAt: bangkokInput(match?.startsAt),
    durationMinutes: String(match?.duration ?? 60),
    status: match?.matchStatus ?? ('scheduled' as MatchStatus),
  };
}

function bangkokDraftIso(value: string) {
  if (!value) return null;
  const date = new Date(`${value}+07:00`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

type Draft = ReturnType<typeof formValues>;

export function ScheduleManagement({
  route,
  data,
  adapter,
  refresh,
}: {
  route: ScreenRoute;
  data: EventData;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
}) {
  const router = useRouter();
  const mode = useAuthMode();
  const [editor, setEditor] = useState<{ match?: Match; initial: Draft; draft: Draft }>();
  const [saved, setSaved] = useState(false);
  const [discard, setDiscard] = useState<{ href?: string }>();
  const [conflict, setConflict] = useState<ScheduleConflict>();
  const [overrideReason, setOverrideReason] = useState('');
  const opener = useRef<HTMLButtonElement>();
  const editorTitle = useRef<HTMLHeadingElement>(null);
  const listTitle = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);
  const busy = useRef(false);
  const editing = Boolean(editor);
  const dirty = Boolean(
    editor &&
    Object.keys(editor.draft).some(
      (key) => editor.draft[key as keyof Draft] !== editor.initial[key as keyof Draft],
    ),
  );
  const match = editor?.match && data.matches.find(({ id }) => id === editor.match?.id);
  const readOnly =
    isReadonly(data.event) || Boolean(editor?.match && (!match || scheduleLocked(match)));

  useEffect(() => {
    if (editing) editorTitle.current?.focus();
    else if (restoreFocus.current) {
      restoreFocus.current = false;
      if (opener.current?.isConnected) opener.current.focus();
      else listTitle.current?.focus();
    }
  }, [editing]);

  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [dirty]);

  const save = useMutation({
    async mutationFn({
      match,
      draft,
      initial,
      override,
    }: NonNullable<typeof editor> & { override?: { reason: string } }) {
      const entriesChanged = !match || draft.home !== initial.home || draft.away !== initial.away;
      const entries: MatchSlot[] = [];
      if (entriesChanged) {
        for (const [index, entryId] of [draft.home, draft.away].entries()) {
          if (entryId === legacyEntry)
            throw new AdapterError('VALIDATION', 'เลือกหรือถอดคู่แข่งขันเดิมที่ไม่มีรายการสมัครใช้งาน');
          if (entryId) entries.push({ entryId, slot: index + 1 });
        }
      }
      const startAt = bangkokDraftIso(draft.startAt);
      if (startAt === undefined)
        throw new AdapterError('VALIDATION', 'วันและเวลาแข่งขันไม่ถูกต้อง', ['startAt']);
      const command = {
        venueId: draft.venueId || null,
        roundNumber: Number(draft.roundNumber),
        matchNumber: Number(draft.matchNumber),
        startAt: match && draft.startAt === initial.startAt ? undefined : startAt,
        durationMinutes: Number(draft.durationMinutes),
        status: draft.status,
        entries: entriesChanged ? entries : undefined,
        ...(override ? { overrideConflict: true, overrideReason: override.reason.trim() } : {}),
      };
      if (match) await adapter.updateScheduleMatch(data.event.slug, match.id, command);
      else
        await adapter.createScheduleMatch(data.event.slug, {
          ...command,
          divisionId: draft.divisionId,
        });
      await refresh();
    },
    onSuccess() {
      restoreFocus.current = true;
      setEditor(undefined);
      setConflict(undefined);
      setOverrideReason('');
      setSaved(true);
    },
    onError(error) {
      if (error instanceof ScheduleConflict) setConflict(error);
    },
    onSettled() {
      busy.current = false;
    },
    retry: false,
  });

  function change(patch: Partial<Draft>) {
    setEditor((current) => current && { ...current, draft: { ...current.draft, ...patch } });
    if (save.isError) save.reset();
  }
  function closeEditor() {
    restoreFocus.current = true;
    setEditor(undefined);
    setDiscard(undefined);
    setConflict(undefined);
    save.reset();
    if (discard?.href) router.push(discard.href);
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editor && !readOnly && !busy.current && dirty) {
      busy.current = true;
      save.mutate(editor);
    }
  }

  const draft = editor?.draft;
  const startPreview = draft && bangkokDraftIso(draft.startAt);
  const division = data.divisions.find(({ id }) => id === draft?.divisionId);
  const entries = eligibleScheduleEntries(data.entries, data.teams, draft?.divisionId ?? '');

  return (
    <EventAdminShell
      route={route}
      event={data.event}
      heading="ตารางแข่งขัน"
      onNavigate={(href) => {
        if (busy.current) return false;
        if (!dirty) return true;
        setDiscard({ href });
        return false;
      }}
    >
      {saved && (
        <Notice kind="success">
          {mode === 'real' ? 'บันทึกตารางการแข่งขันแล้ว' : 'บันทึกตารางการแข่งขันแล้ว (จำลอง)'}
        </Notice>
      )}
      <div hidden={editing} ref={listTitle} tabIndex={-1}>
        <ScheduleList
          data={data}
          open={(selected, button) => {
            opener.current = button;
            const initial = formValues(data, selected);
            setEditor({ match: selected, initial, draft: initial });
            setSaved(false);
          }}
        />
      </div>
      {draft && (
        <form className="vs-card vs-stack vs-schedule" onSubmit={submit}>
          <h2 ref={editorTitle} tabIndex={-1}>
            {match ? `รายละเอียดแมตช์ ${match.id}` : 'สร้างแมตช์'}
          </h2>
          {match && <p className="vs-muted">{participants(data, match)}</p>}
          {readOnly && <Notice kind="warning">แมตช์นี้เปิดให้อ่านอย่างเดียว</Notice>}
          {save.isError && !conflict && <ErrorNotice error={save.error} />}
          <fieldset
            disabled={readOnly || save.isPending}
            className="vs-ea-fieldset vs-form-grid vs-ea-form-grid"
          >
            {match ? (
              <>
                <Field label="ชนิดกีฬา">
                  <input readOnly value={nameOf(data.sports, draft.sportId) ?? ''} />
                </Field>
                <Field label="รุ่นการแข่งขัน">
                  <input readOnly value={division?.name ?? ''} />
                </Field>
              </>
            ) : (
              <>
                <SelectField
                  label="ชนิดกีฬา"
                  value={draft.sportId}
                  options={data.sports
                    .filter(({ active }) => active)
                    .map(({ id, name }) => [id, name])}
                  onChange={(sportId) => change({ sportId, divisionId: '', home: '', away: '' })}
                />
                <SelectField
                  label="รุ่นการแข่งขัน"
                  value={draft.divisionId}
                  options={data.divisions
                    .filter(({ sportId }) => sportId === draft.sportId)
                    .map(({ id, name }) => [id, name])}
                  onChange={(divisionId) => change({ divisionId, home: '', away: '' })}
                />
              </>
            )}
            {(['home', 'away'] as const).map((side) => (
              <Field key={side} label={side === 'home' ? 'ทีมเหย้า' : 'ทีมเยือน'}>
                <select
                  value={draft[side]}
                  onChange={(event) => change({ [side]: event.target.value })}
                  disabled={!division}
                >
                  <option value="">รอคู่แข่งขัน</option>
                  {editor?.initial[side] === legacyEntry && (
                    <option value={legacyEntry}>
                      {nameOf(
                        data.teams,
                        side === 'home' ? (match?.homeId ?? '') : (match?.awayId ?? ''),
                      )}{' '}
                      (คู่แข่งขันเดิม)
                    </option>
                  )}
                  {entries.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.name}
                    </option>
                  ))}
                </select>
              </Field>
            ))}
            <SelectField
              label="สนามแข่งขัน"
              optional
              value={draft.venueId}
              options={data.venues.map(({ id, name }) => [id, name])}
              onChange={(venueId) => change({ venueId })}
            />
            <Field label="วัน / เวลาเริ่ม (เวลาไทย)">
              <input
                type="datetime-local"
                value={draft.startAt}
                onChange={(event) => change({ startAt: event.target.value })}
              />
            </Field>
            <Field label="ระยะเวลา (นาที)">
              <input
                type="number"
                min={5}
                max={480}
                required
                value={draft.durationMinutes}
                onChange={(event) => change({ durationMinutes: event.target.value })}
              />
            </Field>
            <Field label="รอบการแข่งขัน">
              <input
                type="number"
                min={1}
                max={100}
                required
                value={draft.roundNumber}
                onChange={(event) => change({ roundNumber: event.target.value })}
              />
            </Field>
            <Field label="เลขแมตช์">
              <input
                type="number"
                min={1}
                max={1000}
                required
                value={draft.matchNumber}
                onChange={(event) => change({ matchNumber: event.target.value })}
              />
            </Field>
            <Field label="สถานะแมตช์">
              <select
                value={draft.status}
                onChange={(event) => change({ status: event.target.value as MatchStatus })}
              >
                {statusOptions
                  .filter(
                    ([status]) =>
                      status === draft.status ||
                      editableMatchStatuses.some((editable) => editable === status),
                  )
                  .map(([status, label]) => (
                    <option key={status} value={status}>
                      {label}
                    </option>
                  ))}
              </select>
            </Field>
          </fieldset>
          {startPreview && (
            <p className="vs-muted">
              {dateLabel(startPreview, 'long')} · {timeLabel(startPreview)}
            </p>
          )}
          <div className="vs-actions vs-schedule-actions">
            {!readOnly && (
              <Button type="submit" primary disabled={save.isPending || !dirty}>
                {save.isPending
                  ? 'กำลังบันทึก'
                  : mode === 'real'
                    ? 'ตรวจและบันทึก'
                    : 'ตรวจและบันทึก (จำลอง)'}
              </Button>
            )}
            <Button
              disabled={save.isPending}
              onClick={() => (dirty ? setDiscard({}) : closeEditor())}
            >
              กลับตาราง
            </Button>
          </div>
        </form>
      )}
      {discard && (
        <Modal title="ละทิ้งการเปลี่ยนแปลงหรือไม่" onClose={() => setDiscard(undefined)}>
          <p>ข้อมูลที่ยังไม่ได้บันทึกจะหายไป</p>
          <div className="vs-actions">
            <Button onClick={() => setDiscard(undefined)}>แก้ไขต่อ</Button>
            <Button primary onClick={closeEditor}>
              ละทิ้งการเปลี่ยนแปลง
            </Button>
          </div>
        </Modal>
      )}
      {conflict && (
        <Modal title="พบช่วงเวลาแข่งขันซ้อนทับ" onClose={() => setConflict(undefined)}>
          <Notice kind="warning">ยังไม่บันทึกแมตช์ กรุณาเปลี่ยนเวลา สนาม หรือคู่แข่งขัน</Notice>
          <ul className="vs-stack">
            {conflict.collisions.map((item) => (
              <li key={item.matchId}>
                <strong>{item.matchId}</strong> · {dateLabel(item.startsAt)} ·{' '}
                {timeLabel(item.startsAt)}–{timeLabel(item.endsAt)}
                {item.venueId && <div>สนาม: {nameOf(data.venues, item.venueId)}</div>}
                {item.teamIds.length > 0 && (
                  <div>ทีม: {item.teamIds.map((id) => nameOf(data.teams, id) ?? id).join(', ')}</div>
                )}
              </li>
            ))}
          </ul>
          {mode === 'real' && editor && (
            <div className="vs-stack">
              <Field label="เหตุผลหากต้องการบันทึกแบบบังคับ (Override Conflict)">
                <textarea
                  rows={2}
                  minLength={3}
                  maxLength={1000}
                  value={overrideReason}
                  placeholder="ระบุเหตุผลอย่างน้อย 3 ตัวอักษรเพื่อยืนยันบันทึกแม้เวลาซ้อนทับ"
                  onChange={(ev) => setOverrideReason(ev.target.value)}
                />
              </Field>
              <Button
                disabled={save.isPending || overrideReason.trim().length < 3}
                onClick={() => {
                  if (busy.current) return;
                  busy.current = true;
                  save.mutate({ ...editor, override: { reason: overrideReason.trim() } });
                }}
              >
                {save.isPending ? 'กำลังบันทึก…' : 'ยืนยันบันทึกแม้เวลาซ้อนทับ'}
              </Button>
            </div>
          )}
          <Button primary onClick={() => setConflict(undefined)}>
            กลับแก้ไขเวลา
          </Button>
        </Modal>
      )}
    </EventAdminShell>
  );
}
