'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogoutActions } from './auth/account';
import type { TeamWorkspaceData } from './contracts';
import { Button, FormField, Select } from './primitives';
import { MedalTable } from './public-competition/medals';
import { TeamLogo } from './public-supporting/teams';
import { eventPath } from './routes';
import { ThemeScope } from './theme-scope';
import {
  Action,
  Brand,
  Empty,
  Hero,
  MatchCard,
  Notice,
  dateLabel,
  resultStatusLabels,
  timeLabel,
} from './ui';

type View = 'home' | 'matches' | 'match' | 'preview';
const titles: Record<View, string> = {
  home: 'พื้นที่ผู้จัดการทีม',
  matches: 'การแข่งขันของทีม',
  match: 'รายละเอียดแมตช์ของทีม',
  preview: 'ตัวอย่างธีมงาน',
};
const lifecycle = {
  pending: 'งานนี้รออนุมัติ',
  suspended: 'งานนี้ถูกระงับ',
  archived: 'งานนี้เก็บถาวร',
};
const medals = { gold: 'ทอง', silver: 'เงิน', bronze: 'ทองแดง', none: '' };

export function TeamWorkspace({ data }: { data: TeamWorkspaceData }) {
  const router = useRouter();
  const heading = useRef<HTMLHeadingElement>(null);
  const [view, setView] = useState<View>('home');
  const [matchId, setMatchId] = useState('');
  const { event, matches, divisions, sports, placements } = data;
  const team = data.teams[0];
  const match = matches.find(({ id }) => id === matchId);
  const restricted =
    event.status in lifecycle ? lifecycle[event.status as keyof typeof lifecycle] : undefined;
  const isPublic = event.visibility === 'public' && ['active', 'archived'].includes(event.status);
  const publicPath = eventPath(event.slug);
  const entryIds = new Set(data.entries.map(({ divisionId }) => divisionId));
  const upcoming = matches
    .filter(({ matchStatus }) => ['scheduled', 'live', 'postponed'].includes(matchStatus))
    .sort((a, b) => (a.startsAt ?? '\uffff').localeCompare(b.startsAt ?? '\uffff'));
  const results = matches
    .filter(({ matchStatus }) => matchStatus === 'finished' || matchStatus === 'cancelled')
    .sort((a, b) => (b.startsAt ?? '').localeCompare(a.startsAt ?? ''));
  const sample = upcoming[0] ?? results[0];
  const label = (divisionId: string) => {
    const division = divisions.find(({ id }) => id === divisionId);
    const sport = sports.find(({ id }) => id === division?.sportId);
    return [sport?.name, division?.name].filter(Boolean).join(' · ');
  };
  useEffect(() => {
    heading.current?.focus();
  }, [view]);

  return (
    <ThemeScope className="vs-surface" theme={{ ...event.theme, mode: 'light' }}>
      <main
        id="main-content"
        className="vs-public vs-role !max-w-[540px] vs-stack vs-score-workspace !px-[clamp(1rem,7vw,1.6875rem)] gap-3 [&>h1]:!my-0 [&>h1]:text-[1.625rem] vs-team-workspace"
      >
        <header className="vs-public-header mb-2 flex flex-wrap items-center justify-between gap-2.5">
          <Brand />
        </header>
        <p className="vs-muted">{event.title} · ผู้จัดการทีม</p>
        <h1 ref={heading} tabIndex={-1}>
          {titles[view]}
        </h1>
        {restricted && <Notice kind="warning">{restricted} · เปิดให้อ่านอย่างเดียว</Notice>}
        {view === 'home' && (
          <>
            {data.teamOptions.length > 1 && (
              <FormField label="ทีมที่ได้รับมอบหมาย">
                <Select
                  value={team?.id ?? ''}
                  onChange={(event) => {
                    router.replace(
                      `${publicPath}/team-manager?${new URLSearchParams({ team: event.target.value })}`,
                    );
                  }}
                >
                  {data.teamOptions.map(({ id, name }) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </Select>
              </FormField>
            )}
            {team ? (
              <section className="vs-card vs-stack">
                <h2>
                  {team.logoUrl && <TeamLogo team={team} detail />} {team.name}
                </h2>
                <p className="vs-muted">{team.abbreviation} · ทีมที่ได้รับมอบหมาย</p>
                {team.description && <p>{team.description}</p>}
                <p className="vs-muted">เปิดให้อ่านอย่างเดียว</p>
                <Button className="vs-team-matches-action" onClick={() => setView('matches')}>
                  ดูการแข่งขันของทีม
                </Button>
              </section>
            ) : (
              <Empty>ยังไม่มีทีมที่ได้รับมอบหมาย</Empty>
            )}
            <Button onClick={() => setView('preview')}>ดูตัวอย่างธีม (อ่านอย่างเดียว)</Button>
            {isPublic && <Action href={publicPath}>หน้าสาธารณะ</Action>}
            <Action href="/workspace">เลือกพื้นที่ทำงาน</Action>
            <LogoutActions />
            {team && (
              <>
                <section className="vs-card vs-stack">
                  <h2>กีฬาและรุ่นที่เข้าร่วม</h2>
                  {sports.length > 0 && <p>{sports.map(({ name }) => name).join(' · ')}</p>}
                  {entryIds.size ? (
                    <>
                      <h3>รุ่นที่มีรายการสมัคร</h3>
                      <ul>
                        {divisions
                          .filter(({ id }) => entryIds.has(id))
                          .map(({ id }) => (
                            <li key={id}>{label(id)}</li>
                          ))}
                      </ul>
                    </>
                  ) : (
                    <Empty>ยังไม่มีรายการสมัครที่เข้าแข่งขันได้</Empty>
                  )}
                </section>
                <section className="vs-card vs-stack">
                  <h2>อันดับและเหรียญรางวัล</h2>
                  {placements.length ? (
                    <>
                      <ul>
                        {placements.map(({ id, divisionId, rank, medalType }) => (
                          <li key={id}>
                            {label(divisionId)} · อันดับ {rank}
                            {medalType && medals[medalType] && ` · เหรียญ${medals[medalType]}`}
                          </li>
                        ))}
                      </ul>
                      <MedalTable rows={data.medals} label={event.teamLabel} />
                    </>
                  ) : (
                    <Empty>ยังไม่มีอันดับและเหรียญรางวัลของทีม</Empty>
                  )}
                </section>
              </>
            )}
          </>
        )}
        {view === 'matches' && (
          <>
            {[
              { title: 'ตารางแข่งขันของทีม', rows: upcoming },
              { title: 'ผลการแข่งขันของทีม', rows: results },
            ].map(({ title, rows }) => (
              <section key={title} className="vs-stack" aria-label={title}>
                <h2>{title}</h2>
                {rows.length ? (
                  rows.map((item) => (
                    <div key={item.id} className="vs-stack">
                      <MatchCard data={data} match={item} />
                      <p className="vs-muted">
                        {dateLabel(item.startsAt)} · {resultStatusLabels[item.resultStatus]}
                      </p>
                      <Button
                        aria-label={`ดูรายละเอียด ${item.id}`}
                        onClick={() => {
                          setMatchId(item.id);
                          setView('match');
                        }}
                      >
                        ดูรายละเอียด {item.id}
                      </Button>
                    </div>
                  ))
                ) : (
                  <Empty>ยังไม่มีรายการ</Empty>
                )}
              </section>
            ))}
            <Button onClick={() => setView('home')}>กลับพื้นที่ทีม</Button>
          </>
        )}
        {view === 'match' && (
          <>
            {match ? (
              <>
                <h2>
                  {match.id} · {label(match.divisionId)}
                </h2>
                <MatchCard data={data} match={match} scoreOnly />
                <p>
                  {dateLabel(match.startsAt)} · {timeLabel(match.startsAt)}
                </p>
                <p>สถานะผล {resultStatusLabels[match.resultStatus]}</p>
                {isPublic && (
                  <Action href={`${publicPath}/matches/${encodeURIComponent(match.id)}`}>
                    ดูผลสาธารณะ
                  </Action>
                )}
              </>
            ) : (
              <Empty>ไม่พบแมตช์ของทีม</Empty>
            )}
            <Button onClick={() => setView('matches')}>กลับรายการแข่งขันของทีม</Button>
          </>
        )}
        {view === 'preview' && (
          <>
            <p className="vs-muted">
              อ่านอย่างเดียว · {isPublic ? 'ธีมที่เผยแพร่ของงาน' : 'ธีมที่บันทึกของงาน'}
            </p>
            <ThemeScope
              className="vs-stack vs-team-theme"
              theme={event.theme}
              preview
              aria-label="ตัวอย่างธีมงาน"
            >
              {event.theme.assets?.logo && (
                <img src={event.theme.assets.logo.src} alt="" width={32} height={32} />
              )}
              <Hero event={event} profile="preview" profileHeading="h2">
                {isPublic && (
                  <Action href={`${publicPath}/schedule`} primary>
                    ดูตารางการแข่งขัน
                  </Action>
                )}
              </Hero>
              {sample && <MatchCard data={data} match={sample} />}
            </ThemeScope>
            <Button onClick={() => setView('home')}>กลับพื้นที่ทีม</Button>
          </>
        )}
      </main>
    </ThemeScope>
  );
}
