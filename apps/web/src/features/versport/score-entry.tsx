'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, ChevronLeft, Clock3, MapPin } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LogoutActions } from './auth/account';
import { useAuthMode } from './auth/provider';
import {
  appendScore,
  claimScores,
  scoreScope,
  readQueue,
  removeScores,
  type OfflineScoreMutation,
} from '@/lib/offline-db';
import type { ScorekeeperAdapter } from './scorekeeper/real-adapter';
import { AdapterError, type EventData } from './contracts';
import {
  evaluateScore,
  initialScore,
  scoreTotals,
  multiEntryScoreCommandSchema,
  validated,
} from './event-admin/result-model';
import { ScoreInputs } from './event-admin/score-inputs';
import { ScorekeeperLayout } from './layouts';
import { ScorekeeperFeedback } from './scorekeeper/feedback';
import { ScoreReadout, ResultProgress } from './scorekeeper/score-readout';
import { RankedResults } from './ranked-results';
import { Button, buttonClass, Dialog, Input } from './primitives';
import {
  type AssignedScore,
  assignedParticipants,
  assignedScoreEntries,
  canEnterAssignedScore,
  matchesStoredScore,
  scoreTypeLabels,
} from './scorekeeper/scoring';
import { initialListState, useScorekeeperListStore } from './scorekeeper/ui-store';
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

type Draft = {
  score: AssignedScore;
  version: number;
  participants: string;
  names: [string, string];
};
type Operation = 'save' | 'submit';
type Review = 'check' | 'compare';
const dialogClassName =
  'max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-xl !animate-none p-4 [overflow-wrap:anywhere] sm:p-6 [&>*]:min-w-0 [&>div:first-child]:pr-12';

