'use client';

import { ShadcnTextarea as Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

import { useMutation } from '@tanstack/react-query';
import { CalendarDays, GitBranch, Plus, MapPin, Clock3, FilterX } from 'lucide-react';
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
import {
  EmptyPanel,
  SearchField,
  StatusDotBadge,
  TableCard,
  TableFooter,
  TableToolbar,
  StatStrip,
} from '../control-ui';
import { Button, Input, Select } from '../primitives';
import { eventPath, type ScreenRoute } from '../routes';
import { bangkokInput, SelectField } from '../setup-screens';
import {
  Action,
  dateLabel,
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
  match.rankedEntries
    ? `รอบจัดอันดับ · ${match.rankedEntries.length} รายการสมัคร`
    : [match.homeId, match.awayId].map((id) => nameOf(data.teams, id) ?? 'รอคู่แข่งขัน').join(' — ');

const initialFilters = { search: '', sport: '', division: '', venue: '', status: '', date: '' };
const matchTone: Record<MatchStatus, 'neutral' | 'live' | 'finished' | 'warning' | 'danger'> = {
  scheduled: 'neutral',
  live: 'live',
  finished: 'finished',
  postponed: 'warning',
  cancelled: 'danger',
};

function ScheduleList({
  data,
  open,
  onDivisionFilterChange,
}: {
  data: EventData;
  open: (match: Match | undefined, opener: HTMLButtonElement) => void;
  onDivisionFilterChange?: (divisionId: string) => void;
}) {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  function filter(next: Partial<typeof filters>) {
    setFilters((current) => ({ ...current, ...next }));
    if ('division' in next) onDivisionFilterChange?.(next.division ?? '');
    setPage(1);
  }

  const divisionOptions = data.divisions.filter(
    ({ sportId }) => !filters.sport || sportId === filters.sport,
  );
  const search = filters.search.trim().toLocaleLowerCase('th');
  const matches = data.matches
    .filter((match) => {
      const division = divisionOptions.find(({ id }) => id === match.divisionId);
      if (filters.sport && !division) return false;
      if (filters.division && match.divisionId !== filters.division) return false;
      if (filters.venue && match.venueId !== filters.venue) return false;
      if (filters.status && match.matchStatus !== filters.status) return false;
      if (filters.date && !bangkokInput(match.startsAt).startsWith(filters.date)) return false;
      const text = [
        match.id,
        scheduleNumbers(match).matchNumber,
        division?.name ?? '',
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
    <div className="grid content-start gap-3">
      <StatStrip
        label="ภาพรวมตารางแข่งขัน"
        items={[
          {
            key: 'all',
            label: 'แมตช์ทั้งหมด',
            value: data.matches.length,
            icon: CalendarDays,
            caption: 'ภายในงานนี้',
          },
          {
            key: 'time',
            label: 'ยังไม่กำหนดเวลา',
            value: data.matches.filter(
              (m) => !m.startsAt && !['cancelled', 'finished'].includes(m.matchStatus),
            ).length,
            icon: Clock3,
            tone: 'warning',
            caption: 'ตรวจวันและเวลาก่อนแจ้งทีม',
          },
          {
            key: 'venue',
            label: 'ยังไม่ระบุสนาม',
            value: data.matches.filter(
              (m) => !m.venueId && !['cancelled', 'finished'].includes(m.matchStatus),
            ).length,
            icon: MapPin,
            caption: 'เพิ่มสนามเพื่อช่วยให้ทีมเตรียมตัว',
          },
        ]}
      />
      <TableCard>
        <TableToolbar countText={`${matches.length} แมตช์`}>
          <SearchField
            label="ค้นหาแมตช์"
            placeholder="ค้นหารหัสแมตช์, รุ่น หรือชื่อทีม..."
            value={filters.search}
            onChange={(value) => filter({ search: value })}
          />
          <Select
            aria-label="ชนิดกีฬา"
            value={filters.sport}
            onChange={(event) => filter({ sport: event.target.value, division: '' })}
            className="w-auto min-w-[130px]"
          >
            <option value="">ชนิดกีฬา: ทั้งหมด</option>
            {data.sports.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>
          <Select
            aria-label="รุ่นการแข่งขัน"
            value={filters.division}
            onChange={(event) => filter({ division: event.target.value })}
            className="w-auto min-w-[135px]"
          >
            <option value="">รุ่น: ทั้งหมด</option>
            {divisionOptions.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>
          <Select
            aria-label="สนามแข่งขัน"
            value={filters.venue}
            onChange={(event) => filter({ venue: event.target.value })}
            className="w-auto min-w-[130px]"
          >
            <option value="">สนาม: ทั้งหมด</option>
            {data.venues.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>
          <Select
            aria-label="สถานะแมตช์"
            value={filters.status}
            onChange={(event) => filter({ status: event.target.value })}
            className="w-auto min-w-[135px]"
          >
            <option value="">สถานะ: ทั้งหมด</option>
            {statusOptions.map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
          <Input
            type="date"
            aria-label="วันแข่งขัน (เวลาไทย)"
            value={filters.date}
            onChange={(event) => filter({ date: event.target.value })}
            className="w-auto min-w-[155px]"
          />
          {Object.values(filters).some(Boolean) && (
            <Button onClick={() => filter(initialFilters)}>
              <FilterX size={16} aria-hidden="true" />
              ล้างตัวกรอง
            </Button>
          )}
        </TableToolbar>

        {matches.length ? (
          <ul className="divide-y divide-border" aria-label="รายการแมตช์">
            {matches.slice((visiblePage - 1) * pageSize, visiblePage * pageSize).map((match) => (
              <li
                className="grid grid-cols-1 gap-3 px-4 py-3.5 transition-colors hover:bg-muted/25 md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_auto_auto] md:items-center md:gap-4 md:px-5"
                key={match.id}
              >
                <div className="min-w-0">
                  <strong className="block text-sm font-semibold text-foreground">
                    {participants(data, match)}
                  </strong>
                  <small className="mt-0.5 block text-xs text-muted-foreground">
                    {nameOf(data.divisions, match.divisionId)} · {match.round} · แมตช์{' '}
                    {scheduleNumbers(match).matchNumber}
                    <span className="sr-only"> · {match.id}</span>
                  </small>
                </div>
                <div className="min-w-0 text-xs">
                  <span className="block font-medium text-foreground">
                    {nameOf(data.venues, match.venueId) ?? 'ยังไม่ระบุสนาม'}
                  </span>
                  <small className="block text-muted-foreground">
                    {dateLabel(match.startsAt)} {match.startsAt && timeLabel(match.startsAt)}
                  </small>
                </div>
                <div>
                  <StatusDotBadge status={matchTone[match.matchStatus]}>
                    {matchStatusLabels[match.matchStatus]}
                  </StatusDotBadge>
                </div>
                <div className="flex md:justify-end">
                  <Button
                    aria-label={`เปิดรายละเอียด ${match.id}`}
                    onClick={(event) => open(match, event.currentTarget)}
                  >
                    เปิดรายละเอียด
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-5">
            <EmptyPanel
              icon={CalendarDays}
              title={data.matches.length ? 'ไม่พบแมตช์ตามตัวกรอง' : 'ยังไม่มีการแข่งขัน'}
              description={
                data.matches.length
                  ? 'ลองเปลี่ยนตัวกรองชนิดกีฬา สนาม หรือวันแข่งขัน'
                  : 'กดปุ่ม "สร้างแมตช์" หรือใช้เครื่องมือจัดตารางอัตโนมัติเพื่อเริ่มต้น'
              }
            />
          </div>
        )}

        <TableFooter
          page={visiblePage}
          totalPages={pages}
          totalItems={matches.length}
          unit="แมตช์"
          onPrev={() => setPage(visiblePage - 1)}
          onNext={() => setPage(visiblePage + 1)}
        />
      </TableCard>
    </div>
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

export function ScheduleManagement(props: {
  route: ScreenRoute;
  data: EventData;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
}) {
  return <ScheduleWorkspace key={props.data.event.slug} {...props} />;
}

function ScheduleWorkspace({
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
  const [filteredDivision, setFilteredDivision] = useState('');
  const [saved, setSaved] = useState(false);
  const [discard, setDiscard] = useState<{ href?: string }>();
  const [conflict, setConflict] = useState<ScheduleConflict>();
  const [overrideReason, setOverrideReason] = useState('');
  const opener = useRef<HTMLButtonElement>();
  const createButton = useRef<HTMLButtonElement>(null);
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
      else if (createButton.current) createButton.current.focus();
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
      const ranking = data.divisions.some(
        ({ id, format }) => id === draft.divisionId && format === 'ranking',
      );
      if (ranking && !match) {
        throw new AdapterError('VALIDATION', 'ใช้จัดตารางอัตโนมัติเพื่อสร้างรอบจัดอันดับ');
      }
      const entriesChanged =
        !ranking && (!match || draft.home !== initial.home || draft.away !== initial.away);
      if (!ranking && draft.home && draft.home === draft.away)
        throw new AdapterError('VALIDATION', 'ทีมเหย้าและทีมเยือนต้องเป็นคนละรายการสมัคร');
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
  const endPreview =
    startPreview &&
    draft &&
    Number(draft.durationMinutes) >= 5 &&
    Number(draft.durationMinutes) <= 480
      ? new Date(Date.parse(startPreview) + Number(draft.durationMinutes) * 60000).toISOString()
      : null;
  const division = data.divisions.find(({ id }) => id === draft?.divisionId);
  const entries = eligibleScheduleEntries(data.entries, data.teams, draft?.divisionId ?? '');

  const openMatch = (selected: Match | undefined, button: HTMLButtonElement) => {
    opener.current = button;
    const initial = formValues(data, selected);
    if (!selected && filteredDivision) {
      initial.divisionId = filteredDivision;
      initial.sportId = data.divisions.find((d) => d.id === filteredDivision)?.sportId ?? '';
    }
    save.reset();
    setConflict(undefined);
    setOverrideReason('');
    setEditor({ match: selected, initial, draft: initial });
    setSaved(false);
  };

  return (
    <EventAdminShell
      route={route}
      event={data.event}
      heading="ตารางแข่งขัน"
      subtitle="จัดการวัน เวลา สนาม และคู่แข่งขันของแต่ละแมตช์"
      headerActions={
        !editing && (!isReadonly(data.event) || data.divisions.length > 0) ? (
          <>
            {data.divisions.length > 0 && (
              <Action
                href={eventPath(
                  data.event.slug,
                  `/manage/bracket${filteredDivision ? `/${encodeURIComponent(filteredDivision)}` : ''}`,
                )}
              >
                <GitBranch size={15} aria-hidden="true" />
                เปิดสายแข่งขัน
              </Action>
            )}
            {!isReadonly(data.event) && (
              <Button
                ref={createButton}
                primary
                onClick={(event) => openMatch(undefined, event.currentTarget)}
              >
                <Plus size={16} aria-hidden="true" />
                สร้างแมตช์
              </Button>
            )}
          </>
        ) : undefined
      }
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
        <div className="mb-5 grid gap-3 rounded-xl border border-border bg-card p-4 text-sm sm:grid-cols-3">
          <p>
            <strong className="block">1. เตรียมคู่แข่งขัน</strong>
            <span className="text-muted-foreground">เลือกกีฬาและรุ่นที่มีรายการสมัคร</span>
            <Action href={eventPath(data.event.slug, '/manage/teams')}>ตรวจรายการสมัคร</Action>
          </p>
          <p>
            <strong className="block">2. กำหนดสนามและเวลา</strong>
            <span className="text-muted-foreground">ระบุเวลาไทยและระยะเวลาแข่งขัน</span>
            <Action href={eventPath(data.event.slug, '/manage/venues')}>จัดการสนาม</Action>
          </p>
          <p>
            <strong className="block">3. ตรวจแล้วบันทึก</strong>
            <span className="text-muted-foreground">ระบบตรวจช่วงเวลาซ้อนทับก่อนบันทึก</span>
          </p>
        </div>
        <ScheduleList data={data} open={openMatch} onDivisionFilterChange={setFilteredDivision} />
      </div>
      {draft && (
        <Card asChild className="p-4 sm:p-6">
          <form className="grid content-start gap-3 [overflow-wrap:anywhere]" onSubmit={submit}>
            <h2 ref={editorTitle} tabIndex={-1}>
              {match ? `รายละเอียดแมตช์ ${match.id}` : 'สร้างแมตช์'}
            </h2>
            {match && <p className="text-sm text-muted-foreground">{participants(data, match)}</p>}
            {readOnly && <Notice kind="warning">แมตช์นี้เปิดให้อ่านอย่างเดียว</Notice>}
            {save.isError && !conflict && <ErrorNotice error={save.error} />}
            <fieldset
              disabled={readOnly || save.isPending}
              className="m-0 grid min-w-0 grid-cols-1 items-start gap-3 border-0 p-0 min-[601px]:grid-cols-2"
            >
              {match ? (
                <>
                  <Field label="ชนิดกีฬา">
                    <Input readOnly value={nameOf(data.sports, draft.sportId) ?? ''} />
                  </Field>
                  <Field label="รุ่นการแข่งขัน">
                    <Input readOnly value={division?.name ?? ''} />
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
              {division?.format === 'ranking' ? (
                <div className="grid gap-2">
                  {match ? (
                    <ul
                      className="list-decimal space-y-1 pl-6 text-sm"
                      aria-label="ผู้เข้าแข่งขันรอบจัดอันดับ"
                    >
                      {match.rankedEntries?.map(({ entryId, teamName }) => (
                        <li key={entryId}>
                          {nameOf(data.entries, entryId) ?? teamName ?? 'ผู้เข้าแข่งขัน'}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Action href={eventPath(data.event.slug, '/manage/auto-schedule')}>
                      สร้างรอบจัดอันดับด้วยการจัดตารางอัตโนมัติ
                    </Action>
                  )}
                </div>
              ) : (
                (['home', 'away'] as const).map((side) => (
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
                        <option
                          key={entry.id}
                          value={entry.id}
                          disabled={entry.id === draft[side === 'home' ? 'away' : 'home']}
                        >
                          {entry.name}
                        </option>
                      ))}
                    </select>
                  </Field>
                ))
              )}
              <SelectField
                label="สนามแข่งขัน"
                optional
                value={draft.venueId}
                options={data.venues.map(({ id, name }) => [id, name])}
                onChange={(venueId) => change({ venueId })}
              />
              <Field label="วัน / เวลาเริ่ม (เวลาไทย)">
                <Input
                  type="datetime-local"
                  value={draft.startAt}
                  onChange={(event) => change({ startAt: event.target.value })}
                />
              </Field>
              <Field label="ระยะเวลา (นาที)">
                <Input
                  type="number"
                  min={5}
                  max={480}
                  required
                  value={draft.durationMinutes}
                  onChange={(event) => change({ durationMinutes: event.target.value })}
                />
              </Field>
              <Field label="รอบการแข่งขัน">
                <Input
                  type="number"
                  min={1}
                  max={100}
                  required
                  value={draft.roundNumber}
                  onChange={(event) => change({ roundNumber: event.target.value })}
                />
              </Field>
              <Field label="เลขแมตช์">
                <Input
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
              <p className="text-sm text-muted-foreground">
                {dateLabel(startPreview, 'long')} · {timeLabel(startPreview)}
                {endPreview && (
                  <>
                    {' '}
                    ถึง {dateLabel(endPreview)} · {timeLabel(endPreview)} (เวลาไทย)
                  </>
                )}
              </p>
            )}
            <div className="flex flex-wrap items-end gap-2 [&>a]:w-full [&>a]:flex-[1_1_100%] [&>button]:w-full [&>button]:flex-[1_1_100%] min-[761px]:[&>a]:w-auto min-[761px]:[&>a]:flex-[0_1_15rem] min-[761px]:[&>button]:w-auto min-[761px]:[&>button]:flex-[0_1_15rem]">
              {!readOnly && (match || division?.format !== 'ranking') && (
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
        </Card>
      )}
      {discard && (
        <Modal title="ละทิ้งการเปลี่ยนแปลงหรือไม่" onClose={() => setDiscard(undefined)}>
          <p>ข้อมูลที่ยังไม่ได้บันทึกจะหายไป</p>
          <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
            <Button onClick={() => setDiscard(undefined)}>แก้ไขต่อ</Button>
            <Button primary onClick={closeEditor}>
              ละทิ้งการเปลี่ยนแปลง
            </Button>
          </div>
        </Modal>
      )}
      {conflict && (
        <Modal
          title="พบช่วงเวลาแข่งขันซ้อนทับ"
          closeDisabled={save.isPending}
          onClose={() => setConflict(undefined)}
        >
          <Notice kind="warning">ยังไม่บันทึกแมตช์ กรุณาเปลี่ยนเวลา สนาม หรือคู่แข่งขัน</Notice>
          <ul className="grid content-start gap-3">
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
            <div className="grid content-start gap-3">
              {save.isError && !(save.error instanceof ScheduleConflict) && (
                <ErrorNotice error={save.error} />
              )}
              <Field label="เหตุผลหากต้องการบันทึกแบบบังคับ (Override Conflict)">
                <Textarea
                  rows={2}
                  minLength={3}
                  maxLength={1000}
                  disabled={save.isPending}
                  value={overrideReason}
                  placeholder="ระบุเหตุผลอย่างน้อย 3 ตัวอักษรเพื่อยืนยันบันทึกแม้เวลาซ้อนทับ"
                  onChange={(ev) => setOverrideReason(ev.target.value)}
                />
              </Field>
              <Button
                disabled={save.isPending || overrideReason.trim().length < 3}
                onClick={() => {
                  if (busy.current || readOnly) return;
                  busy.current = true;
                  save.mutate({ ...editor, override: { reason: overrideReason.trim() } });
                }}
              >
                {save.isPending ? 'กำลังบันทึก…' : 'ยืนยันบันทึกแม้เวลาซ้อนทับ'}
              </Button>
            </div>
          )}
          <Button primary disabled={save.isPending} onClick={() => setConflict(undefined)}>
            กลับแก้ไขเวลา
          </Button>
        </Modal>
      )}
    </EventAdminShell>
  );
}
