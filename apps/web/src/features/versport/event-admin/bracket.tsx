'use client';

import { Input } from '../primitives';
import { Card } from '@/components/ui/card';

import { useMutation } from '@tanstack/react-query';
import { GitBranch } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useAuthMode } from '../auth/provider';
import {
  AdapterError,
  type EventData,
  type Match,
  type MatchSlot,
  type VersportAdapter,
} from '../contracts';
import { EmptyPanel, SearchField, StatStrip, TableCard } from '../control-ui';
import { Button } from '../primitives';
import { BracketBoard, groupBracketRounds } from '../public-competition/bracket';
import { eventPath, type ScreenRoute } from '../routes';
import { SelectField } from '../setup-screens';
import {
  Action,
  ErrorNotice,
  Field,
  matchStatusLabels,
  Notice,
  Modal,
  RecordLink,
  resultStatusLabels,
} from '../ui';
import { bracketEdges, bracketEntryLimit, bracketLocked, bracketOrder } from './bracket-model';
import { eligibleScheduleEntries, scheduleLocked, scheduleNumbers } from './schedule-model';
import { isReadonly } from './shell';

const legacy = 'legacy-entry';
const slots: [string, string][] = [
  ['1', 'ช่อง A'],
  ['2', 'ช่อง B'],
];

