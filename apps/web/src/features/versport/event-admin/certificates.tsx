'use client';

import { ShadcnTextarea as Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

import { useMutation, useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Award, Ban, Download } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  tenantDownloadCertificateApi,
  tenantIssueCertificatesApi,
  tenantListCertificatesApi,
  tenantRevokeCertificateApi,
  type CertificateItemDto,
} from '../../../lib/api-event-admin-extended';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import { AdapterError, type ManagementData } from '../contracts';
import { EmptyPanel, StatusDotBadge, TableCard, TableFooter, TableToolbar } from '../control-ui';
import { Button, Dialog, FormField, Select } from '../primitives';
import { Action, dateLabel, ErrorNotice, Notice } from '../ui';
import { eventPath } from '../routes';
import { isReadonly } from './shell';

export function CertificatesManagement(props: {
  data: ManagementData;
  request: AuthorizedRequestFn;
}) {
  return <CertificatesWorkspace key={props.data.event.slug} {...props} />;
}

function CertificatesWorkspace({
  data,
  request,
}: {
  data: ManagementData;
  request: AuthorizedRequestFn;
}) {
  const slug = data.event.slug;
  const readOnly = isReadonly(data.event);
  const [issueDivisionId, setIssueDivisionId] = useState('');
  const [issueConfirm, setIssueConfirm] = useState(false);
  const [filterTeamId, setFilterTeamId] = useState('');
  const [download, setDownload] = useState<{ id: string; url: string; expiresAt: number }>();
  const [now, setNow] = useState(Date.now());
  const writeLock = useRef(false);
  useEffect(() => {
    if (!download) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [download]);
  const [filterDivisionId, setFilterDivisionId] = useState('');
  const [filterStatus, setFilterStatus] = useState<'' | 'active' | 'revoked'>('');
  const [page, setPage] = useState(1);
  const [revokeTarget, setRevokeTarget] = useState<CertificateItemDto | null>(null);
  const [revokeReason, setRevokeReason] = useState('');
  const [feedback, setFeedback] = useState('');

  const listQuery = useQuery({
    queryKey: [
      'versport',
      'private',
      'manage',
      slug,
      'certificates',
      filterDivisionId,
      filterStatus,
      filterTeamId,
      page,
    ],
    queryFn: () =>
      request((token) =>
        tenantListCertificatesApi(token, slug, {
          ...(filterDivisionId ? { divisionId: filterDivisionId } : {}),
          ...(filterStatus ? { status: filterStatus } : {}),
          ...(filterTeamId ? { teamId: filterTeamId } : {}),
          page,
          limit: 20,
        }),
      ),
  });

  const issueMutation = useMutation({
    retry: false,
    onSettled: () => {
      writeLock.current = false;
    },
    mutationFn: () => request((token) => tenantIssueCertificatesApi(token, slug, issueDivisionId)),
    onSuccess: async (res) => {
      setIssueConfirm(false);
      setFeedback(
        res.issuedCount > 0
          ? `ออกเกียรติบัตรใหม่ ${res.issuedCount} ฉบับ (ข้ามที่เคยออกแล้ว ${res.skippedExistingCount} ฉบับ) และส่งเข้าคิวสร้าง PDF แล้ว`
          : `ไม่มีเกียรติบัตรฉบับใหม่ ข้ามฉบับที่ยังใช้งานอยู่ ${res.skippedExistingCount} ฉบับ`,
      );
      await listQuery.refetch();
    },
  });

  const downloadMutation = useMutation({
    retry: false,
    mutationFn: async (certId: string) => {
      const result = await request((token) => tenantDownloadCertificateApi(token, slug, certId));
      const url = new URL(result.downloadUrl);
      if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password)
        throw new AdapterError('VALIDATION', 'ลิงก์ดาวน์โหลดไม่ถูกต้อง กรุณาขอลิงก์ใหม่');
      return result;
    },
    onSuccess: (res) => {
      const url = new URL(res.downloadUrl);
      if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return;
      const time = Date.now();
      setNow(time);
      setDownload({
        id: res.certificateId,
        url: url.href,
        expiresAt: time + res.expiresInSeconds * 1000,
      });
    },
  });

  const revokeMutation = useMutation({
    retry: false,
    onSettled: () => {
      writeLock.current = false;
    },
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      request((token) => tenantRevokeCertificateApi(token, slug, id, reason)),
    onSuccess: async () => {
      setRevokeTarget(null);
      setRevokeReason('');
      setFeedback('เพิกถอนเกียรติบัตรเรียบร้อยแล้ว');
      await listQuery.refetch();
    },
  });

  const result = listQuery.data;
  const busy = issueMutation.isPending || revokeMutation.isPending;
  const activeDivision = data.divisions.find((div) => div.id === issueDivisionId);

  return (
    <div className="grid content-start gap-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted-foreground">
          เลือกรุ่น → ตรวจเงื่อนไข → ยืนยันออกเกียรติบัตร → รอ PDF พร้อม แล้วดาวน์โหลดเอกสาร
        </p>
        <Action href={eventPath(slug, '/manage/placements')}>ตรวจอันดับรางวัล</Action>
      </div>
      {readOnly && <Notice kind="warning">งานนี้เปิดให้อ่านและดาวน์โหลดเอกสารที่พร้อมแล้วเท่านั้น</Notice>}
      {feedback && <Notice kind="success">{feedback}</Notice>}
      <Notice>
        หน้าตรวจสอบเกียรติบัตรสาธารณะยังไม่เปิดให้บริการ สามารถดูรหัสตรวจสอบและดาวน์โหลด PDF ที่พร้อมแล้วจากหน้านี้
      </Notice>
      {issueMutation.isError && <ErrorNotice error={issueMutation.error} />}
      {downloadMutation.isError && <ErrorNotice error={downloadMutation.error} />}

      {!readOnly && (
        <Card asChild className="p-4 sm:p-6">
          <section className="grid content-start gap-3 [overflow-wrap:anywhere]">
            <h2>ออกเกียรติบัตรอิเล็กทรอนิกส์ (E-Certificate)</h2>
            <p className="text-sm text-muted-foreground">
              ต้องบันทึกอันดับรางวัล มีผลทางการครบ ไม่มีข้อพิพาทที่ยังเปิด และมีนักกีฬาในรายการสมัครที่ได้รับรางวัล
              ระบบจะตรวจข้อมูลล่าสุดก่อนออกเอกสารและข้ามฉบับที่ยังใช้งานอยู่
            </p>
            <div className="flex flex-wrap items-end gap-3">
              <FormField label="เลือกรุ่นการแข่งขัน">
                <Select
                  value={issueDivisionId}
                  onChange={(e) => setIssueDivisionId(e.target.value)}
                  disabled={!data.divisions.length || busy}
                >
                  <option value="">
                    {data.divisions.length ? 'เลือกรุ่นที่ต้องการออกเกียรติบัตร' : 'ยังไม่มีรุ่นการแข่งขัน'}
                  </option>
                  {data.divisions.map((div) => (
                    <option key={div.id} value={div.id}>
                      {data.sports.find((s) => s.id === div.sportId)?.name} · {div.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <Button
                primary
                disabled={!issueDivisionId || busy}
                onClick={() => {
                  issueMutation.reset();
                  setIssueConfirm(true);
                }}
              >
                <Award size={17} aria-hidden="true" />
                {issueMutation.isPending ? 'กำลังออกเกียรติบัตร…' : 'ออกเกียรติบัตรทั้งรุ่น'}
              </Button>
            </div>
          </section>
        </Card>
      )}

      <TableCard>
        <TableToolbar countText={result ? `แสดง ${result.pagination.total} ฉบับ` : undefined}>
          <Button disabled={listQuery.isFetching || busy} onClick={() => void listQuery.refetch()}>
            อัปเดตรายการและสถานะ PDF
          </Button>
          <Select
            aria-label="กรองตามรุ่นการแข่งขัน"
            className="w-auto min-w-[175px]"
            value={filterDivisionId}
            onChange={(e) => {
              setFilterDivisionId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">รุ่นการแข่งขัน: ทั้งหมด</option>
            {data.divisions.map((div) => (
              <option key={div.id} value={div.id}>
                {div.name}
              </option>
            ))}
          </Select>
          <Select
            aria-label="สถานะเกียรติบัตร"
            className="w-auto min-w-[165px]"
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value as '' | 'active' | 'revoked');
              setPage(1);
            }}
          >
            <option value="">สถานะ: ทั้งหมด</option>
            <option value="active">สถานะ: ใช้งานอยู่</option>
            <option value="revoked">สถานะ: เพิกถอนแล้ว</option>
          </Select>
          <Select
            aria-label="กรองทีมเจ้าของเกียรติบัตร"
            className="w-auto min-w-[160px]"
            value={filterTeamId}
            onChange={(e) => {
              setFilterTeamId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">ทุกทีม</option>
            {data.teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </Select>
          {(filterDivisionId || filterStatus || filterTeamId) && (
            <Button
              onClick={() => {
                setFilterDivisionId('');
                setFilterStatus('');
                setFilterTeamId('');
                setPage(1);
              }}
            >
              ล้างตัวกรอง
            </Button>
          )}
        </TableToolbar>

        {listQuery.isPending && (
          <div className="p-5">
            <Notice>กำลังโหลดรายการเกียรติบัตร…</Notice>
          </div>
        )}
        {listQuery.isError && (
          <div className="p-5">
            <ErrorNotice error={listQuery.error} />
            <Button onClick={() => void listQuery.refetch()}>โหลดรายการอีกครั้ง</Button>
          </div>
        )}

        {result && !listQuery.isError && (
          <>
            {result.items.length ? (
              <ul className="divide-y divide-border">
                {result.items.map((cert) => (
                  <li
                    key={cert.id}
                    className="grid gap-2 px-5 py-4 transition-colors hover:bg-muted/20"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="text-sm font-semibold text-foreground">
                          {cert.athleteName ?? cert.teamName ?? cert.verifyCode}
                        </strong>
                        <StatusDotBadge status={cert.status === 'active' ? 'live' : 'danger'}>
                          {cert.status === 'active' ? 'ใช้งานอยู่' : 'เพิกถอนแล้ว'}
                        </StatusDotBadge>
                        {cert.status === 'active' && (
                          <StatusDotBadge status={cert.pdfReady ? 'finished' : 'warning'}>
                            {cert.pdfReady ? 'PDF พร้อมดาวน์โหลด' : 'กำลังสร้าง PDF'}
                          </StatusDotBadge>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        ออกเมื่อ {dateLabel(cert.issuedAt)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      รหัสตรวจสอบ: <code>{cert.verifyCode}</code>
                      {cert.rank ? ` · อันดับที่ ${cert.rank}` : ''}
                      {cert.teamName ? ` · ${cert.teamName}` : ''}
                    </p>
                    {cert.revokedReason && (
                      <Notice kind="warning">เหตุผลที่เพิกถอน: {cert.revokedReason}</Notice>
                    )}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {cert.verifyCode && (
                        <Link
                          prefetch={false}
                          className="inline-flex min-h-11 items-center px-2 underline"
                          href={`/verify/${encodeURIComponent(cert.verifyCode)}`}
                        >
                          ตรวจสอบเกียรติบัตร
                        </Link>
                      )}
                      {cert.status === 'active' && (
                        <Button
                          primary
                          disabled={!cert.pdfReady || downloadMutation.isPending}
                          onClick={() => downloadMutation.mutate(cert.id)}
                        >
                          <Download size={16} aria-hidden="true" />
                          ดาวน์โหลด PDF
                        </Button>
                      )}

                      {!readOnly && cert.status === 'active' && (
                        <Button
                          onClick={() => {
                            revokeMutation.reset();
                            setRevokeTarget(cert);
                            setRevokeReason('');
                          }}
                        >
                          <Ban size={15} aria-hidden="true" />
                          เพิกถอน
                        </Button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-5">
                <EmptyPanel
                  icon={Award}
                  title={
                    filterDivisionId || filterStatus || filterTeamId
                      ? 'ไม่พบเกียรติบัตรตามตัวกรอง'
                      : 'ยังไม่มีเกียรติบัตรที่ออกในงานนี้'
                  }
                  description={
                    readOnly
                      ? 'งานนี้เปิดให้อ่านข้อมูลอย่างเดียว'
                      : 'ตรวจอันดับรางวัลแล้วเลือกรุ่นที่ต้องการออกเกียรติบัตรด้านบน'
                  }
                />
              </div>
            )}

            <TableFooter
              page={result.pagination.page}
              totalPages={result.pagination.totalPages}
              totalItems={result.pagination.total}
              unit="ฉบับ"
              onPrev={() => setPage(page - 1)}
              onNext={() => setPage(page + 1)}
            />
          </>
        )}
      </TableCard>

      {revokeTarget && !readOnly && (
        <Dialog
          title="ยืนยันเพิกถอนเกียรติบัตร"
          closeDisabled={revokeMutation.isPending}
          onClose={() => setRevokeTarget(null)}
        >
          <form
            className="grid content-start gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (readOnly || writeLock.current || busy || revokeReason.trim().length < 5) return;
              writeLock.current = true;
              revokeMutation.mutate({ id: revokeTarget.id, reason: revokeReason.trim() });
            }}
          >
            <p>
              รหัสตรวจสอบ: <strong>{revokeTarget.verifyCode}</strong>
            </p>
            <p className="font-semibold">{revokeTarget.athleteName ?? revokeTarget.teamName}</p>
            <Notice kind="warning">
              เอกสารจะมีสถานะเพิกถอนในระบบ และไม่สามารถขอลิงก์ดาวน์โหลดใหม่ได้ โปรดตรวจผู้รับและเหตุผลก่อนยืนยัน
            </Notice>
            {revokeMutation.isError && <ErrorNotice error={revokeMutation.error} />}
            <FormField label="เหตุผลในการเพิกถอน (บังคับอย่างน้อย 5 ตัวอักษร)">
              <Textarea
                rows={3}
                required
                minLength={5}
                maxLength={1000}
                value={revokeReason}
                disabled={busy}
                onChange={(e) => setRevokeReason(e.target.value)}
              />
            </FormField>
            <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
              <Button
                primary
                type="submit"
                disabled={revokeMutation.isPending || revokeReason.trim().length < 5}
              >
                {revokeMutation.isPending ? 'กำลังเพิกถอน…' : 'ยืนยันเพิกถอน'}
              </Button>
              <Button disabled={busy} onClick={() => setRevokeTarget(null)}>
                ยกเลิก
              </Button>
            </div>
          </form>
        </Dialog>
      )}
      {issueConfirm && activeDivision && !readOnly && (
        <Dialog
          title="ยืนยันออกเกียรติบัตรทั้งรุ่น"
          closeDisabled={busy}
          onClose={() => setIssueConfirm(false)}
        >
          <div className="grid gap-4">
            <p className="font-semibold">
              {data.sports.find((sport) => sport.id === activeDivision.sportId)?.name} ·{' '}
              {activeDivision.name}
            </p>
            <Notice>
              ออกเอกสารให้นักกีฬาในรายการสมัครที่ได้รับอันดับรางวัล ระบบจะข้ามฉบับที่ยังใช้งานอยู่ และส่งฉบับใหม่เข้าคิวสร้าง
              PDF
            </Notice>
            {issueMutation.isError && <ErrorNotice error={issueMutation.error} />}
            <div className="flex flex-wrap gap-2">
              <Button
                primary
                disabled={busy}
                onClick={() => {
                  if (!writeLock.current && !busy && !readOnly) {
                    writeLock.current = true;
                    issueMutation.mutate();
                  }
                }}
              >
                {busy ? 'กำลังออกเกียรติบัตร…' : 'ยืนยันออกเกียรติบัตร'}
              </Button>
              <Button disabled={busy} onClick={() => setIssueConfirm(false)}>
                กลับไปตรวจรุ่น
              </Button>
            </div>
          </div>
        </Dialog>
      )}
      {download && (
        <Dialog title="ดาวน์โหลดเกียรติบัตร PDF" onClose={() => setDownload(undefined)}>
          <div className="grid gap-4">
            <Notice>ลิงก์นี้ใช้ได้ชั่วคราว กรุณาเก็บเอกสารไว้กับผู้รับ</Notice>
            {now < download.expiresAt ? (
              <a
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-4 font-semibold text-primary-foreground"
                href={download.url}
                target="_blank"
                rel="noreferrer"
              >
                เปิด PDF เพื่อดาวน์โหลด
              </a>
            ) : (
              <Notice kind="warning">ลิงก์หมดอายุแล้ว กรุณาขอลิงก์ใหม่</Notice>
            )}
            <Button
              disabled={downloadMutation.isPending}
              onClick={() => downloadMutation.mutate(download.id)}
            >
              ขอลิงก์ใหม่
            </Button>
            {downloadMutation.isError && <ErrorNotice error={downloadMutation.error} />}
          </div>
        </Dialog>
      )}
    </div>
  );
}
