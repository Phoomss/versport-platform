'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { CalendarClock, CheckCircle2, Play, Table2 } from 'lucide-react';
import { useState } from 'react';
import {
  tenantAutoScheduleCommitApi,
  tenantAutoSchedulePreviewApi,
  tenantDivisionStandingsApi,
  type AutoScheduleInput,
  type AutoSchedulePreviewDto,
} from '../../../lib/api-event-admin-extended';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import type { ManagementData } from '../contracts';
import { EmptyPanel, StatusDotBadge, TableCard } from '../control-ui';
import { Button, FormField, Input, Select } from '../primitives';
import { dateLabel, ErrorNotice, Notice, timeLabel } from '../ui';
import { fromBangkok } from './dates';
import { isReadonly } from './shell';

export function AutoScheduleAndStandings({
  data,
  request,
  refresh,
}: {
  data: ManagementData;
  request: AuthorizedRequestFn;
  refresh: () => Promise<void>;
}) {
  const slug = data.event.slug;
  const readOnly = isReadonly(data.event);
  const [divisionId, setDivisionId] = useState(data.divisions[0]?.id ?? '');
  const [tab, setTab] = useState<'scheduler' | 'standings'>('scheduler');

  // Auto-scheduler options
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [minRestMinutes, setMinRestMinutes] = useState('30');
  const [doubleRoundRobin, setDoubleRoundRobin] = useState(false);
  const [replaceExisting, setReplaceExisting] = useState(false);
  const [windowVenueId, setWindowVenueId] = useState(data.venues[0]?.id ?? '');
  const [windowStart, setWindowStart] = useState('');
  const [windowEnd, setWindowEnd] = useState('');
  const [preview, setPreview] = useState<AutoSchedulePreviewDto | null>(null);
  const [commitMessage, setCommitMessage] = useState('');

  const activeDivision = data.divisions.find((d) => d.id === divisionId);
  const sportName = (sportId: string) => data.sports.find((s) => s.id === sportId)?.name ?? '';
  const venueName = (id: string | null) =>
    id ? (data.venues.find((v) => v.id === id)?.name ?? id) : 'ยังไม่ระบุสนาม';

  function buildInput(): AutoScheduleInput {
    const startIso = windowStart ? fromBangkok(windowStart) : null;
    const endIso = windowEnd ? fromBangkok(windowEnd) : null;
    const venueWindows =
      windowVenueId && startIso && endIso
        ? [{ venueId: windowVenueId, startAt: startIso, endAt: endIso }]
        : [];
    return {
      durationMinutes: Number(durationMinutes) || 60,
      minRestMinutes: Number(minRestMinutes) || 30,
      doubleRoundRobin,
      replaceExisting,
      venueWindows,
    };
  }

  const previewMutation = useMutation({
    mutationFn: () =>
      request((token) => tenantAutoSchedulePreviewApi(token, slug, divisionId, buildInput())),
    onSuccess: (result) => {
      setPreview(result);
      setCommitMessage('');
    },
  });

  const commitMutation = useMutation({
    mutationFn: () =>
      request((token) => tenantAutoScheduleCommitApi(token, slug, divisionId, buildInput())),
    onSuccess: async (result) => {
      setPreview(result);
      setCommitMessage(`สร้างตารางการแข่งขันสำเร็จทั้งหมด ${result.createdMatchIds.length} แมตช์`);
      await refresh();
    },
  });

  const standingsQuery = useQuery({
    queryKey: ['versport', 'private', 'manage', slug, 'standings', divisionId],
    queryFn: () => request((token) => tenantDivisionStandingsApi(token, slug, divisionId)),
    enabled: tab === 'standings' && Boolean(divisionId),
  });

  if (!data.divisions.length) {
    return (
      <TableCard className="p-5">
        <EmptyPanel
          icon={CalendarClock}
          title="ยังไม่มีรุ่นการแข่งขัน"
          description="กรุณาเพิ่มชนิดกีฬาและรุ่นการแข่งขันก่อนใช้งานเครื่องมือจัดตารางอัตโนมัติ"
        />
      </TableCard>
    );
  }

  return (
    <div className="vs-stack">
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 flex-1">
              <FormField label="เลือกรุ่นการแข่งขัน">
                <Select
                  value={divisionId}
                  onChange={(e) => {
                    setDivisionId(e.target.value);
                    setPreview(null);
                    setCommitMessage('');
                  }}
                >
                  {data.divisions.map((div) => (
                    <option key={div.id} value={div.id}>
                      {sportName(div.sportId)} · {div.name} ({div.format})
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>
            <Tabs
              value={tab}
              onValueChange={(value) => setTab(value as 'scheduler' | 'standings')}
              className="w-full lg:w-auto"
            >
              <TabsList className="grid w-full grid-cols-2 lg:inline-flex lg:w-auto">
                <TabsTrigger value="scheduler">
                  <CalendarClock size={17} aria-hidden="true" />
                  จัดตารางอัตโนมัติ
                </TabsTrigger>
                <TabsTrigger value="standings">
                  <Table2 size={17} aria-hidden="true" />
                  ตารางคะแนนลีก
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardContent>
      </Card>

      {tab === 'scheduler' ? (
        <Card asChild className="p-4 sm:p-6">
          <section className="vs-card vs-stack">
            <h2>ตั้งค่าการจัดตารางและสายอัตโนมัติ</h2>
            {activeDivision && (
              <p className="vs-muted">
                รูปแบบรุ่น: <strong>{activeDivision.format}</strong> · รายการสมัครที่ใช้งาน:{' '}
                <strong>
                  {
                    data.entries.filter(
                      (e) =>
                        e.divisionId === activeDivision.id && (e.status ?? 'active') === 'active',
                    ).length
                  }
                </strong>{' '}
                ทีม
              </p>
            )}
            {commitMessage && <Notice kind="success">{commitMessage}</Notice>}
            {previewMutation.isError && <ErrorNotice error={previewMutation.error} />}
            {commitMutation.isError && <ErrorNotice error={commitMutation.error} />}

            <div className="vs-form-grid vs-ea-form-grid grid !grid-cols-1 min-[601px]:!grid-cols-2">
              <FormField label="ระยะเวลาต่อแมตช์ (นาที)">
                <Input
                  type="number"
                  min={5}
                  max={480}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                />
              </FormField>
              <FormField label="เวลาพักขั้นต่ำของทีม (นาที)">
                <Input
                  type="number"
                  min={0}
                  max={480}
                  value={minRestMinutes}
                  onChange={(e) => setMinRestMinutes(e.target.value)}
                />
              </FormField>
              <FormField label="สนามสำหรับจัดเวลา (ไม่บังคับ)">
                <Select value={windowVenueId} onChange={(e) => setWindowVenueId(e.target.value)}>
                  <option value="">ไม่กำหนดช่วงเวลาสนามอัตโนมัติ</option>
                  {data.venues.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField label="เริ่มช่วงเวลาสนาม (เวลาไทย)">
                <Input
                  type="datetime-local"
                  value={windowStart}
                  onChange={(e) => setWindowStart(e.target.value)}
                />
              </FormField>
              <FormField label="สิ้นสุดช่วงเวลาสนาม (เวลาไทย)">
                <Input
                  type="datetime-local"
                  value={windowEnd}
                  onChange={(e) => setWindowEnd(e.target.value)}
                />
              </FormField>
              <div className="vs-stack">
                <label className="vs-member-option flex min-h-[44px] cursor-pointer items-center gap-2">
                  <Input
                    type="checkbox"
                    checked={doubleRoundRobin}
                    onChange={(e) => setDoubleRoundRobin(e.target.checked)}
                  />
                  พบกันหมด 2 รอบ (เหย้า-เยือน)
                </label>
                <label className="vs-member-option flex min-h-[44px] cursor-pointer items-center gap-2">
                  <Input
                    type="checkbox"
                    checked={replaceExisting}
                    onChange={(e) => setReplaceExisting(e.target.checked)}
                  />
                  แทนที่ตารางเดิมที่ยังไม่เริ่มแข่ง
                </label>
              </div>
            </div>

            <div className="vs-actions vs-ea-actions [&>*]:flex-[1_1_100%] min-[601px]:[&>*]:flex-[0_1_auto]">
              <Button
                disabled={readOnly || previewMutation.isPending || !divisionId}
                onClick={() => previewMutation.mutate()}
              >
                <Play size={16} aria-hidden="true" />
                {previewMutation.isPending ? 'กำลังจำลองตาราง…' : 'ดูตัวอย่างตาราง (Preview)'}
              </Button>
              <Button
                primary
                disabled={readOnly || commitMutation.isPending || !preview}
                onClick={() => commitMutation.mutate()}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                {commitMutation.isPending ? 'กำลังสร้างแมตช์จริง…' : 'ยืนยันสร้างตารางจริง (Commit)'}
              </Button>
            </div>

            {preview && (
              <div className="vs-stack">
                <Notice kind="neutral">
                  ผลตัวอย่าง: ทั้งหมด {preview.totalMatches} แมตช์ (แข่งจริง {preview.playableMatches} ·
                  Bye {preview.byeMatches})
                </Notice>
                {preview.matches.length > 0 && (
                  <div className="vs-table-wrap">
                    <table className="vs-table">
                      <thead>
                        <tr>
                          <th>รอบ / แมตช์</th>
                          <th>กลุ่ม / ด่าน</th>
                          <th>คู่แข่งขัน</th>
                          <th>สนามและเวลา</th>
                        </tr>
                      </thead>
                      <tbody>
                        {preview.matches.map((m) => (
                          <tr key={m.tempKey}>
                            <td>
                              รอบ {m.roundNumber} · #{m.matchNumber}
                            </td>
                            <td>
                              {m.groupName ? `กลุ่ม ${m.groupName} · ` : ''}
                              {m.stage}
                              {m.isBye && <StatusDotBadge status="neutral">BYE</StatusDotBadge>}
                            </td>
                            <td>
                              {m.slots.length
                                ? m.slots.map((s) => s.teamName).join(' vs ')
                                : 'รอผู้ชนะจากรอบก่อน'}
                            </td>
                            <td>
                              {venueName(m.venueId)}
                              {m.startAt && (
                                <div>
                                  <small>
                                    {dateLabel(m.startAt)} {timeLabel(m.startAt)} น.
                                  </small>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </section>
        </Card>
      ) : (
        <Card asChild className="p-4 sm:p-6">
          <section className="vs-card vs-stack">
            <div className="vs-section-head">
              <h2>ตารางคะแนนลีก / รอบแบ่งกลุ่ม</h2>
              {standingsQuery.data && (
                <span className="vs-muted">
                  คำนวณล่าสุด {dateLabel(standingsQuery.data.calculatedAt)} ·{' '}
                  {timeLabel(standingsQuery.data.calculatedAt)} น.
                </span>
              )}
            </div>
            {standingsQuery.isPending && <Notice>กำลังคำนวณตารางคะแนน…</Notice>}
            {standingsQuery.isError && <ErrorNotice error={standingsQuery.error} />}
            {standingsQuery.data &&
              (standingsQuery.data.groups.length ? (
                standingsQuery.data.groups.map((group) => (
                  <div key={group.groupName ?? 'all'} className="vs-stack">
                    {group.groupName && <h3>กลุ่ม {group.groupName}</h3>}
                    {group.hasManualTieBreak && (
                      <Notice kind="warning">
                        มีทีมคะแนนเท่ากันทุกเกณฑ์การตัดสิน (ต้องพิจารณา Manual Tie-Break)
                      </Notice>
                    )}
                    <div className="vs-table-wrap">
                      <table className="vs-table">
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>{data.event.teamLabel}</th>
                            <th>แข่ง</th>
                            <th>ชนะ</th>
                            <th>เสมอ</th>
                            <th>แพ้</th>
                            <th>ได้/เสีย</th>
                            <th>คะแนน</th>
                          </tr>
                        </thead>
                        <tbody>
                          {group.rows.map((row) => (
                            <tr key={row.entryId}>
                              <td>{row.rank}</td>
                              <td>
                                <strong>{row.teamName}</strong>
                                {row.needsManualTieBreak && (
                                  <StatusDotBadge status="warning">เสมอกัน</StatusDotBadge>
                                )}
                              </td>
                              <td>{row.played}</td>
                              <td>{row.won}</td>
                              <td>{row.drawn}</td>
                              <td>{row.lost}</td>
                              <td>
                                {row.goalsFor}/{row.goalsAgainst} (
                                {row.goalDifference >= 0 ? '+' : ''}
                                {row.goalDifference})
                              </td>
                              <td>
                                <strong>{row.points}</strong>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))
              ) : (
                <EmptyPanel
                  icon={Table2}
                  title="ยังไม่มีข้อมูลคะแนนสำหรับรุ่นนี้"
                  description="เมื่อรับรองผลการแข่งขันในรุ่นนี้แล้ว ตารางคะแนนลีกจะคำนวณให้อัตโนมัติ"
                />
              ))}
          </section>
        </Card>
      )}
    </div>
  );
}
