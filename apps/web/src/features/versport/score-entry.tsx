'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, ChevronLeft, Clock3, MapPin, ShieldCheck } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LogoutActions } from './auth/account';
import { useAuthMode } from './auth/provider';
import { AdapterError, type EventData, type ScoreValue, type VersportAdapter } from './contracts';
import {
  canEnterScore,
  evaluateScore,
  initialScore,
  resultParticipants,
  scoreEntries,
  scoreTotals,
  scoreCommandSchema,
  validated,
} from './event-admin/result-model';
import { ScoreInputs } from './event-admin/score-inputs';
import { ScorekeeperLayout } from './layouts';
import { ScorekeeperFeedback } from './scorekeeper/feedback';
import { ScoreReadout, ResultProgress } from './scorekeeper/score-readout';
import { Button, Dialog } from './primitives';
import { ScorekeeperConnection, useScorekeeperOnline } from './scorekeeper-status';
import { eventPath } from './routes';
import {
  Action,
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
const dialogClassName =
  'max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-xl p-4 [overflow-wrap:anywhere] sm:p-6 [&>*]:min-w-0 [&>div:first-child]:pr-12';

export function ScoreEntry({
  data,
  adapter,
  publish,
}: {
  data: EventData;
  adapter: Pick<VersportAdapter, 'assigned' | 'saveAssignedScore' | 'submitAssignedResult'>;
  publish: (latest: EventData) => void;
}) {
  const mode = useAuthMode();
  const router = useRouter();
  const online = useScorekeeperOnline();
  const demo = mode === 'mock' ? ' (จำลอง)' : '';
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
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [leaveAction, setLeaveAction] = useState<() => void>();
  const busy = useRef(false);
  const lastOperation = useRef<Operation>();
  const requestIds = useRef(new Map<string, string>());
  const heading = useRef<HTMLHeadingElement>(null);
  const validation = useRef<HTMLDivElement>(null);
  const submitted = match.resultStatus === 'submitted';
  const canWrite = event.status === 'active' && !!division && canEnterScore(match);
  const canRebase =
    draft?.participants === participants && draft?.score.type === division?.scoreType;
  const changed = draft !== undefined && (draft.version !== match.version || !canRebase);
  const score = draft?.score ?? (division && initialScore(division.scoreType, match.score));

  useEffect(() => {
    if (submitted) heading.current?.focus({ preventScroll: true });
  }, [submitted]);

  useEffect(() => {
    if (error instanceof AdapterError && error.code === 'VALIDATION') validation.current?.focus();
  }, [error]);

  useEffect(() => {
    if (!draft) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    const beforeNavigate = (event: MouseEvent) => {
      const link =
        event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
      if (
        link &&
        !event.defaultPrevented &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.shiftKey &&
        !event.altKey &&
        link.target !== '_blank' &&
        !link.hasAttribute('download') &&
        link.origin === window.location.origin &&
        !link.getAttribute('href')?.startsWith('#')
      ) {
        event.preventDefault();
        event.stopPropagation();
        setLeaveAction(() => () => router.push(link.href));
      }
    };
    window.addEventListener('beforeunload', beforeUnload);
    document.addEventListener('click', beforeNavigate, true);
    return () => {
      window.removeEventListener('beforeunload', beforeUnload);
      document.removeEventListener('click', beforeNavigate, true);
    };
  }, [draft, router]);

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
    if (busy.current || !canWrite || review || changed || !score || !online) return;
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
      validated(scoreCommandSchema, command);
      if (!navigator.onLine) throw new AdapterError('UNAVAILABLE', 'ออฟไลน์ กรุณาเชื่อมต่อก่อนบันทึกคะแนน');
      const input = { ...command, client_request_id: requestId };
      if (operation === 'save') await adapter.saveAssignedScore(event.slug, match.id, input);
      else await adapter.submitAssignedResult(event.slug, match.id, input);
      accepted = true;
      await readLatest();
      setDraft(undefined);
      if (operation === 'save') setMessage(`บันทึกคะแนนชั่วคราวแล้ว${demo}`);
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
      <ScorekeeperFeedback
        error={error}
        retry={() => void reconcile()}
        retrying={!!pending}
        retryLabel="ตรวจสอบสิทธิ์อีกครั้ง"
        back={back}
      />
    );
  }

  return (
    <ScorekeeperLayout
      event={event}
      title={submitted ? `ส่งผลแล้ว${demo}` : canWrite ? 'บันทึกคะแนน' : 'ผลและรายละเอียดแมตช์'}
      headingRef={heading}
      scorekeeperActions={
        <LogoutActions
          onRequestLogout={draft ? (proceed) => setLeaveAction(() => proceed) : undefined}
        />
      }
      scoreEntry
    >
      <section className="grid gap-3" aria-label="รายละเอียดคะแนน">
        <div className="justify-self-start">
          <Action href={back}>
            <ChevronLeft size={16} aria-hidden="true" /> แมตช์ที่ได้รับมอบหมาย
          </Action>
        </div>
        {(canWrite || submitted) && (
          <ol className="m-0 grid list-none grid-cols-3 gap-2 p-0 text-xs" aria-label="ขั้นตอนบันทึกผล">
            {['เลือกแมตช์', 'บันทึกคะแนน', 'ส่งผล'].map((label, index) => (
              <li
                className="group grid justify-items-center gap-1.5 text-center text-muted-foreground aria-[current=step]:font-bold aria-[current=step]:text-foreground"
                key={label}
                aria-current={
                  submitted ? (index === 2 ? 'step' : undefined) : index === 1 ? 'step' : undefined
                }
              >
                <span
                  className="grid size-8 place-items-center rounded-full border group-aria-[current=step]:border-primary group-aria-[current=step]:bg-primary group-aria-[current=step]:text-primary-foreground"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                {label}
              </li>
            ))}
          </ol>
        )}
        <ScorekeeperConnection online={online} hasDraft={!!draft} />
        {submitted && (
          <Card className="grid justify-items-center gap-4 p-6 text-center sm:p-8">
            <CheckCircle2 className="size-12 text-[var(--success-text)]" aria-hidden="true" />
            <h2 className="text-xl font-bold">ส่งผลการแข่งขันเรียบร้อย</h2>
            <p className="text-muted-foreground">{names.join(' — ')}</p>
            <div className="w-full max-w-xl text-start">
              <ScoreReadout
                score={match.score}
                summary={match.scoreSummary}
                type={division?.scoreType}
                display={match.scoreDisplay}
                names={names}
                label="ผลที่ส่งแล้ว"
              />
            </div>
            <p className="max-w-md text-sm text-muted-foreground">
              รอผู้ดูแลงานตรวจสอบ ผลนี้ยังไม่เป็นทางการ คุณสามารถกลับไปบันทึกแมตช์อื่นต่อได้
            </p>
            <Action href={back} primary>
              เลือกแมตช์ถัดไป
            </Action>
            <div className="w-full border-t pt-4 text-start">
              <ResultProgress status={match.resultStatus} />
            </div>
          </Card>
        )}
        {!canWrite && !submitted && (
          <Card className="grid gap-5 p-4 sm:p-6">
            <h2 className="text-lg font-semibold">ผลการแข่งขัน</h2>
            <ScoreReadout
              score={match.score}
              summary={match.scoreSummary}
              type={division?.scoreType}
              display={match.scoreDisplay}
              names={names}
              label="รายละเอียดผลการแข่งขัน"
            />
            <ResultProgress status={match.resultStatus} />
          </Card>
        )}
        <div
          className={`grid items-start gap-5 ${canWrite ? 'lg:grid-cols-[minmax(0,1fr)_280px]' : ''}`}
        >
          <div
            className={`grid min-w-0 gap-3 ${canWrite ? 'lg:col-start-2 lg:row-start-1 lg:sticky lg:top-6 [@media(max-height:600px)]:static' : ''}`}
          >
            <Card asChild>
              <article className="grid gap-3 p-4 text-card-foreground sm:p-5">
                <h2 className="text-base font-semibold">รายละเอียดแมตช์</h2>
                <p className="text-sm text-muted-foreground">
                  {sport?.name} · {division?.name} · {match.round}
                </p>
                <p className="flex items-start gap-2 text-sm">
                  <Clock3
                    size={16}
                    className="mt-0.5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  {dateLabel(match.startsAt)} · {timeLabel(match.startsAt)}
                </p>
                <p className="flex items-start gap-2 text-sm">
                  <MapPin
                    size={16}
                    className="mt-0.5 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                  {venue?.name ?? 'รอยืนยันสนาม'}
                </p>
                {!canWrite && <h2>{names.join(' — ')}</h2>}
                <div className="flex flex-wrap gap-2">
                  <Badge variant={match.matchStatus === 'live' ? 'live' : 'neutral'}>
                    {matchStatusLabels[match.matchStatus]}
                  </Badge>
                  <Badge variant={submitted ? 'submitted' : 'outline'}>
                    {resultStatusLabels[match.resultStatus]}
                  </Badge>
                </div>
                <p aria-label="คะแนนล่าสุด">คะแนนล่าสุด {match.scoreDisplay ?? '–'}</p>
                <small className="text-sm text-muted-foreground">
                  แมตช์ {match.matchNumber ?? match.id} · เวอร์ชัน {match.version}
                </small>
              </article>
            </Card>
            {readonly && <Notice kind="warning">{readonly} · เปิดให้อ่านอย่างเดียว</Notice>}
            {match.locked && <Notice kind="warning">ล็อกผล · ติดต่อผู้ดูแลงาน</Notice>}
            {submitted && <Notice kind="warning">รอผู้ดูแลงานตรวจสอบ · ผลยังไม่เป็นทางการ</Notice>}
            {match.scoreEntryBlockedReason && (
              <Notice kind="warning">{match.scoreEntryBlockedReason}</Notice>
            )}
            {!canWrite &&
              !readonly &&
              !match.locked &&
              !submitted &&
              !match.scoreEntryBlockedReason && (
                <Notice kind="warning">แมตช์นี้เปิดให้อ่านอย่างเดียว</Notice>
              )}
            {canWrite && (
              <Card className="grid gap-3 p-4 text-sm">
                <ShieldCheck size={20} className="text-muted-foreground" aria-hidden="true" />
                <h2 className="text-sm font-semibold">ก่อนส่งผล</h2>
                <p className="text-muted-foreground">
                  ตรวจสอบคู่แข่งขันและคะแนนทั้งสองฝั่ง บันทึกชั่วคราวได้ระหว่างแข่ง และส่งผลเมื่อจบแมตช์
                </p>
                <p className="border-t pt-3 text-muted-foreground">
                  ผู้ดูแลงานเป็นผู้ตรวจรับรองและประกาศผลทางการ
                </p>
              </Card>
            )}
          </div>
          {canWrite && score && (
            <form
              className="grid min-w-0 gap-4 lg:col-start-1 lg:row-start-1"
              aria-busy={!!pending}
              noValidate
              onSubmit={(event) => event.preventDefault()}
            >
              <h2 className="text-lg font-semibold">คะแนนการแข่งขัน</h2>
              <p className="text-sm text-muted-foreground" role="status">
                {draft ? 'มีคะแนนร่างที่ยังไม่ได้บันทึก' : 'กด + / − หรือแตะตัวเลขเพื่อกรอกคะแนน'} ·{' '}
                {score.type === 'time'
                  ? 'หน่วยวินาที'
                  : score.type === 'sets'
                    ? 'บันทึกคะแนนทีละเซต'
                    : 'ตรวจสอบชื่อทีมก่อนบันทึก'}
              </p>
              {score.type === 'time' && (
                <p className="text-sm text-muted-foreground">
                  {division.scoringConfig?.time_direction === 'highest_wins'
                    ? 'เวลามากกว่าชนะ'
                    : 'เวลาน้อยกว่าชนะ'}{' '}
                  · กรอกเป็นวินาที เช่น 54.6
                </p>
              )}
              <fieldset
                className="m-0 grid min-w-0 gap-3 border-0 p-0"
                disabled={!!pending || !!review || changed || confirmSubmit}
              >
                <legend className="sr-only">คะแนนที่ต้องการบันทึก</legend>
                <ScoreInputs
                  draft={score}
                  setDraft={edit}
                  names={draft?.names ?? names}
                  maxSets={division.scoringConfig?.best_of}
                  compactSets
                  fieldControls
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
                    <p className="text-sm text-muted-foreground">
                      Best of {division.scoringConfig.best_of}
                    </p>
                  )}
              </fieldset>
              {error instanceof AdapterError && error.code === 'VALIDATION' && (
                <div
                  ref={validation}
                  tabIndex={-1}
                  className="rounded-xl focus-visible:outline-none"
                >
                  <ErrorNotice error={error} />
                </div>
              )}
              <div className="sticky bottom-0 z-10 grid min-w-0 gap-3 border-t bg-background py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:grid-cols-2 [@media(max-height:500px)]:static">
                <Button
                  disabled={!online || !!pending || !!review || changed}
                  onClick={() => void write('save')}
                >
                  {pending === 'save' ? 'กำลังบันทึก…' : 'บันทึกคะแนนชั่วคราว'}
                </Button>
                <Button
                  primary
                  disabled={!online || !!pending || !!review || changed}
                  onClick={() => {
                    try {
                      validated(scoreCommandSchema, {
                        version: match.version,
                        entries: scoreEntries(match, score),
                      });
                      evaluateScore(match, division, scoreEntries(match, score), true);
                      setError(undefined);
                      setConfirmSubmit(true);
                    } catch (cause) {
                      setError(cause);
                    }
                  }}
                >
                  {pending === 'submit' ? 'กำลังส่งผล…' : `ส่งผลจบแมตช์${demo}`}
                </Button>
                <small className="text-sm text-muted-foreground sm:col-span-2">
                  บันทึกชั่วคราวระหว่างแข่ง · ส่งผลเมื่อจบแมตช์เท่านั้น
                </small>
              </div>
            </form>
          )}
        </div>
        {error !== undefined &&
          !(canWrite && error instanceof AdapterError && error.code === 'VALIDATION') && (
            <ErrorNotice error={error} />
          )}
        {message && <Notice kind="success">{message}</Notice>}
        {(checking || review === 'compare') && (
          <div className="grid gap-3">
            <Notice kind="warning">
              {checking
                ? 'ตรวจสอบคะแนนล่าสุดก่อนบันทึกอีกครั้ง'
                : canWrite && canRebase
                  ? 'เปรียบเทียบคะแนนล่าสุดกับร่างก่อนเลือกว่าจะใช้ร่างต่อหรือไม่'
                  : 'ข้อมูลแมตช์เปลี่ยนแล้ว ร่างนี้เก็บไว้สำหรับตรวจสอบ'}
            </Notice>
            {review === 'compare' && draft && (
              <div className="grid gap-4 md:grid-cols-2">
                <Card className="grid content-start gap-4 p-4">
                  <h2 className="font-semibold">คะแนนล่าสุดในระบบ</h2>
                  <p className="text-sm text-muted-foreground">เวอร์ชัน {match.version}</p>
                  <ScoreReadout
                    score={match.score}
                    summary={match.scoreSummary}
                    type={division?.scoreType}
                    display={match.scoreDisplay}
                    names={names}
                    label="คะแนนระบบสำหรับเปรียบเทียบ"
                  />
                </Card>
                <Card className="grid content-start gap-4 p-4">
                  <h2 className="font-semibold">ร่างของคุณ</h2>
                  <p className="text-sm text-muted-foreground">เริ่มจากเวอร์ชัน {draft.version}</p>
                  <ScoreReadout
                    score={draft.score}
                    names={draft.names}
                    label="คะแนนร่างสำหรับเปรียบเทียบ"
                  />
                </Card>
              </div>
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
                    ใช้ร่างกับเวอร์ชัน {match.version}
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
        {leaveAction && (
          <Dialog
            className={dialogClassName}
            title="ออกจากหน้าบันทึกคะแนน?"
            closeDisabled={!!pending}
            onClose={() => setLeaveAction(undefined)}
          >
            <Notice kind="warning">มีคะแนนร่างที่ยังไม่ได้บันทึก หากออกจากหน้านี้ร่างจะหายไป</Notice>
            <Button primary onClick={() => setLeaveAction(undefined)}>
              อยู่หน้านี้ต่อ
            </Button>
            <Button
              disabled={!!pending}
              onClick={() => {
                const proceed = leaveAction;
                setLeaveAction(undefined);
                setDraft(undefined);
                proceed();
              }}
            >
              ออกโดยไม่บันทึก
            </Button>
          </Dialog>
        )}
        {confirmSubmit && score && (
          <Dialog
            className={dialogClassName}
            title="ตรวจทานก่อนส่งผล"
            onClose={() => setConfirmSubmit(false)}
          >
            <p>
              {sport?.name} · {division?.name} · {match.round}
            </p>
            <ScoreReadout score={score} names={names} label="คะแนนที่ตรวจทานก่อนส่ง" />
            <Notice>ส่งแล้วจะรอผู้ดูแลตรวจสอบ และจะแก้คะแนนในหน้านี้ไม่ได้</Notice>
            {(!canWrite || changed || !!review) && (
              <Notice kind="warning">ข้อมูลแมตช์เปลี่ยนแล้ว กรุณากลับไปตรวจสอบคะแนนล่าสุด</Notice>
            )}
            <Button
              primary
              disabled={!online || !canWrite || changed || !!review || !!pending}
              onClick={() => {
                setConfirmSubmit(false);
                void write('submit');
              }}
            >
              ยืนยันส่งผล{demo}
            </Button>
            <Button onClick={() => setConfirmSubmit(false)}>กลับไปแก้ไข</Button>
          </Dialog>
        )}
      </section>
    </ScorekeeperLayout>
  );
}
