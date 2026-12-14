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
import { Button, FormField, Input, Select, StatusChip } from '../primitives';
import { Empty, ErrorNotice, Notice, timeLabel } from '../ui';
import { isReadonly } from './shell';

export function MatchCheckinManagement({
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

  const teamName = (id: string) =>
    data.teams.find((t) => t.id === id)?.name ?? 'รอคู่แข่งขัน';

  const rosterQuery = useQuery({
    queryKey: ['versport', 'private', 'manage', slug, 'roster', matchId],
    queryFn: () => request((token) => tenantGetMatchRosterApi(token, slug, matchId)),
    enabled: Boolean(matchId),
  });

  const verifyQrMutation = useMutation({
    mutationFn: () => request((token) => tenantVerifyCheckinQrApi(token, slug, matchId, qrToken)),
    onSuccess: (res) => {
      setVerified(res);
      setFeedback('');
    },
  });

  const confirmMutation = useMutation({
    mutationFn: (input: { method: 'qr' | 'manual'; token?: string; athleteId?: string }) =>
      request((token) => tenantConfirmCheckinApi(token, slug, matchId, input)),
    onSuccess: async (res) => {
      setVerified(null);
      setQrToken('');
      setFeedback(`เช็กชื่อ ${res.athlete.fullName} (${res.athlete.teamName}) สำเร็จแล้ว`);
      await rosterQuery.refetch();
    },
  });

  function handleVerify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!qrToken.trim() || !matchId) return;
    verifyQrMutation.mutate();
  }

  if (!data.matches.length) {
    return (
      <section className="vs-card">
        <Empty>ยังไม่มีแมตช์การแข่งขันในงานนี้</Empty>
      </section>
    );
  }

  const roster = rosterQuery.data;

  return (
    <div className="vs-stack">
      {feedback && <Notice kind="success">{feedback}</Notice>}

      <section className="vs-card vs-stack">
        <FormField label="เลือกแมตช์ที่ต้องการเช็กชื่อ">
          <Select
            value={matchId}
            onChange={(e) => {
              setMatchId(e.target.value);
              setVerified(null);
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
          <form className="vs-stack" onSubmit={handleVerify}>
            <h2>ตรวจสอบและเช็กชื่อด้วย Digital E-ID QR</h2>
            {verifyQrMutation.isError && <ErrorNotice error={verifyQrMutation.error} />}
            {confirmMutation.isError && <ErrorNotice error={confirmMutation.error} />}
            <div className="vs-sa-filters">
              <FormField label="วางโทเคนจาก QR Digital E-ID">
                <Input
                  placeholder="eyJhbGciOi..."
                  value={qrToken}
                  onChange={(e) => setQrToken(e.target.value)}
                />
              </FormField>
              <Button
                primary
                type="submit"
                disabled={!qrToken.trim() || verifyQrMutation.isPending}
              >
                <QrCode size={16} aria-hidden="true" />
                {verifyQrMutation.isPending ? 'กำลังตรวจสอบ…' : 'ตรวจสิทธิ์ E-ID'}
              </Button>
            </div>
          </form>
        )}

        {verified && (
          <div className="vs-card vs-stack">
            <div className="vs-audit-head">
              <strong>
                {verified.athlete.fullName} ({verified.athlete.studentCode})
              </strong>
              <StatusChip status={verified.alreadyCheckedIn ? 'finished' : 'live'}>
                {verified.alreadyCheckedIn ? 'เช็กชื่อไปแล้ว' : 'มีสิทธิ์ลงแข่งขัน'}
              </StatusChip>
            </div>
            <p className="vs-muted">ทีม: {verified.athlete.teamName}</p>
            {!verified.alreadyCheckedIn && !readOnly && (
              <Button
                primary
                disabled={confirmMutation.isPending}
                onClick={() => confirmMutation.mutate({ method: 'qr', token: qrToken })}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                ยืนยันเช็กชื่อด้วย QR
              </Button>
            )}
          </div>
        )}
      </section>

      <section className="vs-card vs-stack">
        <h2>รายชื่อผู้มีสิทธิ์ลงแข่งขัน (Match Roster)</h2>
        {rosterQuery.isPending && <Notice>กำลังโหลดรายชื่อนักกีฬาประจำแมตช์…</Notice>}
        {rosterQuery.isError && <ErrorNotice error={rosterQuery.error} />}

        {roster &&
          (roster.entries.length ? (
            roster.entries.map((entry) => (
              <div key={entry.entryId} className="vs-stack">
                <div className="vs-section-head">
                  <h3>
                    ช่อง {entry.slot}: {entry.teamName}
                  </h3>
                  <StatusChip status="finished">
                    เช็กชื่อแล้ว {entry.checkedInCount} / {entry.eligibleCount}
                  </StatusChip>
                </div>
                {entry.athletes.length ? (
                  <ul className="vs-audit-list">
                    {entry.athletes.map((athlete) => (
                      <li key={athlete.athleteId} className="vs-audit-item">
                        <div className="vs-audit-head">
                          <div className="vs-audit-title">
                            <strong>{athlete.fullName}</strong>
                            <span className="vs-muted">({athlete.studentCode})</span>
                            <StatusChip status={athlete.checkedIn ? 'live' : 'neutral'}>
                              {athlete.checkedIn
                                ? `เช็กชื่อแล้ว ${athlete.checkedInAt ? timeLabel(athlete.checkedInAt) : ''}`
                                : 'ยังไม่เช็กชื่อ'}
                            </StatusChip>
                          </div>
                          {!readOnly && !athlete.checkedIn && athlete.isVerified && (
                            <Button
                              disabled={confirmMutation.isPending}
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
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <Empty>ยังไม่มีรายชื่อนักกีฬาที่ผูกกับรายการสมัครนี้</Empty>
                )}
              </div>
            ))
          ) : (
            <Empty>แมตช์นี้ยังไม่มีรายการสมัครทั้งสองฝั่ง</Empty>
          ))}
      </section>
    </div>
  );
}
