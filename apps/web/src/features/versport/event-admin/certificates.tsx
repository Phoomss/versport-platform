'use client';

import { ShadcnTextarea as Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';

import { useMutation, useQuery } from '@tanstack/react-query';
import { Award, Ban, Download, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import {
  tenantDownloadCertificateApi,
  tenantIssueCertificatesApi,
  tenantListCertificatesApi,
  tenantRevokeCertificateApi,
  type CertificateItemDto,
} from '../../../lib/api-event-admin-extended';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import type { ManagementData } from '../contracts';
import { EmptyPanel, StatusDotBadge, TableCard, TableFooter, TableToolbar } from '../control-ui';
import { Button, Dialog, FormField, Select } from '../primitives';
import { dateLabel, ErrorNotice, Notice } from '../ui';
import { isReadonly } from './shell';

export function CertificatesManagement({
  data,
  request,
}: {
  data: ManagementData;
  request: AuthorizedRequestFn;
}) {
  const slug = data.event.slug;
  const readOnly = isReadonly(data.event);
  const [issueDivisionId, setIssueDivisionId] = useState(data.divisions[0]?.id ?? '');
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
      page,
    ],
    queryFn: () =>
      request((token) =>
        tenantListCertificatesApi(token, slug, {
          ...(filterDivisionId ? { divisionId: filterDivisionId } : {}),
          ...(filterStatus ? { status: filterStatus } : {}),
          page,
          limit: 20,
        }),
      ),
  });

  const issueMutation = useMutation({
    mutationFn: () => request((token) => tenantIssueCertificatesApi(token, slug, issueDivisionId)),
    onSuccess: async (res) => {
      setFeedback(
        `ออกเกียรติบัตรใหม่ ${res.issuedCount} ฉบับ (ข้ามที่เคยออกแล้ว ${res.skippedExistingCount} ฉบับ) และส่งเข้าคิวสร้าง PDF แล้ว`,
      );
      await listQuery.refetch();
    },
  });

  const downloadMutation = useMutation({
    mutationFn: (certId: string) =>
      request((token) => tenantDownloadCertificateApi(token, slug, certId)),
    onSuccess: (res) => {
      window.open(res.downloadUrl, '_blank', 'noopener,noreferrer');
    },
  });

  const revokeMutation = useMutation({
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

  return (
    <div className="vs-stack">
      {feedback && <Notice kind="success">{feedback}</Notice>}
      {issueMutation.isError && <ErrorNotice error={issueMutation.error} />}
      {downloadMutation.isError && <ErrorNotice error={downloadMutation.error} />}

      {!readOnly && (
        <Card asChild className="p-4 sm:p-6">
          <section className="vs-card vs-stack">
            <h2>ออกเกียรติบัตรอิเล็กทรอนิกส์ (E-Certificate)</h2>
            <p className="vs-muted">
              ออกเกียรติบัตร PDF ฝังรหัสตรวจสอบย้อนกลับสำหรับทุกรายการที่ประกาศอันดับอย่างเป็นทางการแล้ว
            </p>
            <div className="vs-sa-filters">
              <FormField label="เลือกรุ่นการแข่งขัน">
                <Select
                  value={issueDivisionId}
                  onChange={(e) => setIssueDivisionId(e.target.value)}
                  disabled={!data.divisions.length}
                >
                  {!data.divisions.length && <option value="">ยังไม่มีรุ่นการแข่งขัน</option>}
                  {data.divisions.map((div) => (
                    <option key={div.id} value={div.id}>
                      {data.sports.find((s) => s.id === div.sportId)?.name} · {div.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <Button
                primary
                disabled={!issueDivisionId || issueMutation.isPending}
                onClick={() => issueMutation.mutate()}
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
            <option value="active">สถานะ: Active</option>
            <option value="revoked">สถานะ: Revoked</option>
          </Select>
        </TableToolbar>

        {listQuery.isPending && (
          <div className="p-5">
            <Notice>กำลังโหลดรายการเกียรติบัตร…</Notice>
          </div>
        )}
        {listQuery.isError && (
          <div className="p-5">
            <ErrorNotice error={listQuery.error} />
          </div>
        )}

        {result && (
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
                          {cert.status === 'active' ? 'Active' : 'Revoked'}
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
                      <a
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground shadow-xs transition-colors hover:bg-accent/70"
                        href={`/verify/${encodeURIComponent(cert.verifyCode)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ExternalLink size={15} aria-hidden="true" />
                        หน้าตรวจสอบ
                      </a>
                      {!readOnly && cert.status === 'active' && (
                        <Button
                          onClick={() => {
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
                  title="ยังไม่มีเกียรติบัตรที่ออกในงานนี้"
                  description="เลือกรุ่นการแข่งขันด้านบนแล้วกด ออกเกียรติบัตรทั้งรุ่น เพื่อสร้าง PDF อัตโนมัติ"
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

      {revokeTarget && (
        <Dialog
          title="ยืนยันเพิกถอนเกียรติบัตร"
          closeDisabled={revokeMutation.isPending}
          onClose={() => setRevokeTarget(null)}
        >
          <form
            className="vs-stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (revokeReason.trim().length < 5) return;
              revokeMutation.mutate({ id: revokeTarget.id, reason: revokeReason });
            }}
          >
            <p>
              รหัสตรวจสอบ: <strong>{revokeTarget.verifyCode}</strong>
            </p>
            {revokeMutation.isError && <ErrorNotice error={revokeMutation.error} />}
            <FormField label="เหตุผลในการเพิกถอน (บังคับอย่างน้อย 5 ตัวอักษร)">
              <Textarea
                rows={3}
                required
                minLength={5}
                maxLength={1000}
                value={revokeReason}
                onChange={(e) => setRevokeReason(e.target.value)}
              />
            </FormField>
            <div className="vs-actions">
              <Button
                primary
                type="submit"
                disabled={revokeMutation.isPending || revokeReason.trim().length < 5}
              >
                {revokeMutation.isPending ? 'กำลังเพิกถอน…' : 'ยืนยันเพิกถอน'}
              </Button>
              <Button onClick={() => setRevokeTarget(null)}>ยกเลิก</Button>
            </div>
          </form>
        </Dialog>
      )}
    </div>
  );
}
