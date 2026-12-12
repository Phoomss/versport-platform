'use client';

import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  AdapterError,
  type BracketSlot,
  type EventData,
  type ImpactPreview,
  type Match,
  type ScoreType,
  type ScoreValue,
  type VersportAdapter,
} from './contracts';
import { eventPath, type ScreenRoute } from './routes';
import { SelectField } from './setup-screens';
import {
  Action,
  Empty,
  ErrorNotice,
  Field,
  MatchCard,
  matchStatusLabels,
  Modal,
  Notice,
  RecordLink,
  resultStatusLabels,
} from './ui';

interface ScreenProps {
  route: ScreenRoute;
  data: EventData;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
}
const readOnly = (data: EventData) => ['archived', 'suspended'].includes(data.event.status);
const teamName = (data: EventData, id: string) =>
  data.teams.find((team) => team.id === id)?.name ?? 'รอคู่แข่งขัน';
const matchTitle = (data: EventData, match: Match) =>
  `${match.id} · ${teamName(data, match.homeId)} — ${teamName(data, match.awayId)}`;
export function ManageBracket({ route, data, adapter, refresh }: ScreenProps) {
  const slug = data.event.slug;
  const division = data.divisions.find((item) => item.id === route.resourceId);
  if (route.resourceId && !division) return <Notice kind="error">ไม่พบรุ่นการแข่งขัน</Notice>;
  if (!division)
    return data.divisions.length ? (
      <div className="vs-stack">
        {data.divisions.map((item) => (
          <RecordLink
            key={item.id}
            href={eventPath(slug, `/manage/bracket/${item.id}`)}
            title={item.name}
            description={data.sports.find((sport) => sport.id === item.sportId)?.name}
          />
        ))}
      </div>
    ) : (
      <Empty />
    );
  const matches = data.matches.filter((item) => item.divisionId === division.id);
  const initial = data.bracket.filter((slot) => matches.some((match) => match.id === slot.matchId));
  return (
    <BracketEditor
      key={division.id}
      divisionId={division.id}
      initial={initial}
      matches={matches}
      data={data}
      adapter={adapter}
      refresh={refresh}
    />
  );
}

