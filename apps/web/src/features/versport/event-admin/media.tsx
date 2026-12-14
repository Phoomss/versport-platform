'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { Trash2, Upload } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  tenantDeleteMediaApi,
  tenantListMediaApi,
  tenantUploadMediaApi,
} from '../../../lib/api-event-admin-extended';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import type { ManagementData } from '../contracts';
import { Button, FormField, Input, Select } from '../primitives';
import { dateLabel, Empty, ErrorNotice, Notice } from '../ui';
import { isReadonly } from './shell';

export function MediaGalleryManagement({
  data,
  request,
}: {
  data: ManagementData;
  request: AuthorizedRequestFn;
}) {
  const slug = data.event.slug;
  const readOnly = isReadonly(data.event);
  const [page, setPage] = useState(1);
  const [caption, setCaption] = useState('');
  const [newsId, setNewsId] = useState('');
  const [matchId, setMatchId] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [feedback, setFeedback] = useState('');

  const mediaQuery = useQuery({
    queryKey: ['versport', 'private', 'manage', slug, 'media', page],
    queryFn: () => request((token) => tenantListMediaApi(token, slug, { page, limit: 24 })),
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!selectedFile) throw new Error('กรุณาเลือกไฟล์รูปภาพ');
      return request((token) =>
        tenantUploadMediaApi(token, slug, {
          file: selectedFile,
          caption: caption.trim() || undefined,
          newsId: newsId || undefined,
          matchId: matchId || undefined,
        }),
      );
    },
    onSuccess: async () => {
      setCaption('');
      setNewsId('');
      setMatchId('');
      setSelectedFile(null);
      setFeedback('อัปโหลดภาพเข้าคลังสื่อเรียบร้อยแล้ว');
      await mediaQuery.refetch();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (mediaId: string) => request((token) => tenantDeleteMediaApi(token, slug, mediaId)),
    onSuccess: async () => {
      setFeedback('นำภาพออกจากคลังสื่อแล้ว');
      await mediaQuery.refetch();
    },
  });

  function handleUpload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selectedFile || uploadMutation.isPending) return;
    uploadMutation.mutate();
  }

  const result = mediaQuery.data;

  return (
    <div className="vs-stack">
      {feedback && <Notice kind="success">{feedback}</Notice>}

      {!readOnly && (
        <form className="vs-card vs-stack" onSubmit={handleUpload}>
          <h2>อัปโหลดภาพเข้าคลังสื่อ (Media Gallery)</h2>
          {uploadMutation.isError && <ErrorNotice error={uploadMutation.error} />}
          <div className="vs-form-grid vs-ea-form-grid">
            <FormField label="เลือกไฟล์รูปภาพ (PNG / JPEG / WebP)">
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                required
                onChange={(e) => setSelectedFile(e.currentTarget.files?.[0] ?? null)}
              />
            </FormField>
            <FormField label="คำบรรยายภาพ (ไม่บังคับ)">
              <Input
                maxLength={500}
                placeholder="เช่น พิธีเปิดการแข่งขันฟุตบอล"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
            </FormField>
            <FormField label="ผูกกับข่าวสาร (ไม่บังคับ)">
              <Select value={newsId} onChange={(e) => setNewsId(e.target.value)}>
                <option value="">ไม่ผูกกับข่าว</option>
                {data.news.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="ผูกกับแมตช์ (ไม่บังคับ)">
              <Select value={matchId} onChange={(e) => setMatchId(e.target.value)}>
                <option value="">ไม่ผูกกับแมตช์</option>
                {data.matches.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.round} · #{m.matchNumber ?? m.id.slice(0, 6)}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
          <div className="vs-actions vs-ea-actions">
            <Button primary type="submit" disabled={!selectedFile || uploadMutation.isPending}>
              <Upload size={16} aria-hidden="true" />
              {uploadMutation.isPending ? 'กำลังอัปโหลด…' : 'อัปโหลดภาพ'}
            </Button>
          </div>
        </form>
      )}

      <section className="vs-card vs-stack">
        <h2>ภาพในคลังสื่อ</h2>
        {mediaQuery.isPending && <Notice>กำลังโหลดคลังสื่อ…</Notice>}
        {mediaQuery.isError && <ErrorNotice error={mediaQuery.error} />}
        {deleteMutation.isError && <ErrorNotice error={deleteMutation.error} />}

        {result && (
          <>
            {result.items.length ? (
              <div className="vs-media-grid">
                {result.items.map((item) => (
                  <figure key={item.id} className="vs-media-card">
                    <a href={item.fileUrl} target="_blank" rel="noreferrer">
                      <img src={item.fileUrl} alt={item.caption ?? 'ภาพงานกีฬา'} loading="lazy" />
                    </a>
                    <figcaption className="vs-stack">
                      <strong>{item.caption || 'ไม่มีคำบรรยาย'}</strong>
                      <small>
                        {dateLabel(item.createdAt)}
                        {item.fileSizeBytes
                          ? ` · ${Math.ceil(item.fileSizeBytes / 1024)} KB`
                          : ''}
                      </small>
                      {!readOnly && (
                        <Button
                          disabled={deleteMutation.isPending}
                          onClick={() => deleteMutation.mutate(item.id)}
                        >
                          <Trash2 size={15} aria-hidden="true" />
                          ลบภาพ
                        </Button>
                      )}
                    </figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <Empty>ยังไม่มีภาพในคลังสื่อของงานนี้</Empty>
            )}

            <nav className="vs-ea-pagination" aria-label="หน้าคลังสื่อ">
              <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>
                ก่อนหน้า
              </Button>
              <span role="status">
                หน้า {result.pagination.page} / {Math.max(1, result.pagination.totalPages)} ·{' '}
                {result.pagination.total} ภาพ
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
    </div>
  );
}
