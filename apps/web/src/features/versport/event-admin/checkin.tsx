'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCircle2, QrCode, UserCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  tenantConfirmCheckinApi,
  tenantGetMatchRosterApi,
  tenantVerifyCheckinQrApi,
  type VerifiedQrResultDto,
} from '../../../lib/api-event-admin-extended';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import type { ManagementData } from '../contracts';
import { EmptyPanel, StatusDotBadge, TableCard } from '../control-ui';
import { Button, FormField, Input, Select } from '../primitives';
import { ErrorNotice, Notice, timeLabel } from '../ui';
import { isReadonly } from './shell';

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
  const readOnly = isReadonly(data.event);
  const [matchId, setMatchId] = useState(data.matches[0]?.id ?? '');
  const [qrToken, setQrToken] = useState('');
  const [verified, setVerified] = useState<VerifiedQrResultDto | null>(null);
  const [feedback, setFeedback] = useState('');

  const teamName = (id: string) => data.teams.find((t) => t.id === id)?.name ?? 'รอคู่แข่งขัน';

  const rosterQuery = useQuery({
    queryKey: ['versport', 'private', 'manage', slug, 'roster', matchId],
    queryFn: () => request((token) => tenantGetMatchRosterApi(token, slug, matchId)),
    enabled: Boolean(matchId),
  });

  const verifyQrMutation = useMutation({
    mutationFn: () =>
      request((token) => tenantVerifyCheckinQrApi(token, slug, matchId, qrToken.trim())),
    retry: false,
    onSuccess: (res) => {
      setVerified(res);
      setFeedback('');
    },
  });

  const confirmMutation = useMutation({
    mutationFn: (input: { method: 'qr' | 'manual'; token?: string; athleteId?: string }) =>
      request((token) => tenantConfirmCheckinApi(token, slug, matchId, input)),
    retry: false,
    onSuccess: async (res) => {
      setVerified(null);
      setQrToken('');
      setFeedback(`เช็กชื่อ ${res.athlete.fullName} (${res.athlete.teamName}) สำเร็จแล้ว`);
      await rosterQuery.refetch();
    },
  });

  function handleVerify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (
      readOnly ||
      !qrToken.trim() ||
      !matchId ||
      verifyQrMutation.isPending ||
      confirmMutation.isPending
    )
      return;
    setVerified(null);
    verifyQrMutation.mutate();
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

  return (
    <div className="vs-stack">
      {feedback && <Notice kind="success">{feedback}</Notice>}

      <TableCard className="p-5">
        <div className="vs-stack">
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
              }}
            >
              {data.matches.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.round} · {teamName(m.homeId)} — {teamName(m.awayId)}
                </option>
              ))}
            </Select>
          </FormField>

          {!readOnly && (
            <form className="vs-stack border-t border-border pt-4" onSubmit={handleVerify}>
              <h2 className="text-base font-bold text-foreground">
                ตรวจสอบและเช็กชื่อด้วย Digital E-ID QR
              </h2>
              {verifyQrMutation.isError && <ErrorNotice error={verifyQrMutation.error} />}
              {confirmMutation.isError && <ErrorNotice error={confirmMutation.error} />}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="min-w-0 flex-1">
                  <FormField label="วางโทเคนจาก QR Digital E-ID">
                    <Input
                      placeholder="eyJhbGciOi..."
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
                    !qrToken.trim() || verifyQrMutation.isPending || confirmMutation.isPending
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
                    onClick={() => confirmMutation.mutate({ method: 'qr', token: qrToken.trim() })}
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

      <TableCard>
        <div className="border-b border-border px-5 py-3.5">
          <h2 className="text-base font-bold text-foreground">รายชื่อผู้มีสิทธิ์ลงแข่งขัน (Match Roster)</h2>
        </div>
        <div className="vs-stack p-5">
          {rosterQuery.isPending && <Notice>กำลังโหลดรายชื่อนักกีฬาประจำแมตช์…</Notice>}
          {rosterQuery.isError && <ErrorNotice error={rosterQuery.error} />}

          {roster &&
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
                      {entry.athletes.map((athlete) => (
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
                          </div>
                          {!readOnly && !athlete.checkedIn && athlete.isVerified && (
                            <Button
                              disabled={confirmMutation.isPending || verifyQrMutation.isPending}
                              onClick={() =>
                                confirmMutation.mutate({
                                  method: 'manual',
                                  athleteId: athlete.athleteId,
                                })
                              }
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
    </div>
  );
}