function BracketEditor({
  divisionId,
  initial,
  matches,
  data,
  adapter,
  refresh,
}: {
  divisionId: string;
  initial: BracketSlot[];
  matches: Match[];
  data: EventData;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
}) {
  const [slots, setSlots] = useState(initial);
  const [add, setAdd] = useState('');
  const available = matches.filter((match) => !slots.some((slot) => slot.matchId === match.id));
  const save = useMutation({
    mutationFn: async () => {
      await adapter.saveBracket(data.event.slug, divisionId, slots);
      await refresh();
    },
  });
  function update(id: string, values: Partial<BracketSlot>) {
    setSlots((current) => current.map((row) => (row.matchId === id ? { ...row, ...values } : row)));
    save.reset();
  }
  function addMatch() {
    const match = available.find((item) => item.id === add);
    if (!match) return;
    setSlots([
      ...slots,
      {
        matchId: match.id,
        label: match.round,
        home: teamName(data, match.homeId),
        away: teamName(data, match.awayId),
        nextMatchId: '',
        nextSlot: 'home',
      },
    ]);
    setAdd('');
    save.reset();
  }
  return (
    <div className="vs-stack">
      <div className="vs-actions">
        <Action href={eventPath(data.event.slug, '/manage/bracket')}>เลือกรุ่นอื่น</Action>
        <Action href={eventPath(data.event.slug, `/bracket/${divisionId}`)}>ดูสายสาธารณะ</Action>
      </div>
      <fieldset className="vs-stack" disabled={readOnly(data) || save.isPending}>
        <legend>รายการสายแข่งขัน</legend>
        <div className="vs-actions">
          <SelectField
            label="เพิ่มแมตช์เข้าสาย"
            value={add}
            onChange={setAdd}
            optional
            options={available.map((item) => [item.id, matchTitle(data, item)])}
          />
          <button className="vs-button" type="button" disabled={!add} onClick={addMatch}>
            เพิ่มแมตช์
          </button>
        </div>
        {!slots.length && <Empty>ยังไม่มีแมตช์ในสายนี้</Empty>}
        {slots.map((slot) => {
          const options = slots
            .filter((row) => row.matchId !== slot.matchId)
            .map((row): [string, string] => [row.matchId, `${row.matchId} · ${row.label}`]);
          const positions: [string, string][] = [
            ['home', 'ทีมเหย้า'],
            ['away', 'ทีมเยือน'],
          ];
          return (
            <section key={slot.matchId} className="vs-card vs-stack">
              <h2>
                {slot.matchId} · {slot.label}
              </h2>
              <p>
                {slot.home} — {slot.bye ? 'บาย' : slot.away}
              </p>
              <div className="vs-form-grid">
                <SelectField
                  label="แมตช์ถัดไปของผู้ชนะ"
                  value={slot.nextMatchId}
                  onChange={(nextMatchId) =>
                    update(slot.matchId, { nextMatchId, nextSlot: slot.nextSlot ?? 'home' })
                  }
                  options={options}
                  optional
                />
                <SelectField
                  label="ช่องของผู้ชนะ"
                  value={slot.nextSlot ?? 'home'}
                  onChange={(value) =>
                    update(slot.matchId, { nextSlot: value === 'away' ? 'away' : 'home' })
                  }
                  options={positions}
                />
                <SelectField
                  label="แมตช์ถัดไปของผู้แพ้"
                  value={slot.loserNextMatchId ?? ''}
                  onChange={(loserNextMatchId) =>
                    update(slot.matchId, {
                      loserNextMatchId,
                      loserNextSlot: slot.loserNextSlot ?? 'home',
                    })
                  }
                  options={options}
                  optional
                />
                <SelectField
                  label="ช่องของผู้แพ้"
                  value={slot.loserNextSlot ?? 'home'}
                  onChange={(value) =>
                    update(slot.matchId, { loserNextSlot: value === 'away' ? 'away' : 'home' })
                  }
                  options={positions}
                />
              </div>
              <Field label="บาย">
                <input
                  type="checkbox"
                  checked={!!slot.bye}
                  onChange={(event) => update(slot.matchId, { bye: event.target.checked })}
                />
              </Field>
            </section>
          );
        })}
        <button className="vs-button vs-primary" onClick={() => save.mutate()}>
          บันทึกสาย (จำลอง)
        </button>
      </fieldset>
      {save.isError && <ErrorNotice error={save.error} />}
      {save.isSuccess && <Notice kind="success">บันทึกสายในโหมดตัวอย่างแล้ว</Notice>}
    </div>
  );
}

export function Scorekeeper({ route, data, adapter, refresh }: ScreenProps) {
  const path = eventPath(data.event.slug, '/scorekeeper');
  if (route.section === 'assigned')
    return data.matches.length ? (
      <div className="vs-stack">
        {data.matches.map((match) => (
          <MatchCard
            key={match.id}
            match={match}
            data={data}
            href={`${path}/matches/${match.id}`}
          />
        ))}
      </div>
    ) : (
      <Empty>ยังไม่มีแมตช์ที่ได้รับมอบหมาย</Empty>
    );
  const match = data.matches.find((item) => item.id === route.resourceId);
  if (!match)
    return (
      <div className="vs-stack">
        <Notice kind="error">ไม่พบแมตช์ในรายการที่ได้รับมอบหมาย</Notice>
        <Action href={path}>กลับรายการ</Action>
      </div>
    );
  const scoreType = data.divisions.find((item) => item.id === match.divisionId)?.scoreType;
  if (!scoreType) return <Notice kind="error">ยังไม่มีประเภทคะแนนสำหรับแมตช์นี้</Notice>;
  return (
    <ScoreForm
      key={match.id}
      match={match}
      data={data}
      adapter={adapter}
      scoreType={scoreType}
      refresh={refresh}
      back={path}
    />
  );
}

