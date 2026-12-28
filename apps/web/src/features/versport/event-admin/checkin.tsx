'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCircle2, QrCode, UserCheck } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import {
  tenantConfirmCheckinApi,
  tenantGetMatchRosterApi,
  tenantVerifyCheckinQrApi,
  type VerifiedQrResultDto,
} from '../../../lib/api-event-admin-extended';
import { ApiError } from '../../../lib/api-http';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import type { ManagementData } from '../contracts';
import { EmptyPanel, SearchField, StatStrip, StatusDotBadge, TableCard } from '../control-ui';
import { Button, Dialog, FormField, Input, Select } from '../primitives';
import { Action, dateLabel, ErrorNotice, matchStatusLabels, Notice, timeLabel } from '../ui';
import { eventPath } from '../routes';
import { QrCamera } from './qr-camera';
import { isReadonly } from './shell';

function QrError({ error }: { error: Error }) {
  const code = error instanceof ApiError ? error.failure.backend?.code : undefined;
  switch (code) {
    case 'ATHLETE_NOT_IN_MATCH_ROSTER':
      return (
        <Notice kind="error">
          ไม่พบนักกีฬาในรายชื่อแมตช์นี้ ตรวจว่าเลือกแมตช์ถูกต้องและนักกีฬาอยู่ในรายการสมัครของแมตช์
        </Notice>
      );
    case 'TENANT_ACCESS_DENIED':
      return <Notice kind="error">บัญชีนี้ไม่มีสิทธิ์ในงานที่เลือก หรือบัตร E-ID เป็นของงานอื่น</Notice>;
    case 'EID_NOT_VERIFIED':
      return <Notice kind="error">นักกีฬายังไม่ได้รับรอง กรุณาตรวจสถานะที่หน้า นักกีฬาและ E-ID</Notice>;
    case 'EID_REVOKED':
    case 'VALIDATION_FAILED':
      return (
        <Notice kind="error">ใช้ QR จากบัตร E-ID ใบล่าสุดของนักกีฬา หากยังตรวจไม่ได้ ให้ผู้ดูแลออกบัตรใหม่</Notice>
      );
    default:
      return <ErrorNotice error={error} />;
  }
}

export function MatchCheckinManagement(props: {
  data: ManagementData;
  request: AuthorizedRequestFn;
}) {
  return <CheckinWorkspace key={props.data.event.slug} {...props} />;
}

