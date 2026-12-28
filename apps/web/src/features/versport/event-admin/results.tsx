'use client';

import { Input } from '../primitives';
import { ShadcnTextarea as Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

import { useMutation } from '@tanstack/react-query';
import { ChevronLeft, ClipboardCheck, SlidersHorizontal, Trophy } from 'lucide-react';
import { useId, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { create } from 'zustand';
import { ShadcnButton } from '@/components/ui/button';
import {
  AdapterError,
  type EventData,
  type ImpactPreview,
  type Match,
  type ResultExceptionCommand,
  type ResultScoreCommand,
  type VersportAdapter,
} from '../contracts';
import { useAuth, useAuthMode } from '../auth/provider';
import { EmptyPanel, SearchField, StatusDotBadge, TableCard, TableFooter } from '../control-ui';
import { Button, Select } from '../primitives';
import { eventPath, type ScreenRoute } from '../routes';
import { bangkokInput } from '../setup-screens';
import {
  Action,
  dateLabel,
  ErrorNotice,
  Field,
  matchStatusLabels,
  Modal,
  Notice,
  resultStatusLabels,
  timeLabel,
} from '../ui';
import {
  canEnterScore,
  initialScore,
  isScoreEditable,
  resultParticipants,
  resultProtected,
  scoreEntries,
} from './result-model';
import { ScoreInputs } from './score-inputs';
import { RankedResults } from '../ranked-results';
import { ScoreReadout } from '../scorekeeper/score-readout';
import { ScheduleConflict } from './schedule-model';
import { isReadonly } from './shell';

type Props = {
  route: ScreenRoute;
  data: EventData;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
};
const teamName = (data: EventData, id: string) =>
  data.teams.find((team) => team.id === id)?.name ?? 'รอคู่แข่งขัน';
const matchName = (data: EventData, match: Match) =>
  match.rankedEntries
    ? `${match.rankedEntries.length} รายการสมัคร`
    : `${teamName(data, match.homeId)} — ${teamName(data, match.awayId)}`;
const resultMessage = {
  score: 'บันทึกคะแนนชั่วคราวแล้ว (จำลอง)',
  submit: 'ส่งผลจบแมตช์แล้ว (จำลอง)',
  verify: 'ตรวจรับรองผลแล้ว (จำลอง)',
  officialize: 'ประกาศผลอย่างเป็นทางการแล้ว (จำลอง)',
  exception: 'บันทึกข้อยกเว้นแล้ว (จำลอง)',
};
const realResultMessage = {
  score: 'บันทึกคะแนนชั่วคราวแล้ว',
  submit: 'ส่งผลจบแมตช์แล้ว',
  verify: 'ตรวจรับรองผลแล้ว',
  officialize: 'ประกาศผลอย่างเป็นทางการแล้ว',
  exception: 'บันทึกข้อยกเว้นแล้ว',
};
const pageSize = 8;
const matchTone: Record<
  Match['matchStatus'],
  'neutral' | 'live' | 'finished' | 'warning' | 'danger'
> = {
  scheduled: 'neutral',
  live: 'live',
  finished: 'finished',
  postponed: 'warning',
  cancelled: 'danger',
};
const resultTone: Record<
  Match['resultStatus'],
  'neutral' | 'provisional' | 'submitted' | 'verified' | 'live' | 'danger'
> = {
  pending: 'neutral',
  live_provisional: 'provisional',
  submitted: 'submitted',
  verified: 'verified',
  official: 'live',
  disputed: 'danger',
};

export function ManageResults({ route, data, adapter, refresh }: Props) {
  if (!route.resourceId) return <ResultQueue key={data.event.slug} data={data} />;
  const match = data.matches.find(({ id }) => id === route.resourceId);
  return match ? (
    <ResultDetail
      key={`${data.event.slug}:${match.id}`}
      match={match}
      data={data}
      adapter={adapter}
      refresh={refresh}
    />
  ) : (
    <Notice kind="error">ไม่พบผลการแข่งขันในงานนี้</Notice>
  );
}

const initialQueue = { search: '', sport: '', status: '', result: '', page: 1 };
const useResultQueue = create<{
  scopes: Record<string, typeof initialQueue>;
  update: (scope: string, patch: Partial<typeof initialQueue>) => void;
}>((set) => ({
  scopes: {},
  update: (scope, patch) =>
    set(({ scopes }) => ({
      scopes: Object.fromEntries(
        [
          ...Object.entries(scopes).filter(([key]) => key !== scope),
          [scope, { ...(scopes[scope] ?? initialQueue), ...patch }],
        ].slice(-20),
      ),
    })),
}));

const queueOptions = [
  { value: '', label: 'ทุกผล' },
  { value: 'submitted', label: 'รอตรวจรับรอง' },
  { value: 'verified', label: 'รอประกาศผล' },
  { value: 'official', label: 'ประกาศแล้ว' },
] as const;

const queuePriority: Record<Match['resultStatus'], number> = {
  submitted: 0,
  verified: 1,
  live_provisional: 2,
  pending: 3,
  disputed: 4,
  official: 5,
};

const matchNumber = (match: Match) =>
  match.matchNumber !== undefined ? `แมตช์ที่ ${match.matchNumber}` : match.round || 'แมตช์การแข่งขัน';

export function resultPageHeading(route: ScreenRoute) {
  if (route.section !== 'results') return undefined;
  return route.resourceId ? 'รายละเอียดผลการแข่งขัน' : 'จัดการผลการแข่งขัน';
}

function ResultQueue({ data }: { data: EventData }) {
  const {
    state: { epoch },
  } = useAuth();
  const mode = useAuthMode();
  const scope = `${mode}:${data.event.slug}:${epoch}`;
  const { search, sport, status, result, page } = useResultQueue(
    (store) => store.scopes[scope] ?? initialQueue,
  );
  const update = useResultQueue((store) => store.update);
  const [advanced, setAdvanced] = useState(false);
  const filterId = useId();
  const readonly = isReadonly(data.event);
  const divisions = new Map(data.divisions.map((division) => [division.id, division]));
  const sports = new Map(data.sports.map(({ id, name }) => [id, name]));
  const query = search.trim().toLocaleLowerCase('th');
  const filtered = data.matches
    .filter((match) => {
      const division = divisions.get(match.divisionId);
      return (
        (!sport || division?.sportId === sport) &&
        (!status || match.matchStatus === status) &&
        (!result || match.resultStatus === result) &&
        (!query ||
          [
            match.id,
            match.matchNumber,
            match.round,
            matchName(data, match),
            division?.name,
            sports.get(division?.sportId ?? ''),
            ...(match.rankedEntries ?? []).map(({ teamName }) => teamName),
          ]
            .join(' ')
            .toLocaleLowerCase('th')
            .includes(query))
      );
    })
    .sort(
      (a, b) =>
        queuePriority[a.resultStatus] - queuePriority[b.resultStatus] ||
        (a.startsAt ?? '\uffff').localeCompare(b.startsAt ?? '\uffff'),
    );
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const hasFilters = Boolean(search || sport || status || result);
  const advancedActive = Boolean(
    status || (result && !queueOptions.some(({ value }) => value === result)),
  );

  return (
    <div className="grid min-w-0 gap-4 sm:gap-5">
      <div
        role="group"
        aria-label="เลือกคิวตรวจผล"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3"
      >
        {queueOptions.map(({ value, label }) => {
          const count = data.matches.filter(
            (match) => !value || match.resultStatus === value,
          ).length;
          return (
            <ShadcnButton
              key={value}
              variant="outline"
              aria-pressed={result === value}
              className="min-h-16 min-w-0 flex-col items-start gap-0.5 whitespace-normal px-3 text-start text-sm aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:text-accent-foreground sm:px-4"
              onClick={() => update(scope, { result: value, page: 1 })}
            >
              <span>{label}</span>
              <span className="text-xl font-bold tabular-nums">
                {count}
                <span className="sr-only"> แมตช์</span>
              </span>
            </ShadcnButton>
          );
        })}
      </div>

      <TableCard className="min-w-0">
        <div className="grid min-w-0 gap-3 border-b border-border p-3 sm:p-4">
          <div className="grid min-w-0 items-start gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)] xl:grid-cols-[minmax(0,1fr)_minmax(0,0.65fr)_auto]">
            <SearchField
              label="ค้นหาผลการแข่งขัน"
              placeholder="ค้นหาเลขแมตช์ ชื่อทีม กีฬา หรือรุ่น"
              value={search}
              onChange={(value) => update(scope, { search: value, page: 1 })}
              className="min-w-0"
            />
            <Select
              aria-label="ชนิดกีฬา"
              value={sport}
              onChange={(event) => update(scope, { sport: event.target.value, page: 1 })}
              className="w-full min-w-0"
            >
              <option value="">ชนิดกีฬา: ทั้งหมด</option>
              {data.sports.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </Select>
            <div className="flex flex-wrap gap-2 sm:col-span-2 xl:col-span-1">
              <Button
                className="min-w-0 flex-1 whitespace-normal sm:flex-none"
                aria-expanded={advanced}
                aria-controls={filterId}
                onClick={() => setAdvanced(!advanced)}
              >
                <SlidersHorizontal size={16} aria-hidden="true" />
                ตัวกรองเพิ่มเติม{advancedActive && ' · ใช้งานอยู่'}
              </Button>
              {hasFilters && <Button onClick={() => update(scope, initialQueue)}>ล้างตัวกรอง</Button>}
            </div>
          </div>
          <div id={filterId} hidden={!advanced}>
            <div className="grid min-w-0 gap-2 sm:grid-cols-2">
              <Select
                aria-label="สถานะแมตช์"
                value={status}
                onChange={(event) => update(scope, { status: event.target.value, page: 1 })}
                className="w-full min-w-0"
              >
                <option value="">สถานะแมตช์: ทั้งหมด</option>
                {Object.entries(matchStatusLabels).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </Select>
              <Select
                aria-label="สถานะผล"
                value={result}
                onChange={(event) => update(scope, { result: event.target.value, page: 1 })}
                className="w-full min-w-0"
              >
                <option value="">สถานะผล: ทั้งหมด</option>
                {Object.entries(resultStatusLabels).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </div>

        {filtered.length ? (
          <ul className="divide-y divide-border" aria-label="รายการผลการแข่งขัน">
            {filtered.slice((current - 1) * pageSize, current * pageSize).map((match) => {
              const division = divisions.get(match.divisionId);
              const title = match.rankedEntries
                ? (division?.name ?? 'รอบจัดอันดับ')
                : matchName(data, match);
              const nextAction = nextResultAction(match, readonly);
              const action =
                nextAction === 'verify'
                  ? 'ตรวจรับรองผล'
                  : nextAction === 'officialize'
                    ? 'รอประกาศผล'
                    : 'เปิดรายละเอียด';
              return (
                <li
                  key={match.id}
                  className="grid min-w-0 gap-3 p-3 [overflow-wrap:anywhere] hover:bg-muted/25 sm:p-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,0.75fr)_auto] xl:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs text-muted-foreground">
                      {[
                        sports.get(division?.sportId ?? ''),
                        !match.rankedEntries && division?.name,
                        matchNumber(match),
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    <h2 className="text-sm font-semibold">{title}</h2>
                    <p className="text-xs text-muted-foreground">
                      {dateLabel(match.startsAt)} · {timeLabel(match.startsAt)}
                    </p>
                  </div>
                  <div className="grid min-w-0 gap-1.5">
                    <strong className="text-sm tabular-nums">
                      {match.scoreDisplay ?? 'ยังไม่มีคะแนน'}
                    </strong>
                    <div className="flex flex-wrap gap-1.5">
                      <StatusDotBadge status={matchTone[match.matchStatus]}>
                        {matchStatusLabels[match.matchStatus]}
                      </StatusDotBadge>
                      <StatusDotBadge status={resultTone[match.resultStatus]}>
                        {resultStatusLabels[match.resultStatus]}
                      </StatusDotBadge>
                    </div>
                  </div>
                  <ShadcnButton
                    asChild
                    variant={action === 'เปิดรายละเอียด' ? 'outline' : 'default'}
                    className="w-full whitespace-normal sm:w-auto sm:justify-self-start xl:justify-self-end"
                  >
                    <Link
                      aria-label={`${action} · ${matchNumber(match)} · ${title}`}
                      href={eventPath(
                        data.event.slug,
                        `/manage/results/${encodeURIComponent(match.id)}`,
                      )}
                    >
                      {action}
                    </Link>
                  </ShadcnButton>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="p-4 sm:p-5">
            <EmptyPanel
              icon={ClipboardCheck}
              title={data.matches.length ? 'ไม่พบผลการแข่งขันตามตัวกรอง' : 'ยังไม่มีผลการแข่งขัน'}
              description={
                data.matches.length
                  ? 'ลองเปลี่ยนคำค้น ชนิดกีฬา หรือคิวตรวจผล'
                  : 'รายการจะแสดงเมื่อเพิ่มแมตช์ในตารางการแข่งขัน'
              }
              action={
                !data.matches.length ? (
                  <Action href={eventPath(data.event.slug, '/manage/schedule')}>
                    เปิดตารางแข่งขัน
                  </Action>
                ) : undefined
              }
            />
          </div>
        )}

        <TableFooter
          page={current}
          totalPages={pages}
          totalItems={filtered.length}
          unit="แมตช์"
          onPrev={() => update(scope, { page: current - 1 })}
          onNext={() => update(scope, { page: current + 1 })}
        />
      </TableCard>
      <div className="justify-self-start">
        <Action href={eventPath(data.event.slug, '/manage/placements')}>
          <Trophy size={16} aria-hidden="true" /> จัดอันดับและเหรียญ
        </Action>
      </div>
    </div>
  );
}

function nextResultAction(match: Match, readonly: boolean) {
  if (readonly) return undefined;
  if (match.resultStatus === 'submitted' && !resultProtected(match)) return 'verify';
  if (match.resultStatus === 'verified') return 'officialize';
  return undefined;
}

type Submission =
  | { operation: 'score' | 'submit'; command: ResultScoreCommand }
  | { operation: 'verify' | 'officialize'; version: number; note?: string }
  | { operation: 'exception'; command: ResultExceptionCommand };

function ResultDetail({ match, data, adapter, refresh }: Omit<Props, 'route'> & { match: Match }) {
  const slug = data.event.slug;
  const mode = useAuthMode();
  const { profile } = useAuth();
  const [confirmation, setConfirmation] = useState<{
    operation: 'verify' | 'officialize';
    version: number;
  }>();
  const [exception, setException] = useState(false);
  const [note, setNote] = useState('');
  const [success, setSuccess] = useState('');
  const busy = useRef(false);
  const division = data.divisions.find(({ id }) => id === match.divisionId);
  const readonly = isReadonly(data.event);
  const rankedEntries = match.rankedEntries;
  const rankedScoreType =
    division?.scoreType === 'points' || division?.scoreType === 'time'
      ? division.scoreType
      : undefined;
  const participantNames = new Map(data.entries.map(({ id, name }) => [id, name]));
  const save = useMutation({
    async mutationFn(input: Submission) {
      if (!navigator.onLine) throw new AdapterError('UNAVAILABLE', 'ออฟไลน์ กรุณาเชื่อมต่อก่อนบันทึก');
      if (input.operation === 'score') await adapter.saveProvisional(slug, match.id, input.command);
      else if (input.operation === 'submit')
        await adapter.submitResult(slug, match.id, input.command);
      else if (input.operation === 'exception')
        await adapter.recordResultException(slug, match.id, input.command);
      else if ('version' in input) {
        const command = {
          version: input.version,
          note: input.note,
          client_request_id: crypto.randomUUID(),
        };
        if (input.operation === 'verify') await adapter.verifyResult(slug, match.id, command);
        else await adapter.officializeResult(slug, match.id, command);
      }
      await refresh();
      return input.operation;
    },
    onSuccess(operation) {
      setSuccess((mode === 'real' ? realResultMessage : resultMessage)[operation]);
      setConfirmation(undefined);
      setException(false);
    },
    onSettled() {
      busy.current = false;
    },
    retry: false,
  });
  const reload = useMutation({
    mutationFn: refresh,
    onSuccess() {
      save.reset();
      setConfirmation(undefined);
      setException(false);
    },
    retry: false,
  });
  const needsReload =
    save.error instanceof AdapterError &&
    !(save.error instanceof ScheduleConflict) &&
    ['CONFLICT', 'UNKNOWN_OUTCOME'].includes(save.error.code);
  function send(submission: Submission) {
    if (busy.current || needsReload || readonly) return;
    busy.current = true;
    setSuccess('');
    save.mutate(submission);
  }
  const error = save.isError && (
    <div className="grid content-start gap-3">
      <ErrorNotice error={save.error} />
      {save.error instanceof ScheduleConflict && (
        <ul>
          {save.error.collisions.map((item) => (
            <li key={item.matchId}>
              {item.matchId} · {dateLabel(item.startsAt)} {timeLabel(item.startsAt)}–
              {timeLabel(item.endsAt)}
            </li>
          ))}
        </ul>
      )}
      {needsReload && (
        <Button disabled={reload.isPending} onClick={() => reload.mutate()}>
          ตรวจสอบผลล่าสุด
        </Button>
      )}
      {reload.isError && <ErrorNotice error={reload.error} />}
    </div>
  );

  const nextAction = nextResultAction(match, readonly);
  const sport = data.sports.find(({ id }) => id === division?.sportId);
  const venue = data.venues.find(({ id }) => id === match.venueId);
  const summary = rankedEntries ? (
    rankedEntries.length ? (
      <RankedResults
        entries={rankedEntries}
        participantNames={participantNames}
        time={rankedScoreType === 'time'}
        showRank={rankedEntries.some(({ rankPosition }) => rankPosition !== null)}
      />
    ) : (
      <p className="text-sm text-muted-foreground">ยังไม่มีผู้เข้าแข่งขัน</p>
    )
  ) : (
    <ScoreReadout
      score={match.score}
      display={match.scoreDisplay}
      summary={match.scoreSummary}
      type={division?.scoreType}
      names={[teamName(data, match.homeId), teamName(data, match.awayId)]}
    />
  );

  return (
    <div className="grid min-w-0 gap-4 sm:gap-5">
      <div className="justify-self-start">
        <Action href={eventPath(slug, '/manage/results')}>
          <ChevronLeft size={16} aria-hidden="true" /> กลับรายการผลการแข่งขัน
        </Action>
      </div>
      {success && <Notice kind="success">{success}</Notice>}
      {save.isPending && <Notice>กำลังบันทึกผลการแข่งขัน</Notice>}
      <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <Card className="grid min-w-0 gap-4 p-4 [overflow-wrap:anywhere] sm:p-6">
          <div className="grid gap-1">
            <h2 className="text-lg font-semibold">
              {[sport?.name, division?.name].filter(Boolean).join(' · ') || matchNumber(match)}
            </h2>
            <p className="text-sm text-muted-foreground">
              {[matchNumber(match), match.round, rankedEntries && matchName(data, match)]
                .filter(Boolean)
                .filter((value, index, values) => values.indexOf(value) === index)
                .join(' · ')}
            </p>
            <p className="text-sm text-muted-foreground">
              {dateLabel(match.startsAt)} · {timeLabel(match.startsAt)} ·{' '}
              {venue?.name ?? 'รอยืนยันสนาม'}
            </p>
          </div>
          {summary}
        </Card>
        <Card asChild className="p-4 sm:p-6">
          <section className="grid min-w-0 gap-3 [overflow-wrap:anywhere]">
            <h2 className="text-base font-semibold">สถานะผลการแข่งขัน</h2>
            <dl className="grid min-w-0 grid-cols-2 gap-2 text-sm">
              <div className="grid content-start gap-1">
                <dt className="text-muted-foreground">สถานะแมตช์</dt>
                <dd className="m-0">
                  <StatusDotBadge status={matchTone[match.matchStatus]}>
                    {matchStatusLabels[match.matchStatus]}
                  </StatusDotBadge>
                </dd>
              </div>
              <div className="grid content-start gap-1">
                <dt className="text-muted-foreground">สถานะผล</dt>
                <dd className="m-0">
                  <StatusDotBadge status={resultTone[match.resultStatus]}>
                    {resultStatusLabels[match.resultStatus]}
                  </StatusDotBadge>
                </dd>
              </div>
            </dl>
            {(match.reportedBy || match.verifiedBy) && (
              <div className="grid gap-1 text-sm text-muted-foreground">
                {match.reportedBy && <p>ผู้ส่งผล: {match.reportedBy}</p>}
                {match.verifiedBy && <p>ผู้ตรวจรับรอง: {match.verifiedBy}</p>}
              </div>
            )}
            {nextAction && (
              <div className="grid gap-2 border-t pt-3">
                <p className="text-sm text-muted-foreground">
                  {nextAction === 'verify'
                    ? 'ตรวจคะแนนและผู้เข้าแข่งขันก่อนรับรองผล'
                    : 'ผลผ่านการรับรองแล้ว พร้อมประกาศให้ผู้ชมเห็น'}
                </p>
                <Button
                  primary
                  disabled={save.isPending || needsReload}
                  onClick={() => {
                    save.reset();
                    setNote('');
                    setConfirmation({ operation: nextAction, version: match.version });
                  }}
                >
                  {nextAction === 'verify' ? 'ตรวจรับรองผล' : 'ประกาศผลอย่างเป็นทางการ'}
                </Button>
              </div>
            )}
            {match.selfVerified && (
              <Notice>
                {mode === 'real'
                  ? 'ผู้ดูแลงานส่งผลและตรวจรับรองด้วยบัญชีเดียวกัน'
                  : 'ผู้ดูแลงานส่งผลและตรวจรับรองด้วยบัญชีเดียวกัน (จำลอง)'}
              </Notice>
            )}
            {match.resultStatus === 'official' && <Notice kind="success">ผลอย่างเป็นทางการ</Notice>}
            {resultProtected(match) && !nextAction && (
              <Notice kind="warning">ผลนี้เปิดให้อ่านอย่างเดียวสำหรับการแก้ไขปกติ</Notice>
            )}
            {division &&
              !rankedEntries &&
              resultParticipants(match).length !== 2 &&
              !resultProtected(match) && <Notice>บันทึกคะแนนได้เมื่อมีคู่แข่งขันที่รองรับครบสองช่อง</Notice>}
            {!confirmation && !exception && error}
            <div className="flex min-w-0 flex-wrap gap-2">
              <Action href={eventPath(slug, `/matches/${encodeURIComponent(match.id)}`)}>
                ดูผลสาธารณะ
              </Action>
              {match.bracketConfigured && ['verified', 'official'].includes(match.resultStatus) && (
                <Action
                  href={eventPath(slug, `/manage/bracket/${encodeURIComponent(match.divisionId)}`)}
                >
                  ดูสายการแข่งขัน
                </Action>
              )}
              {!readonly && !resultProtected(match) && match.matchStatus !== 'cancelled' && (
                <Button
                  disabled={save.isPending || needsReload}
                  onClick={() => {
                    save.reset();
                    setException(true);
                  }}
                >
                  บันทึกข้อยกเว้น
                </Button>
              )}
            </div>
          </section>
        </Card>
      </div>
      {!readonly &&
        rankedEntries &&
        rankedScoreType &&
        rankedEntries.length >= 2 &&
        isScoreEditable(match) && (
          <RankedScoreForm
            key={match.version}
            match={match}
            entries={rankedEntries}
            participantNames={participantNames}
            type={rankedScoreType}
            disabled={save.isPending || needsReload}
            submit={send}
          />
        )}
      {!readonly && division && canEnterScore(match) && (
        <ResultScoreForm
          key={match.version}
          match={match}
          data={data}
          type={division.scoreType}
          maxSets={division.scoringConfig?.best_of}
          disabled={save.isPending || needsReload}
          submit={send}
        />
      )}
      {!readonly &&
        !match.isBye &&
        match.resultStatus !== 'disputed' &&
        (match.locked || ['verified', 'official'].includes(match.resultStatus)) && (
          <UnlockResult
            match={match}
            adapter={adapter}
            slug={slug}
            refresh={refresh}
            disabled={save.isPending || needsReload}
            onSuccess={() =>
              setSuccess(
                mode === 'real'
                  ? 'ปลดล็อกผลและปรับข้อมูลที่เกี่ยวข้องแล้ว'
                  : 'ปลดล็อกผลและปรับข้อมูลที่เกี่ยวข้องแล้ว (จำลอง)',
              )
            }
          />
        )}
      {mode === 'real' && match.obsOverlayToken && (
        <ObsControls
          slug={slug}
          match={match}
          adapter={adapter}
          refresh={refresh}
          readonly={readonly}
        />
      )}
      {confirmation && (
        <Modal
          title={
            confirmation.operation === 'verify'
              ? 'ยืนยันการตรวจรับรองผล'
              : 'ยืนยันการประกาศผลอย่างเป็นทางการ'
          }
          closeDisabled={save.isPending}
          onClose={() => setConfirmation(undefined)}
          className="max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] !animate-none [overflow-wrap:anywhere] [&>*]:min-w-0"
        >
          <p className="font-semibold">
            {[sport?.name, division?.name, matchNumber(match)].filter(Boolean).join(' · ')}
          </p>
          {summary}
          <Notice>
            {confirmation.operation === 'verify'
              ? 'ตรวจคะแนนและคู่แข่งขันให้ครบก่อนรับรอง ขั้นตอนนี้ยังไม่ใช่การประกาศผลอย่างเป็นทางการ'
              : 'ผลนี้จะถูกประกาศอย่างเป็นทางการ ระบบจะตรวจสถานะล่าสุดและข้อพิพาทที่ยังเปิดอยู่ก่อนบันทึก'}
          </Notice>
          {confirmation.operation === 'verify' &&
            match.reportedById &&
            match.reportedById === (profile?.username ?? profile?.email) && (
              <Notice kind="warning">คุณเป็นผู้ส่งผลและจะตรวจรับรองด้วยบัญชีเดียวกัน</Notice>
            )}
          {error}
          <Field label="หมายเหตุ">
            <Textarea
              value={note}
              maxLength={1000}
              disabled={save.isPending}
              onChange={(event) => setNote(event.target.value)}
            />
          </Field>
          <Button
            primary
            disabled={save.isPending || needsReload}
            onClick={() => send({ ...confirmation, note: note.trim() || undefined })}
          >
            {mode === 'real' ? 'ยืนยัน' : 'ยืนยัน (จำลอง)'}
          </Button>
        </Modal>
      )}
      {exception && (
        <Modal
          title="บันทึกข้อยกเว้นการแข่งขัน"
          closeDisabled={save.isPending}
          onClose={() => setException(false)}
        >
          <ExceptionFields
            match={match}
            data={data}
            disabled={save.isPending || needsReload}
            submit={send}
          />
          {error}
        </Modal>
      )}
    </div>
  );
}

function ObsControls({
  slug,
  match,
  adapter,
  refresh,
  readonly,
}: {
  slug: string;
  match: Match;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
  readonly: boolean;
}) {
  const [confirm, setConfirm] = useState(false);
  const copy = useMutation({
    mutationFn: async () => {
      await navigator.clipboard.writeText(
        `${window.location.origin}/obs/overlay/${match.obsOverlayToken}`,
      );
    },
    retry: false,
  });
  const rotate = useMutation({
    mutationFn: async () => {
      if (readonly || !adapter.rotateMatchObsToken) return;
      await adapter.rotateMatchObsToken(slug, match.id);
      await refresh();
    },
    retry: false,
    onSuccess: () => {
      setConfirm(false);
      copy.reset();
    },
  });
  return (
    <Card className="grid min-w-0 gap-4 p-4 sm:p-6" aria-label="OBS Overlay">
      <h2 className="text-base font-semibold">ลิงก์ถ่ายทอดสด OBS Overlay</h2>
      <p className="text-sm text-muted-foreground">
        ใช้ลิงก์นี้เป็น Browser Source ใน OBS Studio เพื่อแสดงคะแนน
      </p>
      <Field label="ลิงก์สำหรับ OBS">
        <Input
          readOnly
          value={
            typeof window !== 'undefined'
              ? `${window.location.origin}/obs/overlay/${match.obsOverlayToken}`
              : ''
          }
          onFocus={(e) => e.currentTarget.select()}
        />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button disabled={copy.isPending || rotate.isPending} onClick={() => copy.mutate()}>
          คัดลอกลิงก์ OBS
        </Button>
        {!readonly && adapter.rotateMatchObsToken && (
          <Button
            disabled={rotate.isPending}
            onClick={() => {
              rotate.reset();
              setConfirm(true);
            }}
          >
            เปลี่ยนลิงก์ OBS
          </Button>
        )}
      </div>
      {copy.isSuccess && <Notice kind="success">คัดลอกลิงก์ OBS Overlay แล้ว</Notice>}
      {copy.isError && <Notice kind="warning">คัดลอกไม่สำเร็จ กรุณาคัดลอกจากช่องลิงก์ด้วยตนเอง</Notice>}
      {rotate.isSuccess && <Notice kind="success">เปลี่ยนลิงก์ OBS แล้ว ลิงก์เดิมใช้ไม่ได้</Notice>}
      {confirm && (
        <Modal
          title="ยืนยันเปลี่ยนลิงก์ OBS"
          closeDisabled={rotate.isPending}
          onClose={() => setConfirm(false)}
        >
          <div className="grid gap-4">
            <Notice kind="warning">ลิงก์เดิมจะใช้ไม่ได้ ต้องนำลิงก์ใหม่ไปตั้งค่าใน OBS หลังเปลี่ยน</Notice>
            {rotate.isError && <ErrorNotice error={rotate.error} />}
            <div className="flex flex-wrap gap-2">
              <Button
                primary
                disabled={rotate.isPending}
                onClick={() => {
                  if (!rotate.isPending) rotate.mutate();
                }}
              >
                {rotate.isPending ? 'กำลังเปลี่ยนลิงก์…' : 'ยืนยันเปลี่ยนลิงก์'}
              </Button>
              <Button disabled={rotate.isPending} onClick={() => setConfirm(false)}>
                ยกเลิก
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </Card>
  );
}

function RankedScoreForm({
  match,
  entries,
  participantNames,
  type,
  disabled,
  submit,
}: {
  match: Match;
  entries: NonNullable<Match['rankedEntries']>;
  participantNames: ReadonlyMap<string, string>;
  type: 'points' | 'time';
  disabled: boolean;
  submit: (input: Submission) => void;
}) {
  const scoreLabel = type === 'time' ? 'เวลา (วินาที)' : 'คะแนน';
  return (
    <Card asChild className="p-4 sm:p-6">
      <form
        className="grid content-start gap-3 [overflow-wrap:anywhere]"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          const trigger = (event.nativeEvent as SubmitEvent).submitter;
          submit({
            operation: trigger?.getAttribute('value') === 'submit' ? 'submit' : 'score',
            command: {
              version: match.version,
              client_request_id: crypto.randomUUID(),
              entries: entries.map(({ entryId }) => ({
                entryId,
                scoreNumeric: Number(form.get(entryId)),
                scoreDetail: { schema_version: 1, score_type: type },
              })),
            },
          });
        }}
      >
        <h2>บันทึกคะแนนรอบจัดอันดับ</h2>
        <fieldset className="m-0 grid min-w-0 gap-3 border-0 p-0" disabled={disabled}>
          <div className="grid gap-3 sm:grid-cols-2">
            {entries.map(({ entryId, slot, teamName, scoreNumeric }) => (
              <Field
                key={entryId}
                label={`${scoreLabel} · ${participantNames.get(entryId) ?? teamName ?? 'ผู้เข้าแข่งขัน'} · ลำดับที่ ${slot}`}
              >
                <Input
                  name={entryId}
                  type="number"
                  inputMode="decimal"
                  className="min-h-16 text-base"
                  min={type === 'time' ? 0.001 : 0}
                  max={999999999.999}
                  step={0.001}
                  required
                  defaultValue={scoreNumeric ?? undefined}
                />
              </Field>
            ))}
          </div>
          <div className="grid gap-2 sm:flex sm:flex-wrap">
            <Button type="submit" value="score">
              บันทึกคะแนนชั่วคราว
            </Button>
            <Button primary type="submit" value="submit">
              ส่งผลจบการแข่งขัน
            </Button>
          </div>
        </fieldset>
      </form>
    </Card>
  );
}

function ResultScoreForm({
  match,
  data,
  type,
  maxSets,
  disabled,
  submit,
}: {
  match: Match;
  data: EventData;
  type: Parameters<typeof initialScore>[0];
  maxSets?: number;
  disabled: boolean;
  submit: (input: Submission) => void;
}) {
  const mode = useAuthMode();
  const [draft, setDraft] = useState(() => initialScore(type, match.score));
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trigger = (event.nativeEvent as SubmitEvent).submitter;
    submit({
      operation: trigger?.getAttribute('value') === 'submit' ? 'submit' : 'score',
      command: {
        version: match.version,
        client_request_id: crypto.randomUUID(),
        entries: scoreEntries(match, draft),
      },
    });
  }
  return (
    <Card asChild className="p-4 sm:p-6">
      <form className="grid content-start gap-3 [overflow-wrap:anywhere]" onSubmit={onSubmit}>
        <h2>กรอกผลการแข่งขัน</h2>
        <fieldset className="m-0 grid min-w-0 content-start gap-3 border-0 p-0" disabled={disabled}>
          <ScoreInputs
            draft={draft}
            setDraft={setDraft}
            names={[teamName(data, match.homeId), teamName(data, match.awayId)]}
            maxSets={maxSets}
            fieldControls
          />
          <div className="grid gap-2 sm:flex sm:flex-wrap">
            <Button type="submit" value="score">
              บันทึกคะแนนชั่วคราว
            </Button>
            <Button primary type="submit" value="submit">
              {mode === 'real' ? 'ส่งผลจบแมตช์' : 'ส่งผลจบแมตช์ (จำลอง)'}
            </Button>
          </div>
        </fieldset>
      </form>
    </Card>
  );
}

function ExceptionFields({
  match,
  data,
  disabled,
  submit,
}: {
  match: Match;
  data: EventData;
  disabled: boolean;
  submit: (input: Submission) => void;
}) {
  const mode = useAuthMode();
  const participants = resultParticipants(match);
  const [kind, setKind] = useState<ResultExceptionCommand['exceptionType']>(
    participants.length === 2 ? 'walkover' : 'cancelled',
  );
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (key: string) => String(form.get(key) ?? '').trim();
    const when = get('when');
    const start = when ? new Date(`${when}+07:00`) : null;
    submit({
      operation: 'exception',
      command: {
        version: match.version,
        exceptionType: kind,
        reason: get('reason'),
        winnerEntryId: get('winner') || undefined,
        ...(kind === 'postponed'
          ? {
              newStartAt:
                start && Number.isFinite(start.valueOf()) ? start.toISOString() : when || null,
              newVenueId: get('venue') || null,
            }
          : {}),
      },
    });
  }
  return (
    <form className="grid content-start gap-3" onSubmit={onSubmit}>
      <fieldset className="m-0 grid min-w-0 content-start gap-3 border-0 p-0" disabled={disabled}>
        <Field label="ประเภทข้อยกเว้น">
          <select
            value={kind}
            onChange={(event) =>
              setKind(event.target.value as ResultExceptionCommand['exceptionType'])
            }
          >
            <option value="walkover" disabled={participants.length !== 2}>
              ชนะผ่าน
            </option>
            <option value="dq" disabled={participants.length !== 2}>
              ตัดสิทธิ์
            </option>
            <option value="cancelled">ยกเลิกแมตช์</option>
            <option value="postponed">เลื่อนหรือย้ายสนาม</option>
          </select>
        </Field>
        {(kind === 'walkover' || kind === 'dq') && (
          <Field label="ผู้ชนะ">
            <select name="winner" required defaultValue="">
              <option value="">เลือก</option>
              {participants.map(({ teamId, entryId }) => (
                <option key={entryId} value={entryId}>
                  {teamName(data, teamId)}
                </option>
              ))}
            </select>
          </Field>
        )}
        {kind === 'postponed' && (
          <>
            <Field label="วันและเวลาใหม่ (เวลาไทย)">
              <Input
                type="datetime-local"
                name="when"
                defaultValue={match.matchStatus === 'postponed' ? bangkokInput(match.startsAt) : ''}
              />
            </Field>
            <Field label="สนามแข่งขัน">
              <select name="venue" defaultValue={match.venueId}>
                <option value="">ไม่ระบุ</option>
                {data.venues.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </Field>
          </>
        )}
        <Field label="เหตุผล">
          <Textarea name="reason" required minLength={3} maxLength={1000} />
        </Field>
        <Button primary type="submit">
          {mode === 'real' ? 'ยืนยันข้อยกเว้น' : 'ยืนยันข้อยกเว้น (จำลอง)'}
        </Button>
      </fieldset>
    </form>
  );
}

function UnlockResult({
  match,
  adapter,
  slug,
  refresh,
  disabled,
  onSuccess,
}: {
  match: Match;
  adapter: VersportAdapter;
  slug: string;
  refresh: () => Promise<void>;
  disabled: boolean;
  onSuccess: () => void;
}) {
  const mode = useAuthMode();
  const [impact, setImpact] = useState<ImpactPreview>();
  const [reason, setReason] = useState('');
  const [step, setStep] = useState<1 | 2>(1);
  const committed = useRef(false);
  const preview = useMutation({
    mutationFn: () => adapter.previewUnlock(slug, match.id),
    onSuccess(next) {
      setImpact(next);
      setReason('');
      setStep(1);
      committed.current = false;
    },
    retry: false,
  });
  const apply = useMutation({
    async mutationFn(snapshot: ImpactPreview) {
      await adapter.unlock(slug, match.id, {
        version: snapshot.version,
        expectedImpactHash: snapshot.impactHash,
        confirmCascade: true,
        reason: reason.trim(),
      });
      await refresh();
    },
    onSuccess() {
      setImpact(undefined);
      onSuccess();
    },
    retry: false,
  });
  function requestPreview() {
    apply.reset();
    preview.mutate();
  }
  const stale = impact && (impact.version !== match.version || apply.isError);
  return (
    <div className="grid content-start gap-3">
      <Button disabled={disabled || preview.isPending} onClick={requestPreview}>
        ดูผลกระทบก่อนปลดล็อก
      </Button>
      {preview.isError && !impact && <ErrorNotice error={preview.error} />}
      {impact && (
        <Modal
          key={step}
          title={step === 1 ? 'ผลกระทบก่อนปลดล็อก' : 'ยืนยันการแก้ผลย้อนหลัง ขั้นที่ 2'}
          closeDisabled={apply.isPending}
          onClose={() => setImpact(undefined)}
        >
          <Notice kind="warning">
            การปลดล็อก {impact.matchId} จะล้างผลและคู่แข่งขันของแมตช์ปลายทางที่แสดง
          </Notice>
          <p>
            Version {impact.version} · {impact.impactHash}
          </p>
          <h3>แมตช์ปลายทาง</h3>
          {impact.downstreamMatches.length ? (
            <ul>
              {impact.downstreamMatches.map((item) => (
                <li key={item.id}>
                  {item.id} · {item.round} · {resultStatusLabels[item.resultStatus]}
                </li>
              ))}
            </ul>
          ) : (
            <p>ไม่มีแมตช์ปลายทาง</p>
          )}
          <h3>อันดับที่ได้รับผลกระทบ</h3>
          {impact.affectedPlacements.length ? (
            <ul>
              {impact.affectedPlacements.map((item) => (
                <li key={item.id}>
                  อันดับ {item.rank} · {item.name}
                </li>
              ))}
            </ul>
          ) : (
            <p>ไม่มีอันดับที่ได้รับผลกระทบ</p>
          )}
          <Field label="เหตุผลในการปลดล็อก">
            <Textarea
              readOnly={step === 2}
              required
              minLength={5}
              maxLength={1000}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </Field>
          {preview.isError && <ErrorNotice error={preview.error} />}
          {apply.isError && <ErrorNotice error={apply.error} />}
          {stale ? (
            <Button disabled={preview.isPending} onClick={requestPreview}>
              ขอดูผลกระทบใหม่
            </Button>
          ) : step === 1 ? (
            <Button primary disabled={reason.trim().length < 5} onClick={() => setStep(2)}>
              ยืนยันขั้นที่ 1
            </Button>
          ) : (
            <Button
              primary
              disabled={apply.isPending}
              onClick={() => {
                if (!committed.current) {
                  committed.current = true;
                  apply.mutate(impact);
                }
              }}
            >
              {mode === 'real' ? 'ยืนยันการปลดล็อก' : 'ยืนยันการปลดล็อก (จำลอง)'}
            </Button>
          )}
        </Modal>
      )}
    </div>
  );
}