function initialScore(type: ScoreType, score: Match['score']): ScoreValue {
  if (score?.type === type) return score;
  if (type === 'sets') return { type, sets: [{ home: 0, away: 0 }] };
  if (type === 'time') return { type, homeSeconds: 0, awaySeconds: 0 };
  if (type === 'esports') return { type, home: 0, away: 0, map: '' };
  return { type, home: 0, away: 0 };
}

function ScoreStepper({
  title,
  value,
  onChange,
  step = 1,
}: {
  title: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
}) {
  return (
    <div className="vs-card vs-stack">
      <h3>{title}</h3>
      <div className="vs-stepper">
        <button
          className="vs-button"
          type="button"
          aria-label={`ลดคะแนน ${title}`}
          disabled={value <= 0}
          onClick={() => onChange(Math.max(0, Number((value - step).toFixed(3))))}
        >
          −
        </button>
        <input
          aria-label={title}
          type="number"
          min="0"
          step={step === 1 ? '1' : 'any'}
          required
          value={Number.isFinite(value) ? value : ''}
          onChange={(event) =>
            onChange(event.target.value === '' ? NaN : event.target.valueAsNumber)
          }
        />
        <button
          className="vs-button vs-primary"
          type="button"
          aria-label={`เพิ่มคะแนน ${title}`}
          onClick={() => onChange(Number(((value || 0) + step).toFixed(3)))}
        >
          +
        </button>
      </div>
    </div>
  );
}

