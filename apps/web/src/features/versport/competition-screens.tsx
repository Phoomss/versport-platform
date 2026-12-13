'use client';

import { useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  AdapterError,
  type EventData,
  type Match,
  type ScoreType,
  type VersportAdapter,
} from './contracts';
import { eventPath, type ScreenRoute } from './routes';
import { initialScore } from './event-admin/result-model';
import { ScoreInputs } from './event-admin/score-inputs';
import {
  Action,
  Empty,
  ErrorNotice,
  MatchCard,
  matchStatusLabels,
  Notice,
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
  const [draft, setDraft] = useState(() => initialScore(scoreType, match.score, 0));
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
    setDraft(initialScore(scoreType, match.score, 0));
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
        <ScoreInputs
          draft={draft}
          setDraft={setDraft}
          names={names}
          blankSets={false}
          maxSets={Infinity}
        />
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