function CheckinWorkspace({
  data,
  request,
}: {
  data: ManagementData;
  request: AuthorizedRequestFn;
}) {
  const slug = data.event.slug;
  const [matchId, setMatchId] = useState(data.matches[0]?.id ?? '');
  const activeMatch = data.matches.find((match) => match.id === matchId);
  const readOnly = isReadonly(data.event) || activeMatch?.matchStatus === 'cancelled';
  const [qrToken, setQrToken] = useState('');
  const [verified, setVerified] = useState<VerifiedQrResultDto | null>(null);
  const [feedback, setFeedback] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [manual, setManual] = useState<{
    id: string;
    fullName: string;
    studentCode: string;
    teamName: string;
  }>();
  const operation = useRef(false);

  const teamName = (id: string) => data.teams.find((t) => t.id === id)?.name ?? 'รอคู่แข่งขัน';

  const rosterQuery = useQuery({
    queryKey: ['versport', 'private', 'manage', slug, 'roster', matchId],
    queryFn: () => request((token) => tenantGetMatchRosterApi(token, slug, matchId)),
    enabled: Boolean(matchId),
  });

  const verifyQrMutation = useMutation({
    mutationFn: (value: string) =>
      request((token) => tenantVerifyCheckinQrApi(token, slug, matchId, value)),
    retry: false,
    onSettled: () => {
      operation.current = false;
    },
    onSuccess: (res) => {
      setVerified(res);
      setFeedback('');
    },
  });

  const confirmMutation = useMutation({
    mutationFn: (input: { method: 'qr' | 'manual'; token?: string; athleteId?: string }) =>
      request((token) => tenantConfirmCheckinApi(token, slug, matchId, input)),
    retry: false,
    onSettled: () => {
      operation.current = false;
    },
    onSuccess: async (res) => {
      setManual(undefined);
      setVerified(null);
      setQrToken('');
      setFeedback(`เช็กชื่อ ${res.athlete.fullName} (${res.athlete.teamName}) สำเร็จแล้ว`);
      await rosterQuery.refetch();
    },
  });

  function handleVerify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    verify(qrToken.trim());
  }
  function verify(value: string) {
    if (
      readOnly ||
      value.length < 10 ||
      value.length > 2048 ||
      operation.current ||
      !matchId ||
      verifyQrMutation.isPending ||
      confirmMutation.isPending
    )
      return;
    setVerified(null);
    operation.current = true;
    setQrToken(value);
    confirmMutation.reset();
    verifyQrMutation.mutate(value);
  }

  if (!data.matches.length) {
    return (
      <TableCard className="p-5">
        <EmptyPanel
          icon={QrCode}
          title="ยังไม่มีแมตช์การแข่งขันในงานนี้"
          description="สร้างตารางแข่งขันก่อนเพื่อเปิดใช้งานการเช็กชื่อนักกีฬาด้วย Digital E-ID"
        />
      </TableCard>
    );
  }

  const roster = rosterQuery.data;
  const busy = verifyQrMutation.isPending || confirmMutation.isPending;
  function confirmCheckin(input: { method: 'qr' | 'manual'; token?: string; athleteId?: string }) {
    if (readOnly || !activeMatch || busy || operation.current) return;
    operation.current = true;
    confirmMutation.mutate(input);
  }
  const visible = (athlete: { fullName: string; studentCode: string; checkedIn: boolean }) =>
    `${athlete.fullName} ${athlete.studentCode}`
      .toLocaleLowerCase('th')
      .includes(search.trim().toLocaleLowerCase('th')) &&
    (!status || (status === 'done' ? athlete.checkedIn : !athlete.checkedIn));

  return (
    <div className="grid content-start gap-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted-foreground">
          1. เลือกแมตช์ → 2. ตรวจบัตร E-ID หรือค้นหารายชื่อ → 3. ตรวจชื่อและยืนยันเช็กชื่อ
        </p>
        <Action href={eventPath(slug, '/manage/athletes')}>จัดการนักกีฬาและ E-ID</Action>
      </div>
      {readOnly && (
        <Notice kind="warning">
          {activeMatch?.matchStatus === 'cancelled'
            ? 'แมตช์นี้ยกเลิกแล้ว ไม่สามารถเช็กชื่อได้'
            : 'งานนี้เปิดให้อ่านข้อมูลอย่างเดียว'}
        </Notice>
      )}
      {feedback && <Notice kind="success">{feedback}</Notice>}

      <TableCard className="p-5">
        <div className="grid content-start gap-3">
          <FormField label="เลือกแมตช์ที่ต้องการเช็กชื่อ">
            <Select
              value={matchId}
              disabled={verifyQrMutation.isPending || confirmMutation.isPending}
              onChange={(e) => {
                setMatchId(e.target.value);
                setVerified(null);
                setQrToken('');
                verifyQrMutation.reset();
                confirmMutation.reset();
                setFeedback('');
                setManual(undefined);
                setSearch('');
                setStatus('');
              }}
            >
              {data.matches.map((m) => (
                <option key={m.id} value={m.id}>
                  {data.divisions.find((division) => division.id === m.divisionId)?.name} ·{' '}
                  {m.round} · #{m.matchNumber ?? m.id} ·{' '}
                  {m.rankedEntries
                    ? `รอบจัดอันดับ ${m.rankedEntries.length} รายการ`
                    : `${teamName(m.homeId)} — ${teamName(m.awayId)}`}{' '}
                  ·{' '}
                  {m.startsAt
                    ? `${dateLabel(m.startsAt)} ${timeLabel(m.startsAt)}`
                    : 'ยังไม่กำหนดเวลา'}
                </option>
              ))}
            </Select>
          </FormField>
          {activeMatch && (
            <p className="text-sm text-muted-foreground">
              {data.divisions.find((d) => d.id === activeMatch.divisionId)?.name} ·{' '}
              {data.venues.find((v) => v.id === activeMatch.venueId)?.name ?? 'ยังไม่ระบุสนาม'} ·{' '}
              {matchStatusLabels[activeMatch.matchStatus]}
            </p>
          )}

          {!readOnly && (
            <form
              className="grid content-start gap-3 border-t border-border pt-4"
              onSubmit={handleVerify}
            >
              <h2 className="text-base font-bold text-foreground">
                ตรวจสอบและเช็กชื่อด้วย Digital E-ID QR
              </h2>
              {!busy && !verified && !manual && <QrCamera key={matchId} onScan={verify} />}
              {verifyQrMutation.isError && <QrError error={verifyQrMutation.error} />}
              {confirmMutation.isError && <ErrorNotice error={confirmMutation.error} />}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="min-w-0 flex-1">
                  <FormField label="วางโทเคนจาก QR Digital E-ID">
                    <Input
                      placeholder="วางรหัสจากบัตร E-ID ของนักกีฬา"
                      minLength={10}
                      maxLength={2048}
                      autoComplete="off"
                      spellCheck={false}
                      value={qrToken}
                      disabled={verifyQrMutation.isPending || confirmMutation.isPending}
                      onChange={(e) => {
                        setQrToken(e.target.value);
                        setVerified(null);
                        verifyQrMutation.reset();
                        confirmMutation.reset();
                      }}
                    />
                  </FormField>
                </div>
                <Button
                  primary
                  type="submit"
                  disabled={
                    qrToken.trim().length < 10 ||
                    qrToken.trim().length > 2048 ||
                    verifyQrMutation.isPending ||
                    confirmMutation.isPending
                  }
                >
                  <QrCode size={16} aria-hidden="true" />
                  {verifyQrMutation.isPending ? 'กำลังตรวจสอบ…' : 'ตรวจสิทธิ์ E-ID'}
                </Button>
              </div>
            </form>
          )}

          {verified && (
            <div className="rounded-xl border border-border bg-muted/20 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <strong className="text-sm font-semibold text-foreground">
                  {verified.athlete.fullName} ({verified.athlete.studentCode})
                </strong>
                <StatusDotBadge status={verified.alreadyCheckedIn ? 'finished' : 'live'}>
                  {verified.alreadyCheckedIn ? 'เช็กชื่อไปแล้ว' : 'มีสิทธิ์ลงแข่งขัน'}
                </StatusDotBadge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">ทีม: {verified.athlete.teamName}</p>
              {!verified.alreadyCheckedIn && !readOnly && (
                <div className="mt-3">
                  <Button
                    primary
                    disabled={confirmMutation.isPending || verifyQrMutation.isPending}
                    onClick={() => confirmCheckin({ method: 'qr', token: qrToken.trim() })}
                  >
                    <CheckCircle2 size={16} aria-hidden="true" />
                    ยืนยันเช็กชื่อด้วย QR
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </TableCard>
      {roster && !rosterQuery.isError && (
        <StatStrip
          label="ภาพรวมการเช็กชื่อแมตช์นี้"
          items={[
            {
              key: 'eligible',
              label: 'รายชื่อในแมตช์',
              value: roster.entries.reduce((sum, e) => sum + e.eligibleCount, 0),
              icon: UserCheck,
              caption: 'จากรายการสมัครที่เข้าร่วมแมตช์',
            },
            {
              key: 'checked',
              label: 'เช็กชื่อแล้ว',
              value: roster.entries.reduce((sum, e) => sum + e.checkedInCount, 0),
              icon: CheckCircle2,
              tone: 'live',
              caption: 'บันทึกโดยระบบแล้ว',
            },
          ]}
        />
      )}

      <TableCard>
        <div className="border-b border-border px-5 py-3.5">
          <h2 className="text-base font-bold text-foreground">รายชื่อผู้มีสิทธิ์ลงแข่งขัน (Match Roster)</h2>
        </div>
        <div className="grid content-start gap-3 p-5">
          <div className="flex flex-wrap gap-3">
            <SearchField
              label="ค้นหานักกีฬาในแมตช์"
              placeholder="ชื่อ-นามสกุล หรือรหัสนักกีฬา"
              value={search}
              onChange={setSearch}
            />
            <Select
              aria-label="กรองสถานะเช็กชื่อ"
              className="w-auto min-w-[160px]"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">ทุกสถานะ</option>
              <option value="pending">ยังไม่เช็กชื่อ</option>
              <option value="done">เช็กชื่อแล้ว</option>
            </Select>
            {(search || status) && (
              <Button
                onClick={() => {
                  setSearch('');
                  setStatus('');
                }}
              >
                ล้างตัวกรอง
              </Button>
            )}
          </div>
          {rosterQuery.isPending && <Notice>กำลังโหลดรายชื่อนักกีฬาประจำแมตช์…</Notice>}
          {rosterQuery.isError && (
            <>
              <ErrorNotice error={rosterQuery.error} />
              <Button onClick={() => void rosterQuery.refetch()}>โหลดรายชื่ออีกครั้ง</Button>
            </>
          )}
          {roster &&
            !rosterQuery.isError &&
            !roster.entries.some((e) => e.athletes.some(visible)) &&
            (search || status) && (
              <EmptyPanel
                icon={UserCheck}
                title="ไม่พบนักกีฬาตามตัวกรอง"
                description="ลองเปลี่ยนคำค้นหาหรือสถานะเช็กชื่อ"
              />
            )}

          {roster &&
            !rosterQuery.isError &&
            (roster.entries.length ? (
              roster.entries.map((entry) => (
                <div
                  key={entry.entryId}
                  className="overflow-hidden rounded-xl border border-border"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/30 px-4 py-3">
                    <h3 className="text-sm font-bold text-foreground">
                      ช่อง {entry.slot}: {entry.teamName}
                    </h3>
                    <StatusDotBadge status="finished">
                      เช็กชื่อแล้ว {entry.checkedInCount} / {entry.eligibleCount}
                    </StatusDotBadge>
                  </div>
                  {entry.athletes.length ? (
                    <ul className="divide-y divide-border">
                      {entry.athletes.filter(visible).map((athlete) => (
                        <li
                          key={athlete.athleteId}
                          className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <strong className="text-sm font-semibold text-foreground">
                              {athlete.fullName}
                            </strong>
                            <span className="text-xs text-muted-foreground">
                              ({athlete.studentCode})
                            </span>
                            <StatusDotBadge status={athlete.checkedIn ? 'live' : 'neutral'}>
                              {athlete.checkedIn
                                ? `เช็กชื่อแล้ว ${athlete.checkedInAt ? timeLabel(athlete.checkedInAt) : ''}`
                                : 'ยังไม่เช็กชื่อ'}
                            </StatusDotBadge>
                            {!athlete.isVerified && (
                              <StatusDotBadge status="warning">ยังไม่รับรองนักกีฬา</StatusDotBadge>
                            )}
                          </div>
                          {!readOnly && !athlete.checkedIn && athlete.isVerified && (
                            <Button
                              disabled={confirmMutation.isPending || verifyQrMutation.isPending}
                              onClick={() => {
                                confirmMutation.reset();
                                setManual({
                                  id: athlete.athleteId,
                                  fullName: athlete.fullName,
                                  studentCode: athlete.studentCode,
                                  teamName: entry.teamName,
                                });
                              }}
                            >
                              <UserCheck size={15} aria-hidden="true" />
                              เช็กชื่อด้วยมือ
                            </Button>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="p-4">
                      <EmptyPanel icon={UserCheck} title="ยังไม่มีรายชื่อนักกีฬาที่ผูกกับรายการสมัครนี้" />
                    </div>
                  )}
                </div>
              ))
            ) : (
              <EmptyPanel
                icon={UserCheck}
                title="แมตช์นี้ยังไม่มีรายการสมัครทั้งสองฝั่ง"
                description="กำหนดทีมเหย้าและทีมเยือนในตารางแข่งขันก่อนเพื่อโหลดรายชื่อนักกีฬา"
              />
            ))}
        </div>
      </TableCard>
      {manual && !readOnly && (
        <Dialog title="ยืนยันเช็กชื่อด้วยมือ" closeDisabled={busy} onClose={() => setManual(undefined)}>
          <div className="grid gap-4">
            <p className="font-semibold">{manual.fullName}</p>
            <p>
              {manual.teamName} · {manual.studentCode}
            </p>
            <Notice>
              ตรวจตัวตนและแมตช์ที่เลือกให้ถูกต้องก่อนยืนยัน การเช็กชื่อด้วยมือบันทึกลงแมตช์เดียวกับการใช้ E-ID
            </Notice>
            {confirmMutation.isError && <ErrorNotice error={confirmMutation.error} />}
            <div className="flex flex-wrap gap-2">
              <Button
                primary
                disabled={busy}
                onClick={() => confirmCheckin({ method: 'manual', athleteId: manual.id })}
              >
                {busy ? 'กำลังบันทึก…' : 'ยืนยันเช็กชื่อ'}
              </Button>
              <Button disabled={busy} onClick={() => setManual(undefined)}>
                กลับไปตรวจรายชื่อ
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