export function ManageBracket({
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
  const [search, setSearch] = useState('');
  const visibleDivisions = data.divisions.filter((item) =>
    `${item.name} ${data.sports.find((sport) => sport.id === item.sportId)?.name ?? ''}`
      .toLocaleLowerCase('th')
      .includes(search.trim().toLocaleLowerCase('th')),
  );
  const division = data.divisions.find(({ id }) => id === route.resourceId);
  const slug = data.event.slug;
  if (route.resourceId && !division) return <Notice kind="error">ไม่พบรุ่นการแข่งขัน</Notice>;
  if (!division)
    return data.divisions.length ? (
      <TableCard className="p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-foreground">เลือกรุ่นการแข่งขัน</h2>
          <span className="text-xs font-medium text-muted-foreground">
            {data.divisions.length} รุ่น
          </span>
        </div>
        <div className="grid content-start gap-3">
          <p className="text-sm text-muted-foreground">
            เลือกรุ่นเพื่อดูผังสายหรือรายการตามรอบ จากนั้นเปิดแมตช์เพื่อกำหนดคู่แข่งขันและทางไปของผู้ชนะ/ผู้แพ้
          </p>
          <SearchField
            label="ค้นหารุ่นสำหรับสายแข่งขัน"
            placeholder="ชื่อกีฬา หรือรุ่นการแข่งขัน"
            value={search}
            onChange={setSearch}
          />
          {visibleDivisions.map((item) => (
            <RecordLink
              key={item.id}
              href={eventPath(slug, `/manage/bracket/${encodeURIComponent(item.id)}`)}
              title={item.name}
              description={`${data.sports.find(({ id }) => id === item.sportId)?.name ?? ''} · ${data.matches.filter((m) => m.divisionId === item.id && m.bracketConfigured).length} แมตช์ในสาย`}
            />
          ))}
          {!visibleDivisions.length && (
            <EmptyPanel
              icon={GitBranch}
              title="ไม่พบรุ่นตามคำค้นหา"
              description="ลองค้นหาด้วยชื่อกีฬาหรือชื่อรุ่นอื่น"
            />
          )}
          {search && <Button onClick={() => setSearch('')}>ล้างคำค้นหา</Button>}
        </div>
      </TableCard>
    ) : (
      <TableCard className="p-5">
        <EmptyPanel
          icon={GitBranch}
          title="ยังไม่มีรุ่นการแข่งขัน"
          description="เพิ่มชนิดกีฬาและรุ่นการแข่งขันก่อนเพื่อสร้างสายการแข่งขัน"
        />
      </TableCard>
    );

  return (
    <BracketEditor
      key={`${slug}:${division.id}`}
      data={data}
      adapter={adapter}
      refresh={refresh}
      division={division}
    />
  );
}

function BracketEditor({
  division,
  data,
  adapter,
  refresh,
}: {
  division: EventData['divisions'][number];
  data: EventData;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
}) {
  const mode = useAuthMode();
  const [list, setList] = useState(false);
  const [round, setRound] = useState('');
  const [selected, setSelected] = useState('');
  const [editing, setEditing] = useState<{ match?: Match }>();
  const [saved, setSaved] = useState(false);
  const trigger = useRef<HTMLButtonElement>();
  const fallback = useRef<HTMLHeadingElement>(null);
  const restore = useRef(false);
  useEffect(() => {
    if (editing || !restore.current) return;
    restore.current = false;
    (trigger.current?.isConnected && !trigger.current.disabled
      ? trigger.current
      : fallback.current
    )?.focus();
  }, [editing]);

  const slug = data.event.slug;
  const matches = data.matches
    .filter(({ divisionId }) => divisionId === division.id)
    .sort(bracketOrder);
  const rounds = groupBracketRounds(data, division.id);
  const visibleRound = rounds.has(round) ? round : '';
  const eligible = eligibleScheduleEntries(data.entries, data.teams, division.id);
  const overCapacity = eligible.length > bracketEntryLimit;
  const eventReadonly = isReadonly(data.event) || overCapacity;
  const matchLabel = (match: Match) =>
    `${match.id} · ${match.round} · ${scheduleNumbers(match).matchNumber}`;
  const open = (match: Match | undefined, button: HTMLButtonElement) => {
    trigger.current = button;
    setSaved(false);
    setEditing({ match });
  };
  const close = (didSave: boolean) => {
    restore.current = true;
    setEditing(undefined);
    setSelected('');
    setSaved(didSave);
  };

  return (
    <div className="grid content-start gap-3">
      {overCapacity && (
        <Notice kind="warning">
          มี {eligible.length} รายการสมัครที่ใช้งาน สายแข่งขันรองรับสูงสุด 32 รายการ
          กรุณาตรวจสอบรายการสมัครก่อนแก้ไข
        </Notice>
      )}
      {saved && (
        <Notice kind="success">
          {mode === 'real' ? 'บันทึกสายแข่งขันแล้ว' : 'บันทึกสายแข่งขันแล้ว (จำลอง)'}
        </Notice>
      )}
      <div hidden={Boolean(editing)}>
        <div className="grid content-start gap-3">
          <h2 ref={fallback} tabIndex={-1}>
            {division.name}
          </h2>
          <p className="text-sm text-muted-foreground">
            {data.sports.find(({ id }) => id === division.sportId)?.name} · {eligible.length}{' '}
            รายการสมัคร ·{' '}
            {data.bracket.filter(({ matchId }) => matches.some(({ id }) => id === matchId)).length}{' '}
            แมตช์
          </p>
          <StatStrip
            label="ภาพรวมสายแข่งขัน"
            items={[
              {
                key: 'entries',
                label: 'รายการสมัครที่ใช้งาน',
                value: eligible.length,
                icon: GitBranch,
                caption: 'เลือกจากรายการสมัครในรุ่นนี้',
              },
              {
                key: 'matches',
                label: 'แมตช์ในสาย',
                value: matches.filter((m) => m.bracketConfigured).length,
                icon: GitBranch,
                caption: 'แสดงในผังและรายการตามรอบ',
              },
              {
                key: 'locked',
                label: 'แมตช์ที่ล็อกการแก้ไข',
                value: matches.filter((m) => bracketLocked(m, matches)).length,
                icon: GitBranch,
                caption: 'ตรวจสถานะผลและแมตช์ปลายทางก่อนแก้ไข',
              },
            ]}
          />
          <Notice>
            เริ่มสร้างแมตช์ปลายทางก่อน แล้วเชื่อมผู้ชนะหรือผู้แพ้เข้าช่อง A/B ระบบจะตรวจลิงก์วนและข้อมูลข้ามรุ่นเมื่อบันทึก
          </Notice>
          <div className="flex flex-wrap items-end gap-2 [&>a]:flex-[1_1_9rem] [&>button]:flex-[1_1_9rem] min-[761px]:[&>a]:flex-[0_1_12rem] min-[761px]:[&>button]:flex-[0_1_12rem]">
            {!eventReadonly && (
              <Button primary onClick={(event) => open(undefined, event.currentTarget)}>
                สร้างแมตช์ในสาย
              </Button>
            )}
            <Button aria-pressed={list} onClick={() => setList(!list)}>
              {list ? 'กลับแผนผัง' : 'ดูรายการตามรอบ'}
            </Button>
            <Action href={eventPath(slug, '/manage/bracket')}>เลือกรุ่นอื่น</Action>
            <Action href={eventPath(slug, '/manage/schedule')}>จัดเวลาและสนาม</Action>
            <Action href={eventPath(slug, `/bracket/${encodeURIComponent(division.id)}`)}>
              ดูสายสาธารณะ
            </Action>
          </div>
          {rounds.size > 1 && (
            <SelectField
              label="กรองรอบแข่งขัน"
              optional
              value={visibleRound}
              options={[...rounds.keys()].map((label) => [label, label])}
              onChange={setRound}
            />
          )}
          {rounds.size === 0 ? (
            <TableCard className="p-5">
              <EmptyPanel
                icon={GitBranch}
                title="ยังไม่มีแมตช์ในสายนี้"
                description="สร้างแมตช์ในสายด้วยตนเองหรือใช้เครื่องมือจัดตารางอัตโนมัติ"
              />
            </TableCard>
          ) : list ? (
            <div className="grid content-start gap-3" aria-label="รายการตามรอบ">
              {[...rounds]
                .filter(([label]) => !visibleRound || label === visibleRound)
                .map(([label, records]) => (
                  <Card asChild className="p-4 sm:p-6" key={label}>
                    <section className="grid content-start gap-3 [overflow-wrap:anywhere]">
                      <h3>{label}</h3>
                      <ul className="m-0 list-none p-0 [&_small]:block">
                        {records.map(({ slot, match }) => (
                          <li
                            className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border py-3 last:border-b-0 [&_small]:mt-0.5 [&_small]:block"
                            key={match.id}
                          >
                            <div>
                              <strong>
                                {match.id} · แมตช์ {scheduleNumbers(match).matchNumber}
                              </strong>
                              <small>
                                {[match.stage, match.groupName].filter(Boolean).join(' · ')}
                              </small>
                              <span>
                                {slot.bye && !match.homeId ? 'บาย' : slot.home} —{' '}
                                {slot.bye && !match.awayId ? 'บาย' : slot.away}
                              </span>
                              <small>
                                {slot.bye
                                  ? 'Bye · บาย'
                                  : !match.homeId || !match.awayId
                                    ? 'TBD · รอคู่แข่งขัน'
                                    : match.resultStatus === 'pending'
                                      ? matchStatusLabels[match.matchStatus]
                                      : resultStatusLabels[match.resultStatus]}
                              </small>
                              {bracketEdges(match)
                                .filter(({ id }) => id)
                                .map((edge) => (
                                  <small key={edge.kind}>
                                    {edge.kind === 'winner' ? 'ผู้ชนะ' : 'ผู้แพ้'} → {edge.id} /{' '}
                                    {edge.slot === 1 ? 'A' : 'B'}
                                  </small>
                                ))}
                            </div>
                            <Button
                              aria-label={`เปิดรายละเอียด ${match.id}`}
                              onClick={(event) => open(match, event.currentTarget)}
                            >
                              เปิดรายละเอียด
                            </Button>
                          </li>
                        ))}
                      </ul>
                    </section>
                  </Card>
                ))}
            </div>
          ) : (
            <BracketBoard
              rounds={rounds}
              slug={slug}
              selectedRound={visibleRound}
              onSelect={(id, button) =>
                open(
                  matches.find((match) => match.id === id),
                  button,
                )
              }
            />
          )}
          {!eventReadonly &&
            matches.some((match) => !match.bracketConfigured && !scheduleLocked(match)) && (
              <Card asChild className="p-4 sm:p-6">
                <div className="flex flex-wrap items-end gap-2 [overflow-wrap:anywhere] [&>a]:flex-[1_1_9rem] [&>button]:flex-[1_1_9rem] min-[761px]:[&>a]:flex-[0_1_12rem] min-[761px]:[&>button]:flex-[0_1_12rem]">
                  <SelectField
                    label="เลือกแมตช์ที่จัดตารางไว้"
                    optional
                    value={selected}
                    onChange={setSelected}
                    options={matches
                      .filter((match) => !match.bracketConfigured && !scheduleLocked(match))
                      .map((match) => [match.id, matchLabel(match)])}
                  />
                  <Button
                    disabled={!selected}
                    onClick={(event) =>
                      open(
                        matches.find(({ id }) => id === selected),
                        event.currentTarget,
                      )
                    }
                  >
                    ตั้งค่าแมตช์เดิม
                  </Button>
                </div>
              </Card>
            )}
        </div>
      </div>
      {editing && (
        <BracketMatchForm
          data={data}
          division={division}
          match={editing.match}
          matches={matches}
          eligible={eligible}
          adapter={adapter}
          refresh={refresh}
          readOnly={
            eventReadonly || Boolean(editing.match && bracketLocked(editing.match, matches))
          }
          close={close}
        />
      )}
    </div>
  );
}

function BracketMatchForm({
  data,
  division,
  match,
  matches,
  eligible,
  adapter,
  refresh,
  readOnly,
  close,
}: {
  data: EventData;
  division: EventData['divisions'][number];
  match?: Match;
  matches: Match[];
  eligible: EventData['entries'];
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
  readOnly: boolean;
  close: (saved: boolean) => void;
}) {
  const mode = useAuthMode();
  const heading = useRef<HTMLHeadingElement>(null);
  const busy = useRef(false);
  const [bye, setBye] = useState(Boolean(match?.isBye));
  const [winner, setWinner] = useState(match?.nextMatchId ?? '');
  const [loser, setLoser] = useState(match?.loserNextMatchId ?? '');
  const [dirty, setDirty] = useState(false);
  const [discard, setDiscard] = useState(false);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
  useEffect(() => {
    heading.current?.focus();
  }, []);
  const numbers = match ? scheduleNumbers(match) : { roundNumber: 1, matchNumber: 1 };

  function slotEntry(slot: number, teamId?: string) {
    if (!teamId) return '';
    const saved = match?.entries?.find((entry) => entry.slot === slot);
    const entry = saved
      ? eligible.find(({ id }) => id === saved.entryId)
      : eligible.find((entry) => entry.teamId === teamId);
    return entry?.id ?? legacy;
  }
  const initial = [slotEntry(1, match?.homeId), slotEntry(2, match?.awayId)];
  const entryOptions = [...eligible].sort(
    (a, b) => (a.seedNumber ?? Infinity) - (b.seedNumber ?? Infinity),
  );
  const targetOptions = matches.filter(
    (item) =>
      item.bracketConfigured &&
      item.id !== match?.id &&
      (!bracketLocked(item, matches) ||
        item.id === match?.nextMatchId ||
        item.id === match?.loserNextMatchId),
  );
  const save = useMutation({
    async mutationFn(form: FormData) {
      const text = (key: string) => String(form.get(key) ?? '').trim();
      const assignment = [text('home'), text('away')];
      if (assignment[0] && assignment[0] === assignment[1] && assignment[0] !== legacy)
        throw new AdapterError('VALIDATION', 'รายการสมัครช่อง A และ B ต้องเป็นคนละทีม');
      if (bye && assignment.filter(Boolean).length !== 1)
        throw new AdapterError('VALIDATION', 'Bye ต้องมีรายการสมัครเดียวและไม่มีปลายทางผู้แพ้');
      let entries: MatchSlot[] | undefined;
      if (!match || assignment.some((value, index) => value !== initial[index])) {
        if (assignment.includes(legacy))
          throw new AdapterError('VALIDATION', 'กรุณาเลือกรายการสมัครที่ใช้งานหรือถอดคู่แข่งขันเดิม');
        entries = assignment.flatMap((entryId, index) =>
          entryId ? [{ entryId, slot: index + 1 }] : [],
        );
      }
      const command = {
        roundNumber: Number(text('round')),
        matchNumber: Number(text('number')),
        stage: text('stage') || null,
        groupName: text('group') || null,
        entries,
        nextMatchId: winner || null,
        nextSlot: winner && text('winner-slot') ? Number(text('winner-slot')) : null,
        loserNextMatchId: !bye && loser ? loser : null,
        loserNextSlot: !bye && loser && text('loser-slot') ? Number(text('loser-slot')) : null,
      };
      if (match) await adapter.updateBracketMatch(data.event.slug, match.id, command);
      else
        await adapter.createBracketMatch(data.event.slug, {
          ...command,
          divisionId: division.id,
          isBye: bye,
        });
      await refresh();
    },
    onSuccess: () => close(true),
    onSettled: () => {
      busy.current = false;
    },
    retry: false,
  });
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (readOnly || busy.current) return;
    busy.current = true;
    save.mutate(new FormData(event.currentTarget));
  }
  const targetLabel = (item: Match) =>
    `${item.id} · ${item.round} · แมตช์ ${scheduleNumbers(item).matchNumber}`;
  return (
    <>
      <Card asChild className="p-4 sm:p-6">
        <form
          className="grid content-start gap-3 [overflow-wrap:anywhere]"
          onSubmit={submit}
          onChange={() => {
            if (!readOnly) setDirty(true);
            if (save.isError) save.reset();
          }}
        >
          <h2 ref={heading} tabIndex={-1}>
            {match ? `รายละเอียดแมตช์ ${match.id}` : 'จัด Seed และ Slot ด้วยมือ'}
          </h2>
          {readOnly && <Notice kind="warning">เปิดให้อ่านอย่างเดียว</Notice>}
          <p className="text-sm text-muted-foreground">
            เลือกคู่แข่งขันจากรายการสมัครของรุ่นนี้ เว้นว่างได้เมื่อยังรอผลจากรอบก่อน ช่องปลายทาง A/B
            ระบุตำแหน่งของทีมในแมตช์ถัดไป
          </p>
          {save.isError && <ErrorNotice error={save.error} />}
          <fieldset
            className="m-0 grid min-w-0 grid-cols-1 items-start gap-3 border-0 p-0 min-[601px]:grid-cols-2"
            disabled={readOnly || save.isPending}
          >
            <Field label="รอบการแข่งขัน">
              <Input
                name="round"
                type="number"
                min={1}
                max={100}
                required
                defaultValue={numbers.roundNumber}
              />
            </Field>
            <Field label="เลขแมตช์">
              <Input
                name="number"
                type="number"
                min={1}
                max={1000}
                required
                defaultValue={numbers.matchNumber}
              />
            </Field>
            <Field label="ช่วงการแข่งขัน">
              <Input name="stage" maxLength={64} defaultValue={match?.stage ?? ''} />
            </Field>
            <Field label="กลุ่ม">
              <Input name="group" maxLength={64} defaultValue={match?.groupName ?? ''} />
            </Field>
            {(['home', 'away'] as const).map((side, index) => (
              <Field key={side} label={`รายการสมัครช่อง ${index === 0 ? 'A' : 'B'}`}>
                <select name={side} defaultValue={initial[index]}>
                  <option value="">TBD · รอคู่แข่งขัน</option>
                  {initial[index] === legacy && (
                    <option value={legacy}>
                      {
                        data.teams.find(
                          ({ id }) => id === (index === 0 ? match?.homeId : match?.awayId),
                        )?.name
                      }{' '}
                      (คู่แข่งขันเดิม)
                    </option>
                  )}
                  {entryOptions.map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.seedNumber ? `Seed ${entry.seedNumber} · ` : ''}
                      {entry.name}
                    </option>
                  ))}
                </select>
              </Field>
            ))}
            <Field label="Bye · ผ่านรอบโดยไม่มีคู่แข่งขัน">
              <Input
                type="checkbox"
                checked={bye}
                disabled={Boolean(match)}
                onChange={(event) => setBye(event.target.checked)}
              />
            </Field>
            {bye && <Notice kind="warning">Bye ใช้รายการสมัครเดียวและไม่มีผลคะแนน</Notice>}
            <SelectField
              label="แมตช์ถัดไปของผู้ชนะ"
              value={winner}
              optional
              options={targetOptions.map((item) => [item.id, targetLabel(item)])}
              onChange={setWinner}
            />
            <Field label="ช่องปลายทางผู้ชนะ">
              <select
                name="winner-slot"
                disabled={!winner}
                required={Boolean(winner)}
                defaultValue={match?.nextSlot ?? ''}
              >
                <option value="">เลือก</option>
                {slots.map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </Field>
            {!bye && (
              <>
                <SelectField
                  label="แมตช์ถัดไปของผู้แพ้"
                  value={loser}
                  optional
                  options={targetOptions.map((item) => [item.id, targetLabel(item)])}
                  onChange={setLoser}
                />
                <Field label="ช่องปลายทางผู้แพ้">
                  <select
                    name="loser-slot"
                    disabled={!loser}
                    required={Boolean(loser)}
                    defaultValue={match?.loserNextSlot ?? ''}
                  >
                    <option value="">เลือก</option>
                    {slots.map(([id, label]) => (
                      <option key={id} value={id}>
                        {label}
                      </option>
                    ))}
                  </select>
                </Field>
              </>
            )}
          </fieldset>
          <div className="flex flex-wrap items-end gap-2 [&>a]:flex-[1_1_9rem] [&>button]:flex-[1_1_9rem] min-[761px]:[&>a]:flex-[0_1_12rem] min-[761px]:[&>button]:flex-[0_1_12rem]">
            {!readOnly && (
              <Button primary type="submit" disabled={save.isPending}>
                {save.isPending
                  ? 'กำลังบันทึก'
                  : mode === 'real'
                    ? 'ตรวจและบันทึกสาย'
                    : 'ตรวจและบันทึกสาย (จำลอง)'}
              </Button>
            )}
            <Button
              disabled={save.isPending}
              onClick={() => (dirty ? setDiscard(true) : close(false))}
            >
              กลับสายแข่งขัน
            </Button>
          </div>
        </form>
      </Card>
      {discard && (
        <Modal title="ยังไม่ได้บันทึกสายแข่งขัน" onClose={() => setDiscard(false)}>
          <p>การแก้ไขคู่แข่งขันและทางเชื่อมที่ยังไม่บันทึกจะหายไป</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setDiscard(false)}>แก้ไขต่อ</Button>
            <Button primary onClick={() => close(false)}>
              ทิ้งการแก้ไข
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