function ScoreForm({
  match,
  data,
  adapter,
  scoreType,
  refresh,
  back,
}: {
  match: Match;
  data: EventData;
  adapter: VersportAdapter;
  scoreType: ScoreType;
  refresh: () => Promise<void>;
  back: string;
}) {
  const [draft, setDraft] = useState(() => initialScore(scoreType, match.score));
  const [version, setVersion] = useState(match.version);
  const locked =
    readOnly(data) || match.locked || !['live', 'finished'].includes(match.matchStatus);
  const names = [teamName(data, match.homeId), teamName(data, match.awayId)] as const;
  const save = useMutation({
    mutationFn: async (commandId: string) => {
      if (!navigator.onLine) throw new AdapterError('VALIDATION', 'ออฟไลน์ กรุณาเชื่อมต่อก่อนบันทึก');
      await adapter.saveScore(data.event.slug, {
        matchId: match.id,
        score: draft,
        version,
        commandId,
      });
      await refresh();
    },
    retry: false,
  });
  const reconcile = useMutation({
    mutationFn: () => refresh(),
    onSuccess: () => save.reset(),
    retry: false,
  });
  const uncertain =
    save.error instanceof AdapterError && ['CONFLICT', 'UNKNOWN_OUTCOME'].includes(save.error.code);
  const stale = version !== match.version;
  function syncDraft() {
    setDraft(initialScore(scoreType, match.score));
    setVersion(match.version);
    save.reset();
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!locked && !stale && !uncertain && !save.isPending) save.mutate(crypto.randomUUID());
  }
  return (
    <form className="vs-stack" onSubmit={submit}>
      <h2>บันทึกคะแนน {match.id}</h2>
      <p className="vs-muted">
        {match.round} · Version {match.version}
      </p>
      <p>
        แมตช์: {matchStatusLabels[match.matchStatus]} · ผล: {resultStatusLabels[match.resultStatus]}
      </p>
      {locked && <Notice kind="warning">แมตช์นี้เปิดให้อ่านอย่างเดียว</Notice>}
      <fieldset className="vs-stack" disabled={locked || stale || uncertain || save.isPending}>
        {draft.type === 'sets' ? (
          <>
            {draft.sets.map((set, index) => (
              <fieldset key={index} className="vs-stack">
                <legend>เซต {index + 1}</legend>
                {(['home', 'away'] as const).map((side) => (
                  <ScoreStepper
                    title={`${names[side === 'home' ? 0 : 1]} เซต ${index + 1}`}
                    key={side}
                    value={set[side]}
                    onChange={(value) =>
                      setDraft({
                        ...draft,
                        sets: draft.sets.map((current, j) =>
                          j === index ? { ...current, [side]: value } : current,
                        ),
                      })
                    }
                  />
                ))}
              </fieldset>
            ))}
            <div className="vs-actions">
              <button
                className="vs-button"
                type="button"
                onClick={() => setDraft({ ...draft, sets: [...draft.sets, { home: 0, away: 0 }] })}
              >
                เพิ่มเซต
              </button>
              <button
                className="vs-button"
                type="button"
                disabled={draft.sets.length < 2}
                onClick={() => setDraft({ ...draft, sets: draft.sets.slice(0, -1) })}
              >
                ลบเซตสุดท้าย
              </button>
            </div>
          </>
        ) : draft.type === 'time' ? (
          (['homeSeconds', 'awaySeconds'] as const).map((key, i) => (
            <ScoreStepper
              key={key}
              title={`${names[i]} (วินาที)`}
              step={0.1}
              value={draft[key]}
              onChange={(value) => setDraft({ ...draft, [key]: value })}
            />
          ))
        ) : (
          (['home', 'away'] as const).map((key) => (
            <ScoreStepper
              key={key}
              title={names[key === 'home' ? 0 : 1]}
              value={draft[key]}
              onChange={(value) => setDraft({ ...draft, [key]: value })}
            />
          ))
        )}
        {draft.type === 'esports' && (
          <Field label="แผนที่/รอบ">
            <input
              required
              value={draft.map}
              onChange={(event) => setDraft({ ...draft, map: event.target.value })}
            />
          </Field>
        )}
        {!locked && (
          <button className="vs-button vs-primary">
            {save.isPending ? 'กำลังส่งผล…' : 'ส่งผลจบแมตช์ (จำลอง)'}
          </button>
        )}
      </fieldset>
      {save.isSuccess && <Notice kind="success">รับผลในโหมดตัวอย่างแล้ว</Notice>}
      {save.isError && <ErrorNotice error={save.error} />}
      {uncertain && (
        <button
          className="vs-button"
          type="button"
          disabled={reconcile.isPending}
          onClick={() => reconcile.mutate()}
        >
          ตรวจสอบผลล่าสุด
        </button>
      )}
      {reconcile.isError && <ErrorNotice error={reconcile.error} />}
      {stale && !uncertain && (
        <button className="vs-button" type="button" onClick={syncDraft}>
          ใช้คะแนนล่าสุด · {match.scoreDisplay ?? '–'}
        </button>
      )}
      <Action href={back}>กลับรายการแมตช์</Action>
    </form>
  );
}

export function ManageResults({ route, data, adapter, refresh }: ScreenProps) {
  const slug = data.event.slug;
  const match = data.matches.find((item) => item.id === route.resourceId);
  if (!route.resourceId) {
    const results = data.matches.filter(
      (item) => item.resultStatus !== 'pending' || item.matchStatus === 'finished',
    );
    return results.length ? (
      <div className="vs-stack">
        {results.map((item) => (
          <RecordLink
            key={item.id}
            href={eventPath(slug, `/manage/results/${item.id}`)}
            title={matchTitle(data, item)}
            description={resultStatusLabels[item.resultStatus]}
          />
        ))}
      </div>
    ) : (
      <Empty>ยังไม่มีผลรอตรวจสอบ</Empty>
    );
  }
  return match ? (
    <ReviewResult key={match.id} match={match} data={data} adapter={adapter} refresh={refresh} />
  ) : (
    <Notice kind="error">ไม่พบผลการแข่งขัน</Notice>
  );
}

