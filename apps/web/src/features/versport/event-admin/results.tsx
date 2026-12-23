'use client';

import { Input } from '../primitives';
import { ShadcnTextarea as Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

import { useMutation } from '@tanstack/react-query';
import { ClipboardCheck } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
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
import {
  EmptyPanel,
  SearchField,
  StatusDotBadge,
  TableCard,
  TableFooter,
  TableToolbar,
  StatStrip,
} from '../control-ui';
import { Button, Select } from '../primitives';
import { eventPath, type ScreenRoute } from '../routes';
import { bangkokInput } from '../setup-screens';
import {
  Action,
  dateLabel,
  ErrorNotice,
  Field,
  MatchCard,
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

function ResultQueue({ data }: { data: EventData }) {
  const [search, setSearch] = useState('');
  const [sport, setSport] = useState('');
  const [status, setStatus] = useState('');
  const [result, setResult] = useState('');
  const [page, setPage] = useState(1);
  const filtered = data.matches
    .filter((match) => {
      const division = data.divisions.find(({ id }) => id === match.divisionId);
      return (
        (!sport || division?.sportId === sport) &&
        (!status || match.matchStatus === status) &&
        (!result || match.resultStatus === result) &&
        `${match.id} ${matchName(data, match)} ${division?.name ?? ''}`
          .toLocaleLowerCase('th')
          .includes(search.trim().toLocaleLowerCase('th'))
      );
    })
    .sort(
      (a, b) => Number(b.resultStatus === 'submitted') - Number(a.resultStatus === 'submitted'),
    );
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  return (
    <div className="vs-stack vs-results-admin">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted-foreground">
          เลือกแมตช์เพื่อตรวจคะแนน → รับรองผล → ประกาศผลอย่างเป็นทางการ
          สถานะแมตช์และสถานะผลแสดงแยกกันเพื่อช่วยตรวจงาน
        </p>
        <Action href={eventPath(data.event.slug, '/manage/placements')}>จัดอันดับและเหรียญ</Action>
      </div>
      <StatStrip
        label="ภาพรวมผลการแข่งขัน"
        items={[
          {
            key: 'submitted',
            label: 'รอตรวจรับรอง',
            value: data.matches.filter((m) => m.resultStatus === 'submitted').length,
            icon: ClipboardCheck,
            tone: 'warning',
            caption: 'เรียงไว้ก่อนรายการอื่น',
          },
          {
            key: 'verified',
            label: 'รับรองแล้ว',
            value: data.matches.filter((m) => m.resultStatus === 'verified').length,
            icon: ClipboardCheck,
            caption: 'รอประกาศอย่างเป็นทางการ',
          },
          {
            key: 'official',
            label: 'ผลอย่างเป็นทางการ',
            value: data.matches.filter((m) => m.resultStatus === 'official').length,
            icon: ClipboardCheck,
            tone: 'live',
            caption: 'ประกาศผลแล้ว',
          },
        ]}
      />
      <div role="group" aria-label="เลือกคิวตรวจผล" className="flex flex-wrap gap-2">
        {[
          ['', 'ทุกผล'],
          ['submitted', 'รอตรวจรับรอง'],
          ['verified', 'รอประกาศผล'],
          ['official', 'ประกาศแล้ว'],
        ].map(([value, label]) => (
          <Button
            key={value}
            aria-pressed={result === value}
            onClick={() => {
              setResult(value!);
              setPage(1);
            }}
          >
            {label}
          </Button>
        ))}
      </div>
      <TableCard>
        <TableToolbar countText={`${filtered.length} แมตช์`}>
          <SearchField
            label="ค้นหาผลการแข่งขัน"
            placeholder="ค้นหารหัสแมตช์, ชื่อทีม หรือรุ่นการแข่งขัน..."
            value={search}
            onChange={(value) => {
              setSearch(value);
              setPage(1);
            }}
          />
          <Select
            aria-label="ชนิดกีฬา"
            value={sport}
            onChange={(event) => {
              setSport(event.target.value);
              setPage(1);
            }}
            className="w-auto min-w-[140px]"
          >
            <option value="">ชนิดกีฬา: ทั้งหมด</option>
            {data.sports.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>
          <Select
            aria-label="สถานะแมตช์"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="w-auto min-w-[140px]"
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
            onChange={(event) => {
              setResult(event.target.value);
              setPage(1);
            }}
            className="w-auto min-w-[145px]"
          >
            <option value="">สถานะผล: ทั้งหมด</option>
            {Object.entries(resultStatusLabels).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </Select>
          {(search || sport || status || result) && (
            <Button
              onClick={() => {
                setSearch('');
                setSport('');
                setStatus('');
                setResult('');
                setPage(1);
              }}
            >
              ล้างตัวกรอง
            </Button>
          )}
        </TableToolbar>

        {filtered.length ? (
          <ul className="divide-y divide-border" aria-label="รายการผลการแข่งขัน">
            {filtered.slice((current - 1) * pageSize, current * pageSize).map((match) => (
              <li
                key={match.id}
                className="vs-management-record flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-muted/25 sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="min-w-0 flex-1">
                  <strong className="block text-sm font-semibold text-foreground">
                    {match.id} · {matchName(data, match)}
                  </strong>
                  <small className="mt-0.5 block text-xs text-muted-foreground">
                    {match.round} · {match.scoreDisplay ?? 'ยังไม่มีคะแนน'}
                  </small>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusDotBadge status={matchTone[match.matchStatus]}>
                    {matchStatusLabels[match.matchStatus]}
                  </StatusDotBadge>
                  <StatusDotBadge status={resultTone[match.resultStatus]}>
                    {resultStatusLabels[match.resultStatus]}
                  </StatusDotBadge>
                  <Action
                    href={eventPath(
                      data.event.slug,
                      `/manage/results/${encodeURIComponent(match.id)}`,
                    )}
                  >
                    เปิดรายละเอียด {match.id}
                  </Action>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-5">
            <EmptyPanel
              icon={ClipboardCheck}
              title={data.matches.length ? 'ไม่พบผลการแข่งขันตามตัวกรอง' : 'ยังไม่มีผลการแข่งขัน'}
              description={
                data.matches.length
                  ? 'ลองปรับตัวกรองชนิดกีฬา สถานะแมตช์ หรือสถานะผล'
                  : 'เมื่อมีการสร้างตารางและบันทึกผลคะแนน รายการจะปรากฏในคิวนี้'
              }
            />
          </div>
        )}

        <TableFooter
          page={current}
          totalPages={pages}
          totalItems={filtered.length}
          unit="แมตช์"
          onPrev={() => setPage(current - 1)}
          onNext={() => setPage(current + 1)}
        />
      </TableCard>
    </div>
  );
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
    <div className="vs-stack">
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

  return (
    <div className="vs-stack vs-results-admin">
      {success && <Notice kind="success">{success}</Notice>}
      {save.isPending && <Notice>กำลังบันทึกผลการแข่งขัน</Notice>}
      {rankedEntries ? (
        <Card className="grid gap-3 p-4 sm:p-6">
          <h2 className="text-base font-semibold">คะแนนและอันดับการแข่งขัน</h2>
          <RankedResults
            entries={rankedEntries}
            participantNames={participantNames}
            time={rankedScoreType === 'time'}
          />
        </Card>
      ) : (
        <MatchCard match={match} data={data} scoreOnly />
      )}
      <Card asChild className="p-4 sm:p-6">
        <section className="vs-card vs-stack">
          <h2>สถานะผลการแข่งขัน</h2>
          <p>{matchName(data, match)}</p>
          <p>
            แมตช์: {matchStatusLabels[match.matchStatus]} · ผล:{' '}
            {resultStatusLabels[match.resultStatus]}
          </p>
          {match.reportedBy && <p>ผู้ส่งผล: {match.reportedBy}</p>}
          {match.verifiedBy && <p>ผู้ตรวจรับรอง: {match.verifiedBy}</p>}
          {match.selfVerified && (
            <Notice>
              {mode === 'real'
                ? 'ผู้ดูแลงานส่งผลและตรวจรับรองด้วยบัญชีเดียวกัน'
                : 'ผู้ดูแลงานส่งผลและตรวจรับรองด้วยบัญชีเดียวกัน (จำลอง)'}
            </Notice>
          )}
          {match.resultStatus === 'official' && <Notice kind="success">ผลอย่างเป็นทางการ</Notice>}
          {resultProtected(match) && (
            <Notice kind="warning">ผลนี้เปิดให้อ่านอย่างเดียวสำหรับการแก้ไขปกติ</Notice>
          )}
          {division &&
            !rankedEntries &&
            resultParticipants(match).length !== 2 &&
            !resultProtected(match) && <Notice>บันทึกคะแนนได้เมื่อมีคู่แข่งขันที่รองรับครบสองช่อง</Notice>}
          {!confirmation && !exception && error}
          <div className="vs-actions vs-result-actions [&>a]:flex-[1_1_100%] [&>button]:flex-[1_1_100%] min-[761px]:[&>a]:flex-[0_1_15rem] min-[761px]:[&>button]:flex-[0_1_15rem]">
            {!readonly && match.resultStatus === 'submitted' && !resultProtected(match) && (
              <Button
                primary
                disabled={save.isPending || needsReload}
                onClick={() => {
                  save.reset();
                  setNote('');
                  setConfirmation({ operation: 'verify', version: match.version });
                }}
              >
                ตรวจรับรองผล
              </Button>
            )}
            {!readonly && match.resultStatus === 'verified' && (
              <Button
                primary
                disabled={save.isPending || needsReload}
                onClick={() => {
                  save.reset();
                  setNote('');
                  setConfirmation({ operation: 'officialize', version: match.version });
                }}
              >
                ประกาศผลอย่างเป็นทางการ
              </Button>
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
            <Action href={eventPath(slug, '/manage/results')}>กลับรายการผลการแข่งขัน</Action>
          </div>
        </section>
      </Card>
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
        >
          <p>
            {match.id} · {match.scoreDisplay ?? '–'}
          </p>
          <p className="font-semibold">{matchName(data, match)}</p>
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
        className="vs-card vs-stack"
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
        <fieldset className="m-0 grid gap-3 border-0 p-0" disabled={disabled}>
          <div className="grid gap-3 sm:grid-cols-2">
            {entries.map(({ entryId, slot, teamName, scoreNumeric }) => (
              <Field
                key={entryId}
                label={`${scoreLabel} · ${participantNames.get(entryId) ?? teamName ?? 'ผู้เข้าแข่งขัน'} · ลำดับที่ ${slot}`}
              >
                <Input
                  name={entryId}
                  type="number"
                  min={type === 'time' ? 0.001 : 0}
                  max={999999999.999}
                  step={0.001}
                  required
                  defaultValue={scoreNumeric ?? undefined}
                />
              </Field>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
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
      <form className="vs-card vs-stack" onSubmit={onSubmit}>
        <h2>กรอกผลการแข่งขัน</h2>
        <fieldset className="vs-ea-fieldset m-0 min-w-0 border-0 p-0 vs-stack" disabled={disabled}>
          <ScoreInputs
            draft={draft}
            setDraft={setDraft}
            names={[teamName(data, match.homeId), teamName(data, match.awayId)]}
            maxSets={maxSets}
          />
          <div className="vs-actions vs-result-actions [&>a]:flex-[1_1_100%] [&>button]:flex-[1_1_100%] min-[761px]:[&>a]:flex-[0_1_15rem] min-[761px]:[&>button]:flex-[0_1_15rem]">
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
    <form className="vs-stack" onSubmit={onSubmit}>
      <fieldset className="vs-ea-fieldset m-0 min-w-0 border-0 p-0 vs-stack" disabled={disabled}>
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
    <div className="vs-stack">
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