export function ScoreEntry({
  data,
  adapter,
  publish,
  scopeKey,
}: {
  data: EventData;
  adapter: ScorekeeperAdapter;
  publish: (latest: EventData) => void;
  scopeKey: string;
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
  const participants = assignedParticipants(match);
  const ranked = match.rankedEntries;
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
  const canWrite =
    event.status === 'active' && !!division && canEnterAssignedScore(match, division.scoreType);
  const scoreType = division?.scoreType;
  const currentScore: AssignedScore | undefined = ranked
    ? scoreType === 'points' || scoreType === 'time'
      ? { type: 'ranking', metric: scoreType, entries: ranked }
      : undefined
    : scoreType && initialScore(scoreType, match.score);
  const canRebase =
    draft?.participants === participants &&
    draft?.score.type === currentScore?.type &&
    (draft?.score.type !== 'ranking' ||
      (currentScore?.type === 'ranking' && draft.score.metric === currentScore.metric));
  const changed = draft !== undefined && (draft.version !== match.version || !canRebase);
  const memberId = data.scorekeeperMembershipId;
  const queueScope =
    mode === 'real' && memberId && adapter.syncScores
      ? scoreScope(memberId, event.slug, match.id)
      : undefined;
  const [queued, setQueued] = useState<OfflineScoreMutation[]>([]);
  const [queueReady, setQueueReady] = useState(!queueScope);
  const [storageFailed, setStorageFailed] = useState(false);
  const lastQueued = queued.at(-1);
  const waiting = !!lastQueued && (online || lastQueued.action === 'submit' || !!review);
  const blocked = (!online && (!queueScope || storageFailed)) || !queueReady || waiting;
  const stored = lastQueued?.score;
  const restored: AssignedScore | undefined =
    stored?.type === 'ranking'
      ? {
          ...stored,
          entries: stored.entries.map((entry) => ({
            ...ranked?.find((current) => current.entryId === entry.entryId),
            ...entry,
          })),
        }
      : stored;
  const score = draft?.score ?? restored ?? currentScore;
  const [syncing, setSyncing] = useState(false);
  const queuedDraft = (row: OfflineScoreMutation): Draft => ({
    score: restored ?? row.score,
    version: row.version,
    participants: row.participants,
    names,
  });

  useEffect(() => {
    if (!queueScope) return;
    let active = true;
    void readQueue(queueScope)
      .then((items) => {
        if (active) setQueued(items);
      })
      .catch(() => {
        if (active) setStorageFailed(true);
      })
      .finally(() => {
        if (active) setQueueReady(true);
      });
    return () => {
      active = false;
    };
  }, [queueScope]);

  async function syncQueue() {
    if (!lastQueued || !memberId || !adapter.syncScores || busy.current || review || !online)
      return;
    const items = queued;
    const first = items[0]!;
    const last = lastQueued;
    lastOperation.current = last.action === 'submit' ? 'submit' : 'save';
    start('read');
    setSyncing(true);
    try {
      if (
        !canWrite ||
        first.version !== match.version ||
        first.participants !== participants ||
        last.score.type !== currentScore?.type ||
        items.some((item) => item.status === 'review')
      ) {
        setDraft(draft ?? queuedDraft(last));
        setReview('check');
        return;
      }
      const operations = items.map(({ version, entries, action, clientRequestId }) => ({
        ...validated(multiEntryScoreCommandSchema, { version, entries }),
        action,
        clientRequestId,
      }));
      await claimScores(items);
      const results = await adapter.syncScores(event.slug, match.id, memberId, operations);
      const failed = results.findIndex((r) => r.status !== 'applied');
      const applied = failed < 0 ? items.length : failed;
      await removeScores(items.slice(0, applied));
      setQueued(items.slice(applied));
      const latest = await readLatest();
      if (failed >= 0) {
        setDraft(draft ?? queuedDraft(last));
        setReview('compare');
        setMessage('ซิงค์ได้บางส่วนหรือข้อมูลเปลี่ยน กรุณาเปรียบเทียบคะแนนก่อนดำเนินการต่อ');
      } else {
        if (
          draft &&
          latest.version === last.version + 1 &&
          assignedParticipants(latest) === participants &&
          matchesStoredScore(latest, last.score)
        )
          setDraft({ ...draft, version: latest.version });
        setMessage('ซิงค์คะแนนที่บันทึกออฟไลน์แล้ว');
      }
    } catch (cause) {
      setDraft(draft ?? queuedDraft(last));
      setReview('check');
      setError(
        cause instanceof AdapterError
          ? cause
          : new AdapterError('UNAVAILABLE', 'ซิงค์ไม่สำเร็จ กรุณาตรวจสอบคะแนนล่าสุด'),
      );
      if (
        cause instanceof AdapterError &&
        ['UNAUTHENTICATED', 'FORBIDDEN', 'NOT_FOUND'].includes(cause.code)
      )
        setAccessLost(true);
    } finally {
      setSyncing(false);
      finish();
    }
  }
  const syncRef = useRef(syncQueue);
  useEffect(() => {
    syncRef.current = syncQueue;
  });
  useEffect(() => {
    if (online && lastQueued && !pending && !review && !confirmSubmit) void syncRef.current();
  }, [online, lastQueued, pending, review, confirmSubmit]);

  async function clearQueue() {
    await removeScores(queued);
    setQueued([]);
  }
  async function resolveQueue(keep: boolean) {
    if (busy.current) return;
    start('read');
    try {
      if (queued.length) await clearQueue();
      setDraft(keep && draft ? { ...draft, version: match.version } : undefined);
      setReview(undefined);
    } catch {
      setError(new AdapterError('UNAVAILABLE', 'ยังล้างคิวในอุปกรณ์ไม่ได้ กรุณาลองใหม่'));
    } finally {
      finish();
    }
  }
  const resultSummary = (label: string) =>
    ranked ? (
      <section aria-label={label} className="min-w-0">
        {ranked.length ? (
          <RankedResults
            entries={ranked}
            time={scoreType === 'time'}
            showRank={ranked.some(({ rankPosition }) => rankPosition !== null)}
          />
        ) : (
          <p>ยังไม่มีผู้เข้าแข่งขัน</p>
        )}
      </section>
    ) : (
      <ScoreReadout
        score={match.score}
        summary={match.scoreSummary}
        type={scoreType}
        display={match.scoreDisplay}
        names={names}
        label={label}
      />
    );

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

  function edit(value: AssignedScore) {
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
      const sameParticipants = assignedParticipants(latest) === draft?.participants;
      const expectedStatus = lastOperation.current === 'save' ? 'live_provisional' : 'submitted';
      const sameScore =
        sameParticipants &&
        draft &&
        latest.version > draft.version &&
        latest.resultStatus === expectedStatus &&
        matchesStoredScore(latest, draft.score);
      if (sameScore) {
        if (queued.length) await clearQueue();
        setDraft(undefined);
        setReview(undefined);
        setMessage('คะแนนล่าสุดตรงกับร่างแล้ว');
      } else {
        setReview(
          draft && (queued.length > 0 || latest.version !== draft.version || !sameParticipants)
            ? 'compare'
            : undefined,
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
    if (busy.current || !canWrite || review || changed || !score || blocked) return;
    const current = draft ?? { score, version: match.version, participants, names };
    let command;
    try {
      command = validated(multiEntryScoreCommandSchema, {
        version: current.version,
        entries: assignedScoreEntries(match, score, operation === 'submit'),
      });
    } catch (cause) {
      setError(cause);
      return;
    }
    const fingerprint = JSON.stringify([operation, command]);
    const requestId = requestIds.current.get(fingerprint) ?? crypto.randomUUID();
    requestIds.current.set(fingerprint, requestId);
    start(operation);
    lastOperation.current = operation;
    setDraft(current);
    let accepted = false;
    const persist = async (status: OfflineScoreMutation['status']) => {
      if (!queueScope) return;
      const storedScore =
        score.type === 'ranking'
          ? {
              ...score,
              entries: score.entries.map(({ entryId, slot, scoreNumeric, rankPosition }) => ({
                entryId,
                slot,
                scoreNumeric,
                rankPosition,
              })),
            }
          : score;
      const items = await appendScore({
        scope: queueScope,
        matchId: match.id,
        participants,
        score: storedScore,
        clientRequestId: status === 'pending' ? crypto.randomUUID() : requestId,
        version: lastQueued ? lastQueued.version + 1 : current.version,
        action: operation === 'submit' ? 'submit' : 'update_score',
        entries: command.entries,
        status,
      });
      setQueued(items);
    };
    try {
      if (!navigator.onLine || !online || lastQueued) {
        if (!queueScope) throw new AdapterError('UNAVAILABLE', 'ไม่สามารถบันทึกออฟไลน์ได้');
        try {
          await persist('pending');
          setDraft(undefined);
        } catch {
          setError(
            new AdapterError(
              'UNAVAILABLE',
              'บันทึกลงอุปกรณ์ไม่ได้ คิวอาจเต็มหรือมีการเปลี่ยนแปลง กรุณาเก็บหน้านี้ไว้',
            ),
          );
        }
        return;
      }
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
      if (
        !accepted &&
        cause instanceof AdapterError &&
        cause.code === 'UNKNOWN_OUTCOME' &&
        queueScope
      ) {
        // A response lost after dispatch may already have committed. Never auto-replay it.
        try {
          await persist('review');
        } catch {
          setStorageFailed(true);
        }
      }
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
        {!online &&
          (queueScope && !storageFailed ? (
            <Notice kind="warning">
              ออฟไลน์ · บันทึกลงอุปกรณ์ได้ เก็บไว้ 24 ชั่วโมง เปิดแมตช์นี้เมื่อออนไลน์เพื่อซิงค์
            </Notice>
          ) : (
            <ScorekeeperConnection online={online} hasDraft={!!draft} />
          ))}
        {lastQueued && (
          <Notice kind="warning">
            {syncing ? 'กำลังซิงค์' : review ? 'รอตรวจสอบ' : 'รอซิงค์'} {queued.length} รายการ ·{' '}
            {lastQueued.action === 'submit' ? 'รอส่งผลจบแมตช์' : 'คะแนนชั่วคราว'}{' '}
            ยังไม่ได้รับการยืนยันจากเซิร์ฟเวอร์
          </Notice>
        )}
        {submitted && (
          <Card className="grid justify-items-center gap-4 p-6 text-center sm:p-8">
            <CheckCircle2 className="size-12 text-[var(--success-text)]" aria-hidden="true" />
            <h2 className="text-xl font-bold">ส่งผลการแข่งขันเรียบร้อย</h2>
            <div className="w-full max-w-xl text-start">{resultSummary('ผลที่ส่งแล้ว')}</div>
            <p className="max-w-md text-sm text-muted-foreground">
              รอผู้ดูแลงานตรวจสอบ ผลนี้ยังไม่เป็นทางการ คุณสามารถกลับไปบันทึกแมตช์อื่นต่อได้
            </p>
            <Link
              href={back}
              className={buttonClass(true)}
              onClick={() =>
                useScorekeeperListStore
                  .getState()
                  .update(scopeKey, { ...initialListState, view: 'ready' })
              }
            >
              เลือกแมตช์ถัดไป
            </Link>
            <div className="w-full border-t pt-4 text-start">
              <ResultProgress status={match.resultStatus} />
            </div>
          </Card>
        )}
        {!canWrite && !submitted && (
          <Card className="grid gap-5 p-4 sm:p-6">
            <h2 className="text-lg font-semibold">ผลการแข่งขัน</h2>
            {resultSummary('รายละเอียดผลการแข่งขัน')}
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
                <h2 className="text-base font-semibold [overflow-wrap:anywhere]">
                  {sport?.name ?? 'รายละเอียดแมตช์'}
                  {division && ` · ${division.name}`}
                </h2>
                {match.round && <p className="text-sm text-muted-foreground">{match.round}</p>}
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
                <div className="flex flex-wrap gap-2">
                  {ranked && <Badge variant="outline">จัดอันดับ · {ranked.length} รายการ</Badge>}
                  <Badge variant={match.matchStatus === 'live' ? 'live' : 'neutral'}>
                    {matchStatusLabels[match.matchStatus]}
                  </Badge>
                  <Badge variant={submitted ? 'submitted' : 'outline'}>
                    {resultStatusLabels[match.resultStatus]}
                  </Badge>
                </div>
                <p aria-label="คะแนนล่าสุด" className="text-sm">
                  คะแนนล่าสุด {match.scoreDisplay ?? '–'}
                </p>
                <small className="text-sm text-muted-foreground">
                  {match.matchNumber !== undefined && `แมตช์ที่ ${match.matchNumber} · `}เวอร์ชัน{' '}
                  {match.version}
                </small>
              </article>
            </Card>
            {readonly && <Notice kind="warning">{readonly} · เปิดให้อ่านอย่างเดียว</Notice>}
            {match.locked && <Notice kind="warning">ล็อกผล · ติดต่อผู้ดูแลงาน</Notice>}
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
          </div>
          {canWrite && score && (
            <form
              className="grid min-w-0 gap-4 lg:col-start-1 lg:row-start-1"
              aria-busy={!!pending}
              noValidate
              onSubmit={(event) => event.preventDefault()}
            >
              <div className="grid gap-1">
                <h2 className="text-lg font-semibold">
                  {score.type === 'ranking'
                    ? 'ผลรอบจัดอันดับ'
                    : score.type === 'time'
                      ? 'เวลาแข่งขัน'
                      : `คะแนนการแข่งขัน · ${scoreTypeLabels[score.type]}`}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {score.type === 'ranking'
                    ? 'กรอกอย่างน้อย 2 รายการเพื่อบันทึกชั่วคราว และกรอกให้ครบก่อนส่งผล'
                    : score.type === 'sets'
                      ? 'กรอกคะแนนของทั้งสองฝั่งในแต่ละเซตที่แข่ง'
                      : score.type === 'esports'
                        ? 'กรอกจำนวนเกมที่ชนะและระบุแผนที่หรือรอบได้'
                        : score.type === 'points'
                          ? 'แตะตัวเลขเพื่อกรอกคะแนน หรือปรับทีละแต้มด้วย + / −'
                          : 'กรอกเวลาเป็นวินาที เช่น 54.600'}
                </p>
                {score.type === 'ranking' && (
                  <p className="text-sm text-muted-foreground">
                    กรอกแล้ว{' '}
                    {score.entries.filter(({ scoreNumeric }) => scoreNumeric !== null).length} จาก{' '}
                    {score.entries.length} รายการ
                  </p>
                )}
                {(score.type === 'time' ||
                  (score.type === 'ranking' && score.metric === 'time')) && (
                  <p className="text-sm text-muted-foreground">
                    {division.scoringConfig?.time_direction === 'highest_wins'
                      ? 'เวลามากกว่าชนะ'
                      : 'เวลาน้อยกว่าชนะ'}
                  </p>
                )}
              </div>
              <fieldset
                className="m-0 grid min-w-0 gap-3 border-0 p-0"
                disabled={
                  !queueReady || waiting || !!pending || !!review || changed || confirmSubmit
                }
              >
                <legend className="sr-only">คะแนนที่ต้องการบันทึก</legend>
                {score.type === 'ranking' ? (
                  <div className="grid min-w-0 gap-2">
                    {score.entries.map(({ entryId, slot, teamName, scoreNumeric }) => (
                      <label
                        key={entryId}
                        className="grid min-w-0 grid-cols-[minmax(0,1fr)_minmax(6rem,8rem)] items-center gap-3 rounded-xl border bg-card p-3"
                      >
                        <span className="min-w-0 [overflow-wrap:anywhere]">
                          <strong className="block">{teamName ?? 'ผู้เข้าแข่งขัน'}</strong>
                          <span className="text-sm text-muted-foreground">
                            ลำดับที่ {slot} · {score.metric === 'time' ? 'วินาที' : 'คะแนน'}
                          </span>
                        </span>
                        <Input
                          type="number"
                          min="0"
                          max="999999999.999"
                          step="0.001"
                          inputMode="decimal"
                          className="min-h-16 w-full px-2 text-center text-lg tabular-nums"
                          value={scoreNumeric ?? ''}
                          onChange={({ target }) =>
                            edit({
                              ...score,
                              entries: score.entries.map((entry) =>
                                entry.entryId === entryId
                                  ? {
                                      ...entry,
                                      scoreNumeric:
                                        target.value === '' ? null : target.valueAsNumber,
                                    }
                                  : entry,
                              ),
                            })
                          }
                        />
                      </label>
                    ))}
                  </div>
                ) : (
                  <ScoreInputs
                    draft={score}
                    setDraft={edit}
                    names={draft?.names ?? names}
                    maxSets={division.scoringConfig?.best_of}
                    fieldControls
                  />
                )}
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
                      ชนะ {Math.ceil(division.scoringConfig.best_of / 2)} จากสูงสุด{' '}
                      {division.scoringConfig.best_of} {score.type === 'sets' ? 'เซต' : 'เกม'}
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
                  disabled={blocked || !!pending || !!review || changed}
                  onClick={() => void write('save')}
                >
                  {pending === 'save'
                    ? 'กำลังบันทึก…'
                    : !online && queueScope
                      ? 'บันทึกคะแนนออฟไลน์'
                      : 'บันทึกคะแนนชั่วคราว'}
                </Button>
                <Button
                  primary
                  disabled={blocked || !!pending || !!review || changed}
                  onClick={() => {
                    try {
                      const { entries } = validated(multiEntryScoreCommandSchema, {
                        version: match.version,
                        entries: assignedScoreEntries(match, score, true),
                      });
                      if (score.type !== 'ranking') evaluateScore(match, division, entries, true);
                      setError(undefined);
                      setConfirmSubmit(true);
                    } catch (cause) {
                      setError(cause);
                    }
                  }}
                >
                  {pending === 'submit' ? 'กำลังส่งผล…' : `ส่งผลจบแมตช์${demo}`}
                </Button>
                <p className="text-sm text-muted-foreground sm:col-span-2" role="status">
                  {lastQueued && !draft
                    ? 'บันทึกในอุปกรณ์แล้ว · รอซิงค์'
                    : draft
                      ? 'มีการแก้ไขที่ยังไม่ได้บันทึก'
                      : 'ส่งผลเมื่อจบการแข่งขันเพื่อให้ผู้ดูแลตรวจสอบ'}
                </p>
              </div>
            </form>
          )}
        </div>
        {error !== undefined &&
          !(canWrite && error instanceof AdapterError && error.code === 'VALIDATION') && (
            <ErrorNotice error={error} />
          )}
        {message && <Notice kind={review ? 'warning' : 'success'}>{message}</Notice>}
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
                  {resultSummary('คะแนนระบบสำหรับเปรียบเทียบ')}
                </Card>
                <Card className="grid content-start gap-4 p-4">
                  <h2 className="font-semibold">ร่างของคุณ</h2>
                  <p className="text-sm text-muted-foreground">เริ่มจากเวอร์ชัน {draft.version}</p>
                  <DraftReadout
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
                  <Button disabled={!!pending} onClick={() => void resolveQueue(true)}>
                    ใช้ร่างกับเวอร์ชัน {match.version}
                  </Button>
                )}
                {lastQueued && (
                  <p>เมื่อเลือกใช้ร่างหรือทิ้งร่าง ระบบจะล้างคิวของแมตช์นี้ หากเลือกใช้ร่างให้ตรวจสอบแล้วบันทึกอีกครั้ง</p>
                )}
                <Button disabled={!!pending} onClick={() => void resolveQueue(false)}>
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
            <DraftReadout score={score} names={names} label="คะแนนที่ตรวจทานก่อนส่ง" />
            <Notice>ส่งแล้วจะรอผู้ดูแลตรวจสอบ และจะแก้คะแนนในหน้านี้ไม่ได้</Notice>
            {(!canWrite || changed || !!review) && (
              <Notice kind="warning">ข้อมูลแมตช์เปลี่ยนแล้ว กรุณากลับไปตรวจสอบคะแนนล่าสุด</Notice>
            )}
            <Button
              primary
              disabled={blocked || !canWrite || changed || !!review || !!pending}
              onClick={() => {
                setConfirmSubmit(false);
                void write('submit');
              }}
            >
              {!online && queueScope ? 'ยืนยันเก็บผลเพื่อส่งเมื่อออนไลน์' : 'ยืนยันส่งผล' + demo}
            </Button>
            <Button onClick={() => setConfirmSubmit(false)}>กลับไปแก้ไข</Button>
          </Dialog>
        )}
      </section>
    </ScorekeeperLayout>
  );
}

function DraftReadout({
  score,
  names,
  label,
}: {
  score: AssignedScore;
  names: [string, string];
  label: string;
}) {
  return score.type === 'ranking' ? (
    <section aria-label={label}>
      <RankedResults entries={score.entries} time={score.metric === 'time'} showRank={false} />
    </section>
  ) : (
    <ScoreReadout score={score} names={names} label={label} />
  );
}