function ReviewResult({
  match,
  data,
  adapter,
  refresh,
}: {
  match: Match;
  data: EventData;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
}) {
  const [verification, setVerification] = useState<number>();
  const [impact, setImpact] = useState<ImpactPreview>();
  const [reason, setReason] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const slug = data.event.slug;
  const verify = useMutation({
    mutationFn: async (version: number) => {
      await adapter.verify(slug, match.id, version);
      await refresh();
    },
    onSuccess: () => setVerification(undefined),
    retry: false,
  });
  const preview = useMutation({
    mutationFn: () => adapter.previewUnlock(slug, match.id),
    onSuccess: (next) => {
      setReason('');
      setConfirmed(false);
      setImpact(next);
    },
    retry: false,
  });
  const unlock = useMutation({
    mutationFn: () => adapter.unlock(slug, match.id, impact!.revision, reason),
    retry: false,
  });
  return (
    <div className="vs-stack">
      <MatchCard match={match} data={data} />
      <div className="vs-card vs-stack">
        <h2>{matchTitle(data, match)}</h2>
        <p>
          ผล: {resultStatusLabels[match.resultStatus]} · {match.locked ? 'ล็อกแล้ว' : 'ยังไม่ล็อก'}
        </p>
        {match.reportedBy && <p>ผู้ส่งผล: {match.reportedBy}</p>}
        {match.verifiedBy && <p>ผู้ตรวจรับรอง: {match.verifiedBy}</p>}
        {!readOnly(data) && match.resultStatus === 'submitted' && !match.locked && (
          <button
            className="vs-button vs-primary"
            onClick={() => {
              verify.reset();
              setVerification(match.version);
            }}
          >
            ตรวจรับรองผล
          </button>
        )}
        {!readOnly(data) && match.locked && (
          <button
            className="vs-button"
            disabled={preview.isPending}
            onClick={() => {
              unlock.reset();
              preview.mutate();
            }}
          >
            ดูผลกระทบก่อนปลดล็อก
          </button>
        )}
        {verify.isSuccess && <Notice kind="success">ตรวจรับรองในโหมดตัวอย่างแล้ว</Notice>}
        {preview.isError && <ErrorNotice error={preview.error} />}
      </div>
      <Action href={eventPath(slug, '/manage/results')}>กลับรายการผลการแข่งขัน</Action>
      {verification !== undefined && (
        <Modal title="ยืนยันการตรวจรับรองผล" onClose={() => setVerification(undefined)}>
          <p>
            {match.id} · {match.scoreDisplay ?? '–'}
          </p>
          {verify.isError && <ErrorNotice error={verify.error} />}
          <button
            className="vs-button vs-primary"
            disabled={verify.isPending}
            onClick={() => verify.mutate(verification)}
          >
            ยืนยันผล (จำลอง)
          </button>
        </Modal>
      )}
      {impact && (
        <Modal title="ผลกระทบก่อนปลดล็อก" onClose={() => setImpact(undefined)}>
          <p>แมตช์ที่เกี่ยวข้อง</p>
          <ul>
            {impact.affected.map((id) => (
              <li key={id}>{id}</li>
            ))}
          </ul>
          <Field label="เหตุผลในการปลดล็อก">
            <textarea value={reason} onChange={(event) => setReason(event.target.value)} />
          </Field>
          <Field label="ฉันตรวจสอบผลกระทบแล้ว">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
          </Field>
          {unlock.isError && <ErrorNotice error={unlock.error} />}
          <button
            className="vs-button vs-primary"
            disabled={!reason.trim() || !confirmed || unlock.isPending}
            onClick={() => unlock.mutate()}
          >
            ยืนยันการปลดล็อก
          </button>
        </Modal>
      )}
    </div>
  );
}
