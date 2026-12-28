'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { CalendarClock, CheckCircle2, Play, Plus, Table2, Trash2 } from 'lucide-react';
import { useState, useRef } from 'react';
import {
  tenantAutoScheduleCommitApi,
  tenantAutoSchedulePreviewApi,
  tenantDivisionStandingsApi,
  type AutoScheduleInput,
  type AutoSchedulePreviewDto,
} from '../../../lib/api-event-admin-extended';
import { Card, CardContent } from '@/components/ui/card';
import { ApiError } from '../../../lib/api-http';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import type { ManagementData } from '../contracts';
import { EmptyPanel, StatusDotBadge, TableCard } from '../control-ui';
import { Button, Dialog, FormField, Input, Select } from '../primitives';
import { Action, dateLabel, ErrorNotice, Notice, timeLabel } from '../ui';
import { eventPath } from '../routes';
import { fromBangkok, toBangkok } from './dates';
import { isReadonly } from './shell';

interface VenueWindowDraft {
  id: number;
  venueId: string;
  start: string;
  end: string;
}

function isWindowEmpty(w: VenueWindowDraft): boolean {
  return !w.venueId && !w.start && !w.end;
}

function isWindowComplete(w: VenueWindowDraft): boolean {
  const s = fromBangkok(w.start);
  const e = fromBangkok(w.end);
  return Boolean(w.venueId && s && e && Date.parse(e) > Date.parse(s));
}

function shiftBangkokDay(value: string): string {
  const iso = fromBangkok(value);
  return iso ? toBangkok(new Date(Date.parse(iso) + 86_400_000).toISOString()) : '';
}

function AutoScheduleError({
  error,
  onClearWindow,
  onAddWindow,
}: {
  error: unknown;
  onClearWindow?: () => void;
  onAddWindow?: () => void;
}) {
  if (!(error instanceof ApiError) || error.status !== 422) return <ErrorNotice error={error} />;

  const backend = error.failure.backend;
  if (backend?.code === 'INSUFFICIENT_SCHEDULE_SLOTS') {
    const count = backend.details.filter(({ code }) => code === 'UNSCHEDULED_MATCH').length;
    return (
      <div className="grid justify-items-start gap-2">
        <Notice kind="error">
          {count ? `ยังจัดเวลาไม่ได้ ${count} แมตช์` : 'ช่วงเวลาสนามไม่พอจัดครบทุกแมตช์'} กรุณาขยายช่วงเวลา
          หรือสร้างเฉพาะคู่แข่งขันแล้วกำหนดสนามและเวลาภายหลัง
        </Notice>
        {(onAddWindow || onClearWindow) && (
          <div className="flex flex-wrap gap-2">
            {onAddWindow && (
              <Button type="button" onClick={onAddWindow}>
                เพิ่มช่วงเวลาสนามอีก 1 ช่วง
              </Button>
            )}
            {onClearWindow && (
              <Button type="button" onClick={onClearWindow}>
                ล้างช่วงเวลาเพื่อจัดเฉพาะคู่แข่งขัน
              </Button>
            )}
          </div>
        )}
      </div>
    );
  }

  if (backend?.details.some(({ field }) => field === 'divisionId')) {
    return <Notice kind="error">รุ่นนี้ต้องมีรายการสมัครที่ใช้งานอย่างน้อย 2 รายการก่อนจัดตาราง</Notice>;
  }

  return (
    <Notice kind="error">
      {backend?.message ?? 'ระบบจัดตารางจากค่าที่ระบุไม่ได้ กรุณาตรวจรุ่นการแข่งขัน เวลา และสนาม'}
    </Notice>
  );
}

export function AutoScheduleAndStandings(props: {
  data: ManagementData;
  request: AuthorizedRequestFn;
  refresh: () => Promise<void>;
}) {
  return <AutoScheduleWorkspace key={props.data.event.slug} {...props} />;
}

