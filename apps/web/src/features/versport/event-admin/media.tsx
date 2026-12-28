'use client';

import { mediaCategorySchema } from '@versport/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Images, Tag, Trash2, Upload } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  tenantDeleteMediaApi,
  tenantListMediaApi,
  tenantListMediaCategoriesApi,
  tenantUpdateMediaCategoryApi,
  tenantUploadMediaApi,
  type MediaAssetItemDto,
} from '../../../lib/api-event-admin-extended';
import { ApiError } from '../../../lib/api-http';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import { AdapterError, type ManagementData } from '../contracts';
import { validateDemoFile } from './assets';
import { imageSizeLabel, optimizeImage } from '../../../lib/optimize-image';
import { EmptyPanel, TableCard, TableFooter } from '../control-ui';
import { Button, Dialog, FormField, Input, Select } from '../primitives';
import { Action, dateLabel, ErrorNotice, Notice } from '../ui';
import { eventPath } from '../routes';
import { isReadonly } from './shell';

type CategoryDraft = { selection: string; name: string };
const emptyCategory: CategoryDraft = { selection: '', name: '' };
const categoryOption = (category: string) => `category:${category}`;
const categoryFromOption = (option: string) => option.slice('category:'.length);

function resolveCategory(draft: CategoryDraft): string | null {
  if (!draft.selection) return null;
  const value = draft.selection === 'new' ? draft.name : categoryFromOption(draft.selection);
  const category = mediaCategorySchema.safeParse(value);
  if (!category.success) throw new AdapterError('VALIDATION', 'กรอกชื่อหมวดภาพ 1–80 ตัวอักษร');
  return category.data;
}

function ImageCategoryField({
  draft,
  categories,
  onChange,
}: {
  draft: CategoryDraft;
  categories: string[];
  onChange: (draft: CategoryDraft) => void;
}) {
  return (
    <div className="grid gap-2">
      <FormField label="หมวดภาพ">
        <Select
          value={draft.selection}
          onChange={(event) => onChange({ selection: event.target.value, name: '' })}
        >
          <option value="">ไม่จัดหมวด</option>
          {categories.map((category) => (
            <option key={category} value={categoryOption(category)}>
              {category}
            </option>
          ))}
          <option value="new">สร้างหมวดใหม่</option>
        </Select>
      </FormField>
      {draft.selection === 'new' && (
        <FormField label="ชื่อหมวดใหม่">
          <Input
            required
            maxLength={80}
            placeholder="เช่น พิธีเปิด"
            value={draft.name}
            onChange={(event) => onChange({ ...draft, name: event.target.value })}
          />
        </FormField>
      )}
    </div>
  );
}

export function MediaGalleryManagement(props: {
  data: ManagementData;
  request: AuthorizedRequestFn;
}) {
  return <MediaWorkspace key={props.data.event.slug} {...props} />;
}

