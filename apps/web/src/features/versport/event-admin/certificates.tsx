'use client';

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
import { Button, Dialog, FormField, Select, StatusChip } from '../primitives';
import { dateLabel, Empty, ErrorNotice, Notice } from '../ui';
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
      )}

      <section className="vs-card vs-stack">
        <div className="vs-sa-filters">
          <FormField label="กรองตามรุ่นการแข่งขัน">
            <Select
              value={filterDivisionId}
              onChange={(e) => {
                setFilterDivisionId(e.target.value);
                setPage(1);
              }}
            >
              <option value="">ทุกรุ่น</option>
              {data.divisions.map((div) => (
                <option key={div.id} value={div.id}>
                  {div.name}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="สถานะเกียรติบัตร">
            <Select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value as '' | 'active' | 'revoked');
                setPage(1);
              }}
            >
              <option value="">ทุกสถานะ</option>
              <option value="active">ใช้งานได้ (Active)</option>
              <option value="revoked">เพิกถอนแล้ว (Revoked)</option>
            </Select>
          </FormField>
        </div>

        {listQuery.isPending && <Notice>กำลังโหลดรายการเกียรติบัตร…</Notice>}
        {listQuery.isError && <ErrorNotice error={listQuery.error} />}

        {result && (
          <>
            {result.items.length ? (
              <ul className="vs-audit-list">
                {result.items.map((cert) => (
                  <li key={cert.id} className="vs-audit-item">
                    <div className="vs-audit-head">
                      <div className="vs-audit-title">
                        <strong>{cert.athleteName ?? cert.teamName ?? cert.verifyCode}</strong>
                        <StatusChip status={cert.status === 'active' ? 'live' : 'danger'}>
                          {cert.status === 'active' ? 'Active' : 'Revoked'}
                        </StatusChip>
                        {cert.status === 'active' && (
                          <StatusChip status={cert.pdfReady ? 'finished' : 'warning'}>
                            {cert.pdfReady ? 'PDF พร้อมดาวน์โหลด' : 'กำลังสร้าง PDF'}
                          </StatusChip>
                        )}
                      </div>
                      <span className="vs-muted">ออกเมื่อ {dateLabel(cert.issuedAt)}</span>
                    </div>
                    <p className="vs-muted">
                      รหัสตรวจสอบ: <code>{cert.verifyCode}</code>
                      {cert.rank ? ` · อันดับที่ ${cert.rank}` : ''}
                      {cert.teamName ? ` · ${cert.teamName}` : ''}
                    </p>
                    {cert.revokedReason && (
                      <Notice kind="warning">เหตุผลที่เพิกถอน: {cert.revokedReason}</Notice>
                    )}
                    <div className="vs-actions">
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
                        className="vs-button"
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
              <Empty>ยังไม่มีเกียรติบัตรที่ออกในงานนี้</Empty>
            )}

            <nav className="vs-ea-pagination" aria-label="หน้ารายการเกียรติบัตร">
              <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                ก่อนหน้า
              </Button>
              <span role="status">
                หน้า {result.pagination.page} / {Math.max(1, result.pagination.totalPages)} ·{' '}
                {result.pagination.total} ฉบับ
              </span>
              <Button
                disabled={page >= Math.max(1, result.pagination.totalPages)}
                onClick={() => setPage(page + 1)}
              >
                ถัดไป
              </Button>
            </nav>
          </>
        )}
      </section>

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
              <textarea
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