function AutoScheduleWorkspace({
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
  function defaultDuration(id: string) {
    const sportId = data.divisions.find((division) => division.id === id)?.sportId;
    return String(data.sports.find((sport) => sport.id === sportId)?.defaultMatchDurationMin ?? 60);
  }

  const [divisionId, setDivisionId] = useState(data.divisions[0]?.id ?? '');
  const [tab, setTab] = useState<'scheduler' | 'standings'>('scheduler');

  // Auto-scheduler options
  const [durationMinutes, setDurationMinutes] = useState(() => defaultDuration(divisionId));
  const [minRestMinutes, setMinRestMinutes] = useState('30');
  const [doubleRoundRobin, setDoubleRoundRobin] = useState(false);
  const [replaceExisting, setReplaceExisting] = useState(false);
  const [venueWindows, setVenueWindows] = useState<VenueWindowDraft[]>([
    { id: 1, venueId: '', start: '', end: '' },
  ]);
  const nextWindowId = useRef(2);
  const [preview, setPreview] = useState<AutoSchedulePreviewDto | null>(null);
  const [commitMessage, setCommitMessage] = useState('');
  const [previewInput, setPreviewInput] = useState<AutoScheduleInput>();
  const [confirm, setConfirm] = useState(false);
  const commitLock = useRef(false);
  const fingerprint = JSON.stringify([
    divisionId,
    durationMinutes,
    minRestMinutes,
    doubleRoundRobin,
    replaceExisting,
    venueWindows.map(({ venueId, start, end }) => [venueId, start, end]),
  ]);
  const [previewFingerprint, setPreviewFingerprint] = useState('');
  const currentPreview = preview && previewFingerprint === fingerprint;
  const validNumbers =
    durationMinutes !== '' &&
    Number.isInteger(Number(durationMinutes)) &&
    Number(durationMinutes) >= 5 &&
    Number(durationMinutes) <= 480 &&
    minRestMinutes !== '' &&
    Number.isInteger(Number(minRestMinutes)) &&
    Number(minRestMinutes) >= 0 &&
    Number(minRestMinutes) <= 480;
  const validWindow = venueWindows.every((w) => isWindowEmpty(w) || isWindowComplete(w));
  const hasAnyWindow = venueWindows.some((w) => !isWindowEmpty(w));

  const activeDivision = data.divisions.find((d) => d.id === divisionId);
  const sportName = (sportId: string) => data.sports.find((s) => s.id === sportId)?.name ?? '';
  const venueName = (id: string | null) =>
    id ? (data.venues.find((v) => v.id === id)?.name ?? id) : 'ยังไม่ระบุสนาม';

  function buildInput(): AutoScheduleInput {
    const windows = venueWindows.filter(isWindowComplete).map((w) => ({
      venueId: w.venueId,
      startAt: fromBangkok(w.start)!,
      endAt: fromBangkok(w.end)!,
    }));
    return {
      durationMinutes: Number(durationMinutes),
      minRestMinutes: Number(minRestMinutes),
      doubleRoundRobin,
      replaceExisting,
      venueWindows: windows,
    };
  }

  const previewMutation = useMutation({
    mutationFn: (input: AutoScheduleInput) =>
      request((token) => tenantAutoSchedulePreviewApi(token, slug, divisionId, input)),
    retry: false,
    onSuccess: (result, input) => {
      setPreview(result);
      setPreviewInput(input);
      setPreviewFingerprint(fingerprint);
      setCommitMessage('');
    },
  });

  const commitMutation = useMutation({
    mutationFn: (input: AutoScheduleInput) =>
      request((token) => tenantAutoScheduleCommitApi(token, slug, divisionId, input)),
    retry: false,
    onSettled: () => {
      commitLock.current = false;
    },
    onSuccess: async (result) => {
      setConfirm(false);
      setPreview(null);
      setPreviewInput(undefined);
      setCommitMessage(`สร้างตารางการแข่งขันสำเร็จทั้งหมด ${result.createdMatchIds.length} แมตช์`);
      await refresh();
    },
  });
  const busy = previewMutation.isPending || commitMutation.isPending;

  function clearWindows() {
    setVenueWindows([{ id: nextWindowId.current++, venueId: '', start: '', end: '' }]);
    previewMutation.reset();
  }

  function addWindow() {
    if (venueWindows.length >= 100) return;
    const last = venueWindows[venueWindows.length - 1];
    const nextDraft: VenueWindowDraft = last?.venueId
      ? {
          id: nextWindowId.current++,
          venueId: last.venueId,
          start: shiftBangkokDay(last.start),
          end: shiftBangkokDay(last.end),
        }
      : { id: nextWindowId.current++, venueId: '', start: '', end: '' };
    setVenueWindows((prev) => [...prev, nextDraft]);
    previewMutation.reset();
  }

  function updateWindow(id: number, patch: Partial<Omit<VenueWindowDraft, 'id'>>) {
    if (venueWindows.length === 1 && patch.venueId === '') {
      clearWindows();
      return;
    }
    setVenueWindows((prev) => prev.map((w) => (w.id === id ? { ...w, ...patch } : w)));
  }

  function removeWindow(id: number) {
    if (venueWindows.length <= 1) {
      clearWindows();
      return;
    }
    setVenueWindows((prev) => prev.filter((w) => w.id !== id));
    previewMutation.reset();
  }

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
    <div className="grid content-start gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted-foreground">
          1. เลือกรุ่นและกำหนดเวลา → 2. ตรวจตารางตัวอย่าง → 3. ยืนยันสร้างแมตช์
        </p>
        <Action href={eventPath(slug, '/manage/schedule')}>ดูตารางแข่งขัน</Action>
      </div>
      {readOnly && (
        <Notice kind="warning">งานนี้เปิดให้อ่านข้อมูลอย่างเดียว ไม่สามารถสร้างหรือแทนที่ตารางได้</Notice>
      )}
      <Card>
        <CardContent className="p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="min-w-0 flex-1">
              <FormField label="เลือกรุ่นการแข่งขัน">
                <Select
                  value={divisionId}
                  disabled={busy}
                  onChange={(e) => {
                    setDivisionId(e.target.value);
                    setDurationMinutes(defaultDuration(e.target.value));
                    setPreview(null);
                    setPreviewInput(undefined);
                    previewMutation.reset();
                    commitMutation.reset();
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
            <div role="group" aria-label="เลือกมุมมองตาราง" className="flex flex-wrap gap-2">
              <Button
                aria-pressed={tab === 'scheduler'}
                primary={tab === 'scheduler'}
                onClick={() => setTab('scheduler')}
              >
                <CalendarClock size={17} aria-hidden="true" />
                จัดตารางอัตโนมัติ
              </Button>
              <Button
                aria-pressed={tab === 'standings'}
                primary={tab === 'standings'}
                onClick={() => setTab('standings')}
              >
                <Table2 size={17} aria-hidden="true" />
                ตารางคะแนนลีก
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {tab === 'scheduler' ? (
        <Card asChild className="p-4 sm:p-6">
          <section className="grid min-w-0 gap-5">
            <h2>ตั้งค่าการจัดตารางและสายอัตโนมัติ</h2>
            {activeDivision && (
              <p className="text-sm text-muted-foreground">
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
            {previewMutation.isError && (
              <AutoScheduleError
                error={previewMutation.error}
                onClearWindow={clearWindows}
                onAddWindow={data.venues.length > 0 ? addWindow : undefined}
              />
            )}
            {commitMutation.isError && <AutoScheduleError error={commitMutation.error} />}

            <fieldset
              disabled={busy || readOnly}
              className="m-0 grid min-w-0 grid-cols-1 gap-4 border-0 p-0 sm:grid-cols-2"
            >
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
              <div className="grid gap-3 sm:col-span-2">
                {venueWindows.map((win, index) => (
                  <div
                    key={win.id}
                    className={
                      venueWindows.length > 1
                        ? 'grid grid-cols-1 gap-3 rounded-lg border border-border/70 p-3 sm:grid-cols-3'
                        : 'grid grid-cols-1 gap-4 sm:grid-cols-3'
                    }
                  >
                    <FormField
                      label={index === 0 ? 'สนามสำหรับจัดเวลา (ไม่บังคับ)' : `สนามช่วงที่ ${index + 1}`}
                    >
                      <Select
                        value={win.venueId}
                        onChange={(e) => updateWindow(win.id, { venueId: e.target.value })}
                      >
                        <option value="">ไม่กำหนดช่วงเวลาสนามอัตโนมัติ</option>
                        {data.venues.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.name}
                          </option>
                        ))}
                      </Select>
                    </FormField>
                    <FormField
                      label={
                        index === 0 ? 'เริ่มช่วงเวลาสนาม (เวลาไทย)' : `เริ่มช่วงที่ ${index + 1} (เวลาไทย)`
                      }
                    >
                      <Input
                        type="datetime-local"
                        value={win.start}
                        onChange={(e) => updateWindow(win.id, { start: e.target.value })}
                      />
                    </FormField>
                    <FormField
                      label={
                        index === 0
                          ? 'สิ้นสุดช่วงเวลาสนาม (เวลาไทย)'
                          : `สิ้นสุดช่วงที่ ${index + 1} (เวลาไทย)`
                      }
                    >
                      <Input
                        type="datetime-local"
                        value={win.end}
                        onChange={(e) => updateWindow(win.id, { end: e.target.value })}
                      />
                    </FormField>
                    {venueWindows.length > 1 && (
                      <div className="flex justify-end sm:col-span-3">
                        <Button type="button" onClick={() => removeWindow(win.id)}>
                          <Trash2 size={15} aria-hidden="true" />
                          ลบช่วงเวลานี้
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    disabled={
                      busy || readOnly || venueWindows.length >= 100 || data.venues.length === 0
                    }
                    onClick={addWindow}
                  >
                    <Plus size={15} aria-hidden="true" />
                    เพิ่มช่วงเวลาสนาม
                  </Button>
                </div>
              </div>
              <div className="grid content-start gap-3 sm:col-span-2">
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2">
                  <Input
                    type="checkbox"
                    checked={doubleRoundRobin}
                    onChange={(e) => setDoubleRoundRobin(e.target.checked)}
                  />
                  พบกันหมด 2 รอบ (เหย้า-เยือน)
                </label>
                <label className="flex min-h-[44px] cursor-pointer items-center gap-2">
                  <Input
                    type="checkbox"
                    checked={replaceExisting}
                    onChange={(e) => setReplaceExisting(e.target.checked)}
                  />
                  แทนที่ตารางเดิมที่ยังไม่เริ่มแข่ง
                </label>
              </div>
            </fieldset>
            {!validNumbers && (
              <Notice kind="warning">
                ระยะเวลาแข่งขันต้องเป็นจำนวนเต็ม 5–480 นาที และเวลาพักเป็นจำนวนเต็ม 0–480 นาที
              </Notice>
            )}
            {!validWindow && (
              <Notice kind="warning">
                เลือกสนามและกรอกเวลาเริ่ม–สิ้นสุดให้ครบ โดยเวลาสิ้นสุดต้องหลังเวลาเริ่ม
                หรือล้างทั้งสามช่องเพื่อสร้างเฉพาะคู่แข่งขัน
              </Notice>
            )}
            {!hasAnyWindow && (
              <Notice>
                ยังไม่กำหนดช่วงเวลาสนาม ระบบจะสร้างคู่แข่งขันก่อน แล้วจึงกำหนดสนามและเวลาในหน้าตารางแข่งขัน
              </Notice>
            )}
            {preview && !currentPreview && (
              <Notice kind="warning">ตั้งค่ามีการเปลี่ยนแปลง กรุณาดูตัวอย่างใหม่ก่อนยืนยัน</Notice>
            )}

            <div className="flex flex-wrap items-end gap-2 [&>*]:flex-[1_1_100%] min-[601px]:[&>*]:flex-[0_1_auto]">
              <Button
                disabled={readOnly || busy || !divisionId || !validNumbers || !validWindow}
                onClick={() => {
                  if (!busy && validNumbers && validWindow) {
                    setPreview(null);
                    setPreviewInput(undefined);
                    previewMutation.mutate(buildInput());
                  }
                }}
              >
                <Play size={16} aria-hidden="true" />
                {previewMutation.isPending ? 'กำลังเตรียมตัวอย่าง…' : 'ดูตัวอย่างตาราง'}
              </Button>
              <Button
                primary
                disabled={readOnly || busy || !currentPreview}
                onClick={() => setConfirm(true)}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                {commitMutation.isPending ? 'กำลังสร้างตาราง…' : 'ตรวจและยืนยันสร้างตาราง'}
              </Button>
            </div>

            {currentPreview && (
              <div className="grid content-start gap-3">
                <Notice kind="neutral">
                  ผลตัวอย่าง: ทั้งหมด {preview.totalMatches} แมตช์ (แข่งจริง {preview.playableMatches} ·
                  Bye {preview.byeMatches})
                </Notice>
                {preview.matches.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm [&_td]:border-b [&_td]:border-border [&_td]:px-2 [&_td]:py-2.5 [&_th]:border-b [&_th]:border-border [&_th]:px-2 [&_th]:py-2.5 [&_th]:text-left">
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
          <section className="grid content-start gap-3 [overflow-wrap:anywhere]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2>ตารางคะแนนลีก / รอบแบ่งกลุ่ม</h2>
              {standingsQuery.data && (
                <span className="text-sm text-muted-foreground">
                  คำนวณล่าสุด {dateLabel(standingsQuery.data.calculatedAt)} ·{' '}
                  {timeLabel(standingsQuery.data.calculatedAt)} น.
                </span>
              )}
            </div>
            {standingsQuery.isPending && <Notice>กำลังคำนวณตารางคะแนน…</Notice>}
            {standingsQuery.isError && (
              <>
                <ErrorNotice error={standingsQuery.error} />
                <Button onClick={() => void standingsQuery.refetch()}>โหลดตารางคะแนนอีกครั้ง</Button>
              </>
            )}
            {standingsQuery.data &&
              (standingsQuery.data.groups.length ? (
                standingsQuery.data.groups.map((group) => (
                  <div key={group.groupName ?? 'all'} className="grid content-start gap-3">
                    {group.groupName && <h3>กลุ่ม {group.groupName}</h3>}
                    {group.hasManualTieBreak && (
                      <Notice kind="warning">
                        มีทีมคะแนนเท่ากันทุกเกณฑ์การตัดสิน (ต้องพิจารณา Manual Tie-Break)
                      </Notice>
                    )}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm [&_td]:border-b [&_td]:border-border [&_td]:px-2 [&_td]:py-2.5 [&_th]:border-b [&_th]:border-border [&_th]:px-2 [&_th]:py-2.5 [&_th]:text-left">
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
      {confirm && currentPreview && previewInput && !readOnly && (
        <Dialog title="ยืนยันสร้างตารางแข่งขัน" closeDisabled={busy} onClose={() => setConfirm(false)}>
          <div className="grid gap-4">
            <p>
              {sportName(activeDivision?.sportId ?? '')} · {activeDivision?.name}
            </p>
            <p>
              สร้าง {preview.totalMatches} แมตช์ · เวลาพักขั้นต่ำ {previewInput.minRestMinutes} นาที
            </p>
            <Notice kind={previewInput.replaceExisting ? 'warning' : 'neutral'}>
              {previewInput.replaceExisting
                ? 'ระบบจะนำตารางเดิมของรุ่นนี้ออกและสร้างใหม่ อนุญาตเฉพาะแมตช์ที่ยังอยู่สถานะรอแข่งและยังไม่มีผลตามเงื่อนไขของ service'
                : 'ระบบจะตรวจข้อมูลล่าสุดอีกครั้งก่อนสร้างตาราง หากรุ่นนี้มีแมตช์อยู่แล้ว อาจไม่สามารถสร้างซ้ำได้'}
            </Notice>
            {commitMutation.isError && <AutoScheduleError error={commitMutation.error} />}
            <div className="flex flex-wrap gap-2">
              <Button
                primary
                disabled={busy}
                onClick={() => {
                  if (!commitLock.current && !busy) {
                    commitLock.current = true;
                    commitMutation.mutate(previewInput);
                  }
                }}
              >
                {busy ? 'กำลังบันทึก…' : 'ยืนยันสร้างตาราง'}
              </Button>
              <Button disabled={busy} onClick={() => setConfirm(false)}>
                กลับไปตรวจตัวอย่าง
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
