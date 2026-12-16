'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { Images, Trash2, Upload } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  tenantDeleteMediaApi,
  tenantListMediaApi,
  tenantUploadMediaApi,
} from '../../../lib/api-event-admin-extended';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import type { ManagementData } from '../contracts';
import { EmptyPanel, TableCard, TableFooter } from '../control-ui';
import { Button, FormField, Input, Select } from '../primitives';
import { dateLabel, ErrorNotice, Notice } from '../ui';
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
        <TableCard className="p-5">
          <form className="vs-stack" onSubmit={handleUpload}>
            <div>
              <h2 className="text-base font-bold text-foreground">
                อัปโหลดภาพเข้าคลังสื่อ (Media Gallery)
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                รองรับไฟล์ PNG, JPEG และ WebP พร้อมผูกภาพเข้ากับข่าวสารหรือแมตช์การแข่งขันได้
              </p>
            </div>
            {uploadMutation.isError && <ErrorNotice error={uploadMutation.error} />}
            <div className="vs-form-grid vs-ea-form-grid grid !grid-cols-1 min-[601px]:!grid-cols-2">
              <FormField label="เลือกไฟล์รูปภาพ (PNG / JPEG / WebP)">
                <Input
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
            <div className="vs-actions vs-ea-actions [&>*]:flex-[1_1_100%] min-[601px]:[&>*]:flex-[0_1_auto]">
              <Button primary type="submit" disabled={!selectedFile || uploadMutation.isPending}>
                <Upload size={16} aria-hidden="true" />
                {uploadMutation.isPending ? 'กำลังอัปโหลด…' : 'อัปโหลดภาพ'}
              </Button>
            </div>
          </form>
        </TableCard>
      )}

      <TableCard>
        <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-3.5">
          <h2 className="text-base font-bold text-foreground">ภาพในคลังสื่อ</h2>
          {result && (
            <span className="text-xs font-medium text-muted-foreground">
              {result.pagination.total} ภาพ
            </span>
          )}
        </div>
        <div className="p-5">
          {mediaQuery.isPending && <Notice>กำลังโหลดคลังสื่อ…</Notice>}
          {mediaQuery.isError && <ErrorNotice error={mediaQuery.error} />}
          {deleteMutation.isError && <ErrorNotice error={deleteMutation.error} />}

          {result &&
            (result.items.length ? (
              <div className="vs-media-grid">
                {result.items.map((item) => (
                  <figure
                    key={item.id}
                    className="vs-media-card overflow-hidden rounded-xl border border-border bg-card"
                  >
                    <a href={item.fileUrl} target="_blank" rel="noreferrer">
                      <img src={item.fileUrl} alt={item.caption ?? 'ภาพงานกีฬา'} loading="lazy" />
                    </a>
                    <figcaption className="vs-stack p-3">
                      <strong className="text-sm font-semibold text-foreground">
                        {item.caption || 'ไม่มีคำบรรยาย'}
                      </strong>
                      <small className="text-xs text-muted-foreground">
                        {dateLabel(item.createdAt)}
                        {item.fileSizeBytes ? ` · ${Math.ceil(item.fileSizeBytes / 1024)} KB` : ''}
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
              <EmptyPanel
                icon={Images}
                title="ยังไม่มีภาพในคลังสื่อของงานนี้"
                description="อัปโหลดภาพบรรยากาศการแข่งขันด้านบนเพื่อเผยแพร่ในแกลเลอรี"
              />
            ))}
        </div>

        {result && (
          <TableFooter
            page={result.pagination.page}
            totalPages={Math.max(1, result.pagination.totalPages)}
            totalItems={result.pagination.total}
            unit="ภาพ"
            onPrev={() => setPage(page - 1)}
            onNext={() => setPage(page + 1)}
          />
        )}
      </TableCard>
    </div>
  );
}