function MediaWorkspace({ data, request }: { data: ManagementData; request: AuthorizedRequestFn }) {
  const slug = data.event.slug;
  const readOnly = isReadonly(data.event);
  const client = useQueryClient();
  const mediaKey = ['versport', 'private', 'manage', slug, 'media'] as const;
  const [page, setPage] = useState(1);
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState<CategoryDraft>(emptyCategory);
  const [categoryTarget, setCategoryTarget] = useState<MediaAssetItemDto>();
  const [categoryDraft, setCategoryDraft] = useState<CategoryDraft>(emptyCategory);
  const [filterCategory, setFilterCategory] = useState('');
  const [newsId, setNewsId] = useState('');
  const [matchId, setMatchId] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preparedFile, setPreparedFile] = useState<File | null>(null);
  const [feedback, setFeedback] = useState('');
  const [filterNews, setFilterNews] = useState('');
  const [filterMatch, setFilterMatch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<MediaAssetItemDto>();
  const [previewUrl, setPreviewUrl] = useState('');
  const [fileError, setFileError] = useState('');
  const [validating, setValidating] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const writeLock = useRef(false);
  useEffect(() => {
    let active = true;
    let url = '';
    setPreviewUrl('');
    setPreparedFile(null);
    setFileError('');
    if (!selectedFile) {
      setValidating(false);
      return;
    }
    setValidating(true);
    void (async () => {
      try {
        if (selectedFile.size === 0 || selectedFile.size > 2 * 1024 * 1024)
          throw new AdapterError('VALIDATION', 'ภาพต้องมีข้อมูลและมีขนาดไม่เกิน 2 MB');
        if (!['image/png', 'image/jpeg', 'image/webp'].includes(selectedFile.type))
          throw new AdapterError('VALIDATION', 'รองรับไฟล์ PNG, JPEG หรือ WebP เท่านั้น');
        await validateDemoFile(
          selectedFile,
          ['image/png', 'image/jpeg', 'image/webp'],
          2 * 1024 * 1024,
        );
        const optimized = await optimizeImage(selectedFile);
        if (active) {
          setPreparedFile(optimized);
          url = URL.createObjectURL(optimized);
          setPreviewUrl(url);
        }
      } catch (error) {
        if (active) setFileError(error instanceof Error ? error.message : 'ตรวจสอบภาพไม่สำเร็จ');
      } finally {
        if (active) setValidating(false);
      }
    })();
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [selectedFile]);

  const mediaQuery = useQuery({
    queryKey: [...mediaKey, page, filterNews, filterMatch, filterCategory],
    queryFn: () =>
      request((token) =>
        tenantListMediaApi(token, slug, {
          page,
          limit: 24,
          ...(filterNews ? { newsId: filterNews } : {}),
          ...(filterMatch ? { matchId: filterMatch } : {}),
          ...(filterCategory === 'uncategorized'
            ? { uncategorized: true }
            : filterCategory
              ? { category: categoryFromOption(filterCategory) }
              : {}),
        }),
      ),
  });

  const categoryQuery = useQuery({
    queryKey: [...mediaKey, 'categories'],
    queryFn: () => request((token) => tenantListMediaCategoriesApi(token, slug)),
  });
  const categories = [
    ...new Set([
      ...(categoryQuery.data ?? []),
      ...(categoryTarget?.category ? [categoryTarget.category] : []),
      ...(category.selection.startsWith('category:')
        ? [categoryFromOption(category.selection)]
        : []),
      ...(filterCategory.startsWith('category:') ? [categoryFromOption(filterCategory)] : []),
    ]),
  ];

  const uploadMutation = useMutation({
    retry: false,
    onSettled: () => {
      writeLock.current = false;
    },
    mutationFn: async () => {
      if (!preparedFile) throw new Error('กรุณาเลือกไฟล์รูปภาพและรอการบีบอัด');
      const resolvedCategory = resolveCategory(category);
      return request((token) =>
        tenantUploadMediaApi(token, slug, {
          file: preparedFile,
          caption: caption.trim() || undefined,
          category: resolvedCategory ?? undefined,
          newsId: newsId || undefined,
          matchId: matchId || undefined,
        }),
      );
    },
    onSuccess: async () => {
      setCaption('');
      setCategory(emptyCategory);
      setNewsId('');
      setMatchId('');
      setSelectedFile(null);
      if (fileInput.current) fileInput.current.value = '';
      setFeedback('อัปโหลดภาพเข้าคลังสื่อเรียบร้อยแล้ว');
      setPage(1);
      await client.invalidateQueries({ queryKey: mediaKey });
    },
  });

  const deleteMutation = useMutation({
    retry: false,
    onSettled: () => {
      writeLock.current = false;
    },
    mutationFn: (mediaId: string) => request((token) => tenantDeleteMediaApi(token, slug, mediaId)),
    onSuccess: async () => {
      setDeleteTarget(undefined);
      setFeedback('นำภาพออกจากคลังสื่อแล้ว');
      if (page > 1 && mediaQuery.data?.items.length === 1) setPage(page - 1);
      await client.invalidateQueries({ queryKey: mediaKey });
    },
  });

  const categoryMutation = useMutation({
    retry: false,
    mutationFn: (target: MediaAssetItemDto) => {
      const updatedCategory = resolveCategory(categoryDraft);
      return request((token) =>
        tenantUpdateMediaCategoryApi(token, slug, target.id, updatedCategory),
      );
    },
    onSuccess: async (updated) => {
      setCategoryTarget(undefined);
      setFeedback('บันทึกหมวดภาพแล้ว');
      if (
        page > 1 &&
        filterCategory &&
        categoryTarget?.category !== updated.category &&
        mediaQuery.data?.items.length === 1
      )
        setPage(page - 1);
      await client.invalidateQueries({ queryKey: mediaKey });
    },
    onSettled: () => {
      writeLock.current = false;
    },
  });

  function handleUpload(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (
      readOnly ||
      writeLock.current ||
      !selectedFile ||
      !previewUrl ||
      fileError ||
      validating ||
      uploadMutation.isPending ||
      deleteMutation.isPending ||
      categoryMutation.isPending
    )
      return;
    writeLock.current = true;
    uploadMutation.mutate();
  }

  const result = mediaQuery.data;
  const busy = uploadMutation.isPending || deleteMutation.isPending || categoryMutation.isPending;

  return (
    <div className="grid content-start gap-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <p className="max-w-2xl text-sm text-muted-foreground">
          จัดหมวดภาพเพื่อง่ายต่อการค้นหา เช่น พิธีเปิด ฟุตบอล หรือทักษะวิชาการ
        </p>
        <Action href={eventPath(slug, '/manage/news')}>จัดการข่าวสาร</Action>
      </div>
      <Notice>ภาพในคลังสื่อจัดเก็บเป็นสื่อสาธารณะ กรุณาตรวจภาพและคำบรรยายก่อนอัปโหลด</Notice>
      {readOnly && <Notice kind="warning">งานนี้เปิดให้อ่านข้อมูลอย่างเดียว</Notice>}
      {feedback && <Notice kind="success">{feedback}</Notice>}

      {!readOnly && (
        <TableCard className="p-5">
          <form className="grid content-start gap-3" onSubmit={handleUpload}>
            <div>
              <h2 className="text-base font-bold text-foreground">
                อัปโหลดภาพเข้าคลังสื่อ (Media Gallery)
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                รองรับไฟล์ PNG, JPEG และ WebP พร้อมผูกภาพเข้ากับข่าวสารหรือแมตช์การแข่งขันได้
              </p>
            </div>
            {uploadMutation.isError && <ErrorNotice error={uploadMutation.error} />}
            <fieldset
              disabled={busy}
              className="m-0 grid min-w-0 grid-cols-1 gap-4 border-0 p-0 sm:grid-cols-2"
            >
              <FormField label="เลือกไฟล์รูปภาพ (PNG / JPEG / WebP)">
                <Input
                  ref={fileInput}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  required
                  onChange={(e) => {
                    uploadMutation.reset();
                    setSelectedFile(e.currentTarget.files?.[0] ?? null);
                  }}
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
              <ImageCategoryField draft={category} categories={categories} onChange={setCategory} />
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
            </fieldset>
            <p className="text-sm text-muted-foreground">
              PNG, JPEG หรือ WebP ไม่เกิน 2 MB · ย่อภาพอัตโนมัติก่อนส่งให้ไม่เกิน 300 KB · คำบรรยายไม่เกิน 500
              ตัวอักษร
            </p>
            {validating && <p role="status">กำลังตรวจสอบและบีบอัดภาพ…</p>}
            {fileError && <Notice kind="error">{fileError}</Notice>}
            {previewUrl && (
              <div className="grid gap-2 rounded-xl border border-border p-3">
                <img
                  src={previewUrl}
                  alt="ภาพตัวอย่างก่อนอัปโหลด"
                  className="max-h-64 max-w-full rounded-lg object-contain"
                />
                <p className="break-words text-sm">{selectedFile?.name}</p>
                {selectedFile && preparedFile && (
                  <p className="text-xs text-muted-foreground" role="status">
                    {imageSizeLabel(selectedFile.size, preparedFile.size)}
                  </p>
                )}
              </div>
            )}
            <div className="flex flex-wrap items-end gap-2 [&>*]:flex-[1_1_100%] min-[601px]:[&>*]:flex-[0_1_auto]">
              <Button
                primary
                type="submit"
                disabled={!preparedFile || !previewUrl || !!fileError || validating || busy}
              >
                <Upload size={16} aria-hidden="true" />
                {uploadMutation.isPending ? 'กำลังอัปโหลด…' : 'อัปโหลดภาพ'}
              </Button>
              {(selectedFile || caption || category.selection || newsId || matchId) && (
                <Button
                  disabled={busy}
                  onClick={() => {
                    setSelectedFile(null);
                    setCaption('');
                    setCategory(emptyCategory);
                    setNewsId('');
                    setMatchId('');
                    uploadMutation.reset();
                    if (fileInput.current) fileInput.current.value = '';
                  }}
                >
                  ล้างแบบร่าง
                </Button>
              )}
            </div>
          </form>
        </TableCard>
      )}

      <TableCard>
        <div className="flex flex-wrap gap-3 border-b border-border p-4">
          <Select
            aria-label="กรองภาพตามหมวด"
            className="w-auto min-w-[160px] max-w-full"
            value={filterCategory}
            onChange={(event) => {
              setFilterCategory(event.target.value);
              setPage(1);
            }}
          >
            <option value="">ทุกหมวดภาพ</option>
            <option value="uncategorized">ไม่จัดหมวด</option>
            {categories.map((item) => (
              <option key={item} value={categoryOption(item)}>
                {item}
              </option>
            ))}
          </Select>
          <Select
            aria-label="กรองภาพตามข่าว"
            className="w-auto min-w-[160px]"
            value={filterNews}
            onChange={(e) => {
              setFilterNews(e.target.value);
              setPage(1);
            }}
          >
            <option value="">ทุกข่าว</option>
            {data.news.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </Select>
          <Select
            aria-label="กรองภาพตามแมตช์"
            className="w-auto min-w-[160px]"
            value={filterMatch}
            onChange={(e) => {
              setFilterMatch(e.target.value);
              setPage(1);
            }}
          >
            <option value="">ทุกแมตช์</option>
            {data.matches.map((m) => (
              <option key={m.id} value={m.id}>
                {m.round} · #{m.matchNumber ?? m.id}
              </option>
            ))}
          </Select>
          {(filterCategory || filterNews || filterMatch) && (
            <Button
              onClick={() => {
                setFilterCategory('');
                setFilterNews('');
                setFilterMatch('');
                setPage(1);
              }}
            >
              ล้างตัวกรอง
            </Button>
          )}
          <Button
            disabled={mediaQuery.isFetching || busy}
            onClick={() => void client.invalidateQueries({ queryKey: mediaKey })}
          >
            อัปเดตคลังสื่อ
          </Button>
        </div>
        <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-3.5">
          <h2 className="text-base font-bold text-foreground">ภาพในคลังสื่อ</h2>
          {result && (
            <span className="text-xs font-medium text-muted-foreground">
              {result.pagination.total} ภาพ
            </span>
          )}
        </div>
        <div className="p-5">
          {categoryQuery.isError && (
            <Notice kind="warning">โหลดรายชื่อหมวดภาพไม่สำเร็จ กดอัปเดตคลังสื่อเพื่อลองอีกครั้ง</Notice>
          )}
          {mediaQuery.isPending && <Notice>กำลังโหลดคลังสื่อ…</Notice>}
          {mediaQuery.isError && (
            <>
              <ErrorNotice error={mediaQuery.error} />
              <Button onClick={() => void mediaQuery.refetch()}>โหลดภาพอีกครั้ง</Button>
            </>
          )}
          {deleteMutation.isError && <ErrorNotice error={deleteMutation.error} />}

          {result &&
            !mediaQuery.isError &&
            (result.items.length ? (
              <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {result.items.map((item) => (
                  <figure
                    key={item.id}
                    className="m-0 grid content-start overflow-hidden rounded-xl border border-border bg-card"
                  >
                    <MediaImage key={item.fileUrl} src={item.fileUrl} caption={item.caption} />
                    <figcaption className="grid content-start gap-3 p-3">
                      <strong className="text-sm font-semibold text-foreground [overflow-wrap:anywhere]">
                        {item.caption || 'ไม่มีคำบรรยาย'}
                      </strong>
                      <span className="inline-flex w-fit max-w-full items-center gap-1 rounded-lg bg-accent px-2 py-1 text-xs font-medium text-accent-foreground [overflow-wrap:anywhere]">
                        <Tag size={12} className="shrink-0" aria-hidden="true" />
                        {item.category ?? 'ไม่จัดหมวด'}
                      </span>
                      <small className="text-xs text-muted-foreground">
                        {dateLabel(item.createdAt)}
                        {item.fileSizeBytes ? ` · ${Math.ceil(item.fileSizeBytes / 1024)} KB` : ''}
                      </small>
                      {item.newsId && (
                        <p className="text-xs text-muted-foreground">
                          ข่าว:{' '}
                          {data.news.find((news) => news.id === item.newsId)?.name ?? 'ข่าวที่เกี่ยวข้อง'}
                        </p>
                      )}
                      {item.matchId && (
                        <Action
                          href={eventPath(
                            slug,
                            `/manage/results/${encodeURIComponent(item.matchId)}`,
                          )}
                        >
                          ดูแมตช์ที่เกี่ยวข้อง
                        </Action>
                      )}
                      {!readOnly && (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            disabled={busy}
                            onClick={() => {
                              categoryMutation.reset();
                              setCategoryDraft(
                                item.category
                                  ? { selection: categoryOption(item.category), name: '' }
                                  : emptyCategory,
                              );
                              setCategoryTarget(item);
                            }}
                          >
                            <Tag size={15} aria-hidden="true" />
                            เปลี่ยนหมวด
                          </Button>
                          <Button
                            disabled={busy}
                            onClick={() => {
                              deleteMutation.reset();
                              setDeleteTarget(item);
                            }}
                          >
                            <Trash2 size={15} aria-hidden="true" />
                            ลบภาพ
                          </Button>
                        </div>
                      )}
                    </figcaption>
                  </figure>
                ))}
              </div>
            ) : (
              <EmptyPanel
                icon={Images}
                title={
                  filterCategory || filterNews || filterMatch
                    ? 'ไม่พบภาพตามตัวกรอง'
                    : 'ยังไม่มีภาพในคลังสื่อของงานนี้'
                }
                description="อัปโหลดภาพบรรยากาศการแข่งขันด้านบนเพื่อเผยแพร่ในแกลเลอรี"
              />
            ))}
        </div>

        {result && !mediaQuery.isError && (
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
      {categoryTarget && !readOnly && (
        <Dialog
          title="เปลี่ยนหมวดภาพ"
          closeDisabled={busy}
          onClose={() => setCategoryTarget(undefined)}
        >
          <form
            className="grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (busy || readOnly || writeLock.current) return;
              writeLock.current = true;
              categoryMutation.mutate(categoryTarget);
            }}
          >
            <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
              {categoryTarget.caption || 'ภาพที่ไม่มีคำบรรยาย'}
            </p>
            <fieldset disabled={busy} className="m-0 min-w-0 border-0 p-0">
              <ImageCategoryField
                draft={categoryDraft}
                categories={categories}
                onChange={setCategoryDraft}
              />
            </fieldset>
            {categoryMutation.isError &&
              (categoryMutation.error instanceof ApiError &&
              categoryMutation.error.status === 409 ? (
                <Notice kind="warning">
                  ภาพนี้มีการเปลี่ยนแปลงแล้ว ปิดกล่องนี้และกดอัปเดตคลังสื่อก่อนลองอีกครั้ง
                </Notice>
              ) : (
                <ErrorNotice error={categoryMutation.error} />
              ))}
            <div className="flex flex-wrap gap-2">
              <Button
                primary
                type="submit"
                disabled={busy || (categoryDraft.selection === 'new' && !categoryDraft.name.trim())}
              >
                {categoryMutation.isPending ? 'กำลังบันทึก…' : 'บันทึกหมวดภาพ'}
              </Button>
              <Button type="button" disabled={busy} onClick={() => setCategoryTarget(undefined)}>
                ยกเลิก
              </Button>
            </div>
          </form>
        </Dialog>
      )}
      {deleteTarget && !readOnly && (
        <Dialog
          title="ยืนยันลบภาพจากคลังสื่อ"
          closeDisabled={busy}
          onClose={() => setDeleteTarget(undefined)}
        >
          <div className="grid gap-4">
            <MediaImage src={deleteTarget.fileUrl} caption={deleteTarget.caption} />
            <p className="font-semibold break-words">{deleteTarget.caption || 'ภาพที่ไม่มีคำบรรยาย'}</p>
            <Notice kind="warning">
              ภาพนี้จะถูกนำออกจากรายการคลังสื่อ โปรดตรวจภาพและข่าวหรือแมตช์ที่เกี่ยวข้องก่อนยืนยัน
            </Notice>
            {deleteMutation.isError && <ErrorNotice error={deleteMutation.error} />}
            <div className="flex flex-wrap gap-2">
              <Button
                primary
                disabled={busy}
                onClick={() => {
                  if (!writeLock.current && !readOnly) {
                    writeLock.current = true;
                    deleteMutation.mutate(deleteTarget.id);
                  }
                }}
              >
                {busy ? 'กำลังลบภาพ…' : 'ยืนยันลบภาพ'}
              </Button>
              <Button disabled={busy} onClick={() => setDeleteTarget(undefined)}>
                เก็บภาพไว้
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}

function MediaImage({ src, caption }: { src: string; caption: string | null }) {
  const [failed, setFailed] = useState(false);
  let url: string | undefined;
  try {
    const parsed = new URL(src);
    if (['https:', 'http:'].includes(parsed.protocol) && !parsed.username && !parsed.password)
      url = parsed.href;
  } catch {
    /* Storage has not supplied a public URL. */
  }
  return url && !failed ? (
    <a
      className="block rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      href={url}
      target="_blank"
      rel="noreferrer"
    >
      <img
        src={url}
        alt={caption || 'ภาพกิจกรรม เปิดภาพขนาดเต็มในแท็บใหม่'}
        loading="lazy"
        onError={() => setFailed(true)}
        className="aspect-video w-full rounded-t-xl object-cover"
      />
    </a>
  ) : (
    <div className="grid aspect-video place-items-center bg-muted p-4 text-sm text-muted-foreground">
      เปิดภาพไม่ได้ กรุณาอัปเดตคลังสื่อ
    </div>
  );
}
