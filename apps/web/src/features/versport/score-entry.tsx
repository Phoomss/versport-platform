'use client';

import { useEffect, useRef, useState } from 'react';
import { LogoutActions } from './auth/account';
import { AdapterError, type EventData, type ScoreValue, type VersportAdapter } from './contracts';
import {
  canEnterScore,
  initialScore,
  resultParticipants,
  scoreEntries,
  scoreTotals,
} from './event-admin/result-model';
import { ScoreInputs } from './event-admin/score-inputs';
import { ScorekeeperLayout } from './layouts';
import { Button } from './primitives';
import { eventPath } from './routes';
import {
  Action,
  Brand,
  dateLabel,
  ErrorNotice,
  matchStatusLabels,
  Notice,
  resultStatusLabels,
  timeLabel,
} from './ui';

type Draft = { score: ScoreValue; version: number; participants: string; names: [string, string] };
type Operation = 'save' | 'submit';
type Review = 'check' | 'compare';

export function ScoreEntry({
  data,
  adapter,
  publish,
}: {
  data: EventData;
  adapter: VersportAdapter;
  publish: (latest: EventData) => void;
}) {
  const match = data.matches[0]!;
  const { event, divisions, sports, teams, venues } = data;
  const division = divisions.find(({ id }) => id === match.divisionId);
  const sport = sports.find(({ id }) => id === division?.sportId);
  const venue = venues.find(({ id }) => id === match.venueId);
  const names = [match.homeId, match.awayId].map(
    (id) => teams.find((team) => team.id === id)?.name ?? 'รอคู่แข่งขัน',
  ) as [string, string];
  const participants = JSON.stringify(resultParticipants(match));
  const back = eventPath(event.slug, '/scorekeeper');
  const [draft, setDraft] = useState<Draft>();
  const [pending, setPending] = useState<Operation | 'read'>();
  const [review, setReview] = useState<Review>();
  const [message, setMessage] = useState('');
  const [error, setError] = useState<unknown>();
  const [accessLost, setAccessLost] = useState(false);
  const busy = useRef(false);
  const lastOperation = useRef<Operation>();
  const requestIds = useRef(new Map<string, string>());
  const heading = useRef<HTMLHeadingElement>(null);
  const submitted = match.resultStatus === 'submitted';
  const canWrite = event.status === 'active' && !!division && canEnterScore(match);
  const canRebase =
    draft?.participants === participants && draft?.score.type === division?.scoreType;
  const changed = draft !== undefined && (draft.version !== match.version || !canRebase);
  const score = draft?.score ?? (division && initialScore(division.scoreType, match.score));

  useEffect(() => {
    if (submitted) heading.current?.focus({ preventScroll: true });
  }, [submitted]);

  function edit(value: ScoreValue) {
    setDraft((current) => ({
      version: match.version,
      participants,
      names,
      ...current,
      score: value,
    }));
    setMessage('');
    setError(undefined);
  }

  function start(operation: Operation | 'read') {
    busy.current = true;
    setPending(operation);
    setError(undefined);
    setMessage('');
  }

  function finish() {
    busy.current = false;
    setPending(undefined);
  }

  async function readLatest() {
    if (!navigator.onLine) throw new AdapterError('UNAVAILABLE', 'ออฟไลน์ กรุณาเชื่อมต่ออินเทอร์เน็ต');
    try {
      const latest = await adapter.assigned(event.slug, match.id);
      publish(latest);
      setAccessLost(false);
      return latest.matches[0]!;
    } catch (cause) {
      if (
        cause instanceof AdapterError &&
        ['UNAUTHENTICATED', 'FORBIDDEN', 'NOT_FOUND'].includes(cause.code)
      ) {
        setAccessLost(true);
      }
      throw cause;
    }
  }

  async function reconcile() {
    if (busy.current) return;
    start('read');
    try {
      const latest = await readLatest();
      const sameParticipants = JSON.stringify(resultParticipants(latest)) === draft?.participants;
      const expectedStatus = lastOperation.current === 'save' ? 'live_provisional' : 'submitted';
      const sameScore =
        sameParticipants &&
        draft &&
        latest.version > draft.version &&
        latest.resultStatus === expectedStatus &&
        latest.score &&
        JSON.stringify(scoreEntries(latest, draft.score)) ===
          JSON.stringify(scoreEntries(latest, latest.score));
      if (sameScore) {
        setDraft(undefined);
        setReview(undefined);
        setMessage('คะแนนล่าสุดตรงกับร่างแล้ว');
      } else {
        setReview(
          draft && (latest.version !== draft.version || !sameParticipants) ? 'compare' : undefined,
        );
        setMessage('โหลดคะแนนล่าสุดแล้ว');
      }
    } catch (cause) {
      setError(cause);
    } finally {
      finish();
    }
  }

  async function write(operation: Operation) {
    if (busy.current || !canWrite || review || changed || !score) return;
    const current = draft ?? { score, version: match.version, participants, names };
    const command = { version: current.version, entries: scoreEntries(match, score) };
    const fingerprint = JSON.stringify([operation, command]);
    const requestId = requestIds.current.get(fingerprint) ?? crypto.randomUUID();
    requestIds.current.set(fingerprint, requestId);
    start(operation);
    lastOperation.current = operation;
    setDraft(current);
    let accepted = false;
    try {
      if (!navigator.onLine) throw new AdapterError('UNAVAILABLE', 'ออฟไลน์ กรุณาเชื่อมต่อก่อนบันทึกคะแนน');
      const input = { ...command, client_request_id: requestId };
      if (operation === 'save') await adapter.saveAssignedScore(event.slug, match.id, input);
      else await adapter.submitAssignedResult(event.slug, match.id, input);
      accepted = true;
      await readLatest();
      setDraft(undefined);
      if (operation === 'save') setMessage('บันทึกคะแนนชั่วคราวแล้ว (จำลอง)');
    } catch (cause) {
      setError(
        cause instanceof AdapterError
          ? cause
          : new AdapterError('UNKNOWN_OUTCOME', 'ยังยืนยันผลการบันทึกไม่ได้'),
      );
      if (
        cause instanceof AdapterError &&
        !accepted &&
        ['UNAUTHENTICATED', 'NOT_FOUND'].includes(cause.code)
      )
        setAccessLost(true);
      if (cause instanceof AdapterError && !accepted && cause.code === 'FORBIDDEN') {
        try {
          await readLatest();
        } catch {
          // The scoped read controls whether private data can still be displayed.
        }
      }
      if (!(cause instanceof AdapterError && cause.code === 'VALIDATION' && !accepted)) {
        setReview('check');
      }
    } finally {
      finish();
    }
  }

  const checking = review === 'check' || (changed && !review);
  const readonly =
    event.status === 'pending'
      ? 'งานนี้รออนุมัติ'
      : event.status === 'suspended'
        ? 'งานนี้ถูกระงับ'
        : event.status === 'archived'
          ? 'งานนี้เก็บถาวร'
          : undefined;

  if (accessLost) {
    return (
      <main id="main-content" className="vs-public vs-role !max-w-[540px] vs-stack">
        <header className="vs-public-header mb-2 flex flex-wrap items-center justify-between gap-2.5">
          <Brand />
        </header>
        <h1>บันทึกคะแนน</h1>
        <ErrorNotice error={error} />
        <Button disabled={!!pending} onClick={() => void reconcile()}>
          ตรวจสอบสิทธิ์อีกครั้ง
        </Button>
        <Action href={back}>กลับแมตช์ที่ได้รับมอบหมาย</Action>
      </main>
    );
  }

  return (
    <ScorekeeperLayout
      event={event}
      title={submitted ? 'ส่งผลแล้ว (จำลอง)' : `บันทึกคะแนน ${match.id}`}
      headingRef={heading}
      scorekeeperActions={<LogoutActions />}
      scoreEntry
    >
      <section className="vs-score-entry vs-stack" aria-label="รายละเอียดคะแนน">
        <article className={canWrite ? 'vs-stack' : 'vs-card vs-stack'}>
          <p className="vs-muted">
            {!canWrite && `${match.id} · `}
            {sport?.name} · {division?.name} · {match.round} · Version {match.version}
            <br />
            {dateLabel(match.startsAt)} · {timeLabel(match.startsAt)} ·{' '}
            {venue?.name ?? 'รอยืนยันสนาม'}
          </p>
          {!canWrite && <h2>{names.join(' — ')}</h2>}
          <p>
            แมตช์ {matchStatusLabels[match.matchStatus]} · ผล{' '}
            {resultStatusLabels[match.resultStatus]}
          </p>
          <p aria-label="คะแนนล่าสุด">คะแนนล่าสุด {match.scoreDisplay ?? '–'}</p>
        </article>
        {readonly && <Notice kind="warning">{readonly} · เปิดให้อ่านอย่างเดียว</Notice>}
        {match.locked && <Notice kind="warning">ล็อกผล · ติดต่อผู้ดูแลงาน</Notice>}
        {submitted && <Notice kind="warning">รอผู้ดูแลงานตรวจสอบ · ผลยังไม่เป็นทางการ</Notice>}
        {!canWrite && !readonly && !match.locked && !submitted && (
          <Notice kind="warning">แมตช์นี้เปิดให้อ่านอย่างเดียว</Notice>
        )}
        {canWrite && score && (
          <form className="vs-stack" noValidate onSubmit={(event) => event.preventDefault()}>
            <fieldset
              className="vs-stack vs-score-fields"
              disabled={!!pending || !!review || changed}
            >
              <legend className="sr-only">คะแนนที่ต้องการบันทึก</legend>
              <ScoreInputs
                draft={score}
                setDraft={edit}
                names={draft?.names ?? names}
                maxSets={division.scoringConfig?.best_of}
                compactSets
              />
              {score.type === 'sets' && (
                <p>
                  ผลรวมเซต{' '}
                  {score.sets.some(
                    ({ home, away }) => !Number.isFinite(home) || !Number.isFinite(away),
                  )
                    ? '–'
                    : scoreTotals(score).join(' : ')}
                </p>
              )}
              {(score.type === 'sets' || score.type === 'esports') &&
                division.scoringConfig?.best_of && (
                  <p className="vs-muted">Best of {division.scoringConfig.best_of}</p>
                )}
            </fieldset>
            {error instanceof AdapterError && error.code === 'VALIDATION' && (
              <ErrorNotice error={error} />
            )}
            <Button
              primary
              disabled={!!pending || !!review || changed}
              onClick={() => void write('submit')}
            >
              {pending === 'submit' ? 'กำลังส่งผล…' : 'ส่งผลจบแมตช์ (จำลอง)'}
            </Button>
            <Button disabled={!!pending || !!review || changed} onClick={() => void write('save')}>
              {pending === 'save' ? 'กำลังบันทึก…' : 'บันทึกคะแนนชั่วคราว'}
            </Button>
          </form>
        )}
        {error !== undefined &&
          !(canWrite && error instanceof AdapterError && error.code === 'VALIDATION') && (
            <ErrorNotice error={error} />
          )}
        {message && <Notice kind="success">{message}</Notice>}
        {(checking || review === 'compare') && (
          <div className="vs-stack">
            <Notice kind="warning">
              {checking
                ? 'ตรวจสอบคะแนนล่าสุดก่อนบันทึกอีกครั้ง'
                : canWrite && canRebase
                  ? 'เปรียบเทียบคะแนนล่าสุดกับร่างก่อนเลือกว่าจะใช้ร่างต่อหรือไม่'
                  : 'ข้อมูลแมตช์เปลี่ยนแล้ว ร่างนี้เก็บไว้สำหรับตรวจสอบ'}
            </Notice>
            {draft && !canWrite && (
              <fieldset className="vs-stack vs-score-fields" disabled>
                <legend>คะแนนร่าง · Version {draft.version}</legend>
                <ScoreInputs draft={draft.score} setDraft={edit} names={draft.names} compactSets />
              </fieldset>
            )}
            {checking ? (
              <Button disabled={!!pending} onClick={() => void reconcile()}>
                {pending === 'read' ? 'กำลังตรวจสอบ…' : 'ตรวจสอบคะแนนล่าสุด'}
              </Button>
            ) : (
              <>
                {canWrite && canRebase && draft && (
                  <Button
                    onClick={() => {
                      setDraft({ ...draft, version: match.version });
                      setReview(undefined);
                      setMessage('');
                    }}
                  >
                    ใช้ร่างกับ Version {match.version}
                  </Button>
                )}
                <Button
                  onClick={() => {
                    setDraft(undefined);
                    setReview(undefined);
                    setMessage('');
                  }}
                >
                  ทิ้งร่างและใช้คะแนนล่าสุด
                </Button>
              </>
            )}
          </div>
        )}
        <Action href={back}>กลับแมตช์ที่ได้รับมอบหมาย</Action>
      </section>
    </ScorekeeperLayout>
  );
}
