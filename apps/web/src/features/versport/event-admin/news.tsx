'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { Newspaper, Plus } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useAuth, useAuthMode } from '../auth/provider';
import {
  AdapterError,
  type ManagementData,
  type SetupRecords,
  type VersportAdapter,
} from '../contracts';
import {
  EmptyPanel,
  SearchField,
  StatusDotBadge,
  TableCard,
  TableFooter,
  TableToolbar,
} from '../control-ui';
import { Button, FormField, Input, Select, StatusChip } from '../primitives';
import { publicImageSource, PublicImage } from '../public-supporting/components';
import { NewsContent } from '../public-supporting/news-content';
import { eventPath, type ScreenRoute } from '../routes';
import { Action, dateLabel, Empty, ErrorNotice, Modal, Notice, timeLabel } from '../ui';
import { ImageField } from './assets';
import { newsCommandSchema, newsStatuses, type NewsCommand } from './contracts';
import { fromBangkok, toBangkok } from './dates';
import { EventAdminShell, isReadonly } from './shell';

type Article = SetupRecords['news'];
type Props = {
  route: ScreenRoute;
  data: ManagementData;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
};
const labels = {
  draft: 'Draft',
  scheduled: 'Scheduled',
  published: 'Published',
  archived: 'Archived',
};
const newsStatusTones: Record<Article['status'], 'neutral' | 'warning' | 'live' | 'finished'> = {
  draft: 'neutral',
  scheduled: 'warning',
  published: 'live',
  archived: 'finished',
};
const pageSize = 5;

function PublicationTime({ value }: { value?: string | null }) {
  return value ? (
    <time dateTime={value}>
      {dateLabel(value, 'long')} · {timeLabel(value)} น.
    </time>
  ) : (
    <span>ยังไม่กำหนดเวลาเผยแพร่</span>
  );
}

export function NewsManagement(props: Props) {
  const { data, route } = props;
  const base = eventPath(data.event.slug, '/manage/news');
  if (route.mode === 'new') return <Editor {...props} base={base} />;
  if (route.resourceId) {
    const item = data.news.find((news) => news.id === route.resourceId);
    return item ? (
      <Editor {...props} base={base} article={item} />
    ) : (
      <EventAdminShell route={route} event={data.event}>
        <Empty>ไม่พบข่าวในงานนี้</Empty>
        <div className="vs-actions vs-ea-actions">
          <Action href={base}>กลับรายการข่าว</Action>
        </div>
      </EventAdminShell>
    );
  }
  return <NewsList {...props} base={base} />;
}

function NewsList({ data, route, adapter, base }: Props & { base: string }) {
  const mode = useAuthMode();
  const [receipt, setReceipt] = useState<ReturnType<VersportAdapter['takeNewsReceipt']>>();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [pinned, setPinned] = useState('');
  const [requestedPage, setPage] = useState(1);
  const slug = data.event.slug;
  useEffect(() => {
    const latest = adapter.takeNewsReceipt(slug);
    if (latest) setReceipt(latest);
  }, [adapter, slug]);
  const categories = [...new Set(data.news.map((item) => item.category))];
  const query = search.trim().toLowerCase();
  const matches = [...data.news]
    .reverse()
    .sort((a, b) => Number(b.pinned) - Number(a.pinned))
    .filter(
      (item) =>
        (!status || item.status === status) &&
        (!category || item.category === category) &&
        (!pinned || String(item.pinned) === pinned) &&
        [item.name, item.slug, item.category].some((value) => value.toLowerCase().includes(query)),
    );
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  const page = Math.min(requestedPage, pages);
  const rows = matches.slice((page - 1) * pageSize, page * pageSize);
  const readOnly = isReadonly(data.event);

  return (
    <EventAdminShell
      route={route}
      event={data.event}
      heading="จัดการข่าวสาร"
      subtitle="ข่าวสารและประกาศประชาสัมพันธ์เฉพาะงานปัจจุบัน"
      headerActions={
        !readOnly ? (
          <Action primary href={base + '/new'}>
            <Plus size={16} aria-hidden="true" />
            เพิ่มข่าว
          </Action>
        ) : undefined
      }
    >
      {receipt && (
        <Notice kind="success">
          {receipt === 'deleted'
            ? mode === 'real'
              ? 'นำข่าวออกจากรายการแล้ว'
              : 'นำข่าวออกจากรายการแล้ว (จำลอง)'
            : mode === 'real'
              ? `บันทึกข่าวแล้ว · ${labels[receipt]}`
              : `บันทึกข่าวแล้ว · ${labels[receipt]} (จำลอง)`}
        </Notice>
      )}
      <TableCard>
        <TableToolbar countText={`แสดง ${matches.length} รายการ`}>
          <SearchField
            label="ค้นหาข่าว"
            placeholder="ค้นหาหัวข้อข่าว, slug หรือหมวดหมู่..."
            value={search}
            onChange={(value) => {
              setSearch(value.slice(0, 100));
              setPage(1);
            }}
          />
          <Select
            aria-label="สถานะข่าว"
            value={status}
            onChange={(ev) => {
              setStatus(ev.target.value);
              setPage(1);
            }}
            className="w-auto min-w-[140px]"
          >
            <option value="">สถานะ: ทั้งหมด</option>
            {newsStatuses.map((value) => (
              <option value={value} key={value}>
                {labels[value]}
              </option>
            ))}
          </Select>
          <Select
            aria-label="หมวดหมู่"
            value={category}
            onChange={(ev) => {
              setCategory(ev.target.value);
              setPage(1);
            }}
            className="w-auto min-w-[140px]"
          >
            <option value="">หมวดหมู่: ทั้งหมด</option>
            {categories.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </Select>
          <Select
            aria-label="การปักหมุด"
            value={pinned}
            onChange={(ev) => {
              setPinned(ev.target.value);
              setPage(1);
            }}
            className="w-auto min-w-[130px]"
          >
            <option value="">ปักหมุด: ทั้งหมด</option>
            <option value="true">ปักหมุด</option>
            <option value="false">ไม่ปักหมุด</option>
          </Select>
        </TableToolbar>

        {rows.length ? (
          <div className="divide-y divide-border">
            <div
              className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_120px_110px] items-center gap-4 bg-muted/30 px-5 py-2.5 text-xs font-semibold text-muted-foreground md:grid"
              aria-hidden="true"
            >
              <span>หัวข้อ / Slug</span>
              <span>หมวดหมู่ / วันเผยแพร่</span>
              <span>สถานะ</span>
              <span className="text-right">จัดการ</span>
            </div>
            <ul className="divide-y divide-border">
              {rows.map((item) => (
                <li
                  className="grid grid-cols-1 gap-3 px-4 py-3.5 transition-colors hover:bg-muted/25 md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_120px_110px] md:items-center md:gap-4 md:px-5"
                  key={item.id}
                >
                  <div className="min-w-0">
                    <strong className="block truncate text-sm font-semibold text-foreground">
                      {item.name}
                    </strong>
                    <small className="block truncate font-mono text-xs text-muted-foreground">
                      {item.slug}
                    </small>
                  </div>
                  <div className="min-w-0 text-xs">
                    <span className="block font-medium text-foreground">
                      {item.category}
                      {item.pinned && ' · ปักหมุด'}
                    </span>
                    <small className="block text-muted-foreground">
                      <PublicationTime value={item.publishedAt} />
                    </small>
                  </div>
                  <div>
                    <StatusDotBadge status={newsStatusTones[item.status]}>
                      {labels[item.status]}
                    </StatusDotBadge>
                  </div>
                  <div className="flex md:justify-end">
                    <Link
                      className="vs-ea-record-link inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted/50"
                      href={`${base}/${encodeURIComponent(item.id)}/edit`}
                      aria-label={`${readOnly ? 'ดู' : 'แก้ไข'} ${item.name}`}
                    >
                      {readOnly ? 'ดูข่าว' : 'แก้ไข'}
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="p-5">
            <EmptyPanel
              icon={Newspaper}
              title={data.news.length ? 'ไม่พบข่าวตามตัวกรอง' : 'ยังไม่มีข่าวในงานนี้'}
              description={
                data.news.length
                  ? 'ลองเปลี่ยนคำค้นหาหรือล้างตัวกรองสถานะและหมวดหมู่'
                  : 'สร้างข่าวสารและประกาศสำคัญเพื่อแสดงบนหน้าสาธารณะของงานกีฬา'
              }
            />
          </div>
        )}

        <TableFooter
          page={page}
          totalPages={pages}
          totalItems={matches.length}
          onPrev={() => setPage(page - 1)}
          onNext={() => setPage(page + 1)}
        />
      </TableCard>
    </EventAdminShell>
  );
}

function Editor({
  data,
  route,
  adapter,
  refresh,
  article,
  base,
}: Props & { article?: Article; base: string }) {
  const router = useRouter();
  const mode = useAuthMode();
  const { session, state } = useAuth();
  const readOnly = isReadonly(data.event);
  const [body, setBody] = useState(article?.body ?? '');
  const [status, setStatus] = useState<Article['status']>(article?.status ?? 'draft');
  const [when, setWhen] = useState(toBangkok(article?.publishedAt));
  const [isTicker, setIsTicker] = useState(Boolean(article?.isTicker));
  const [tickerExpiry, setTickerExpiry] = useState(toBangkok(article?.tickerExpiresAt ?? undefined));
  const [cover, setCover] = useState(() => {
    const src = publicImageSource(article?.coverUrl);
    return src ? { name: 'ภาพปกปัจจุบัน', src } : undefined;
  });
  const [fileReads, setFileReads] = useState(0);
  const [modal, setModal] = useState<'preview' | 'delete'>();
  const [preview, setPreview] = useState<NewsCommand>();
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const form = useRef<HTMLFormElement>(null);
  const content = useRef<HTMLTextAreaElement>(null);
  const busy = useRef(false);
  const mutation = useMutation({
    mutationFn: async (input?: NewsCommand) => {
      const epoch = session.getSnapshot().epoch;
      if (input) await adapter.saveNews(data.event.slug, article?.id, input, cover?.src);
      else if (article) await adapter.deleteNews(data.event.slug, article.id);
      await refresh();
      return epoch;
    },
    onSuccess: (epoch) => {
      if (state.epoch !== epoch || session.getSnapshot().epoch !== epoch || !session.current())
        return;
      setModal(undefined);
      router.push(base);
    },
    onError: (error) => {
      if (error instanceof AdapterError && error.fields[0])
        setErrors({ [error.fields[0]]: error.message });
    },
    onSettled: () => {
      busy.current = false;
    },
    retry: false,
  });

  function values(element: HTMLFormElement): NewsCommand {
    const fields = new FormData(element);
    return {
      title: String(fields.get('title') ?? ''),
      slug: String(fields.get('slug') ?? '').trim(),
      category: String(fields.get('category') ?? ''),
      content: body,
      status,
      isPinned: fields.get('pinned') === 'true',
      ...(mode === 'real'
        ? {
            isTicker,
            tickerExpiresAt: isTicker && tickerExpiry ? fromBangkok(tickerExpiry) : null,
          }
        : {}),
      publishedAt: when ? fromBangkok(when) : null,
    };
  }
  function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (busy.current || fileReads || readOnly) return;
    const result = newsCommandSchema.safeParse(values(ev.currentTarget));
    if (!result.success) {
      setErrors(
        Object.fromEntries(
          result.error.issues.map((issue) => [issue.path.join('.'), issue.message]),
        ),
      );
      mutation.reset();
      return;
    }
    setErrors({});
    busy.current = true;
    mutation.mutate(result.data);
  }
  function format(before: string, after: string) {
    const field = content.current;
    if (!field) return;
    const start = field.selectionStart;
    const end = field.selectionEnd;
    setBody(body.slice(0, start) + before + body.slice(start, end) + after + body.slice(end));
    window.requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(start + before.length, end + before.length);
    });
  }
  const error = Object.values(errors)[0];
  return (
    <EventAdminShell
      route={route}
      event={data.event}
      heading={readOnly ? 'ดูข่าวสาร' : article ? 'แก้ไขข่าวสาร' : 'เพิ่มข่าวสาร'}
      subtitle={article ? `${article.slug} · ${labels[article.status]}` : 'ร่างข่าวใหม่สำหรับงานนี้'}
    >
      {readOnly && !article ? (
        <div className="vs-actions vs-ea-actions">
          <Action href={base}>กลับรายการข่าว</Action>
        </div>
      ) : (
        <form
          ref={form}
          className="vs-card vs-stack vs-ea-news-editor"
          onSubmit={submit}
          noValidate
        >
          {mutation.isError ? (
            <ErrorNotice error={mutation.error} />
          ) : (
            error && <Notice kind="error">{error}</Notice>
          )}
          <fieldset className="vs-ea-fieldset vs-stack" disabled={readOnly || mutation.isPending}>
            <div className="vs-form-grid vs-ea-form-grid">
              <FormField label="หัวข้อข่าว" error={errors.title}>
                <Input name="title" required maxLength={255} defaultValue={article?.name} />
              </FormField>
              <FormField label="Slug" error={errors.slug}>
                <Input
                  name="slug"
                  required
                  maxLength={64}
                  defaultValue={article?.slug}
                  autoCapitalize="none"
                  spellCheck={false}
                />
              </FormField>
              <FormField label="หมวดหมู่" error={errors.category}>
                <Input
                  name="category"
                  required
                  maxLength={64}
                  defaultValue={article?.category ?? 'ประกาศ'}
                />
              </FormField>
              <FormField label="สถานะ">
                <Select
                  value={status}
                  onChange={(ev) => setStatus(ev.target.value as Article['status'])}
                >
                  {newsStatuses.map((value) => (
                    <option value={value} key={value}>
                      {labels[value]}
                    </option>
                  ))}
                </Select>
              </FormField>
              <div className="vs-stack">
                <FormField label="วันและเวลาเผยแพร่ (กรุงเทพฯ)" error={errors.publishedAt}>
                  <Input
                    type="datetime-local"
                    value={when}
                    required={status === 'scheduled'}
                    onChange={(ev) => setWhen(ev.target.value)}
                  />
                </FormField>
                {when && (
                  <small>
                    <PublicationTime value={fromBangkok(when)} />
                  </small>
                )}
              </div>
              <FormField label="ปักหมุด">
                <Select name="pinned" defaultValue={String(article?.pinned ?? false)}>
                  <option value="false">ปิด</option>
                  <option value="true">เปิด</option>
                </Select>
              </FormField>
              {mode === 'real' && (
                <>
                  <FormField label="แสดงเป็นข่าววิ่ง (Ticker)">
                    <Select
                      value={String(isTicker)}
                      onChange={(ev) => setIsTicker(ev.target.value === 'true')}
                    >
                      <option value="false">ปิด</option>
                      <option value="true">เปิดใช้งานข่าววิ่ง</option>
                    </Select>
                  </FormField>
                  {isTicker && (
                    <FormField label="วันหมดอายุข่าววิ่ง (กรุงเทพฯ)">
                      <Input
                        type="datetime-local"
                        value={tickerExpiry}
                        onChange={(ev) => setTickerExpiry(ev.target.value)}
                      />
                    </FormField>
                  )}
                </>
              )}
            </div>
            <div className="vs-ea-editor-body vs-stack">
              <div className="vs-actions" role="group" aria-label="เครื่องมือจัดรูปแบบ">
                <Button onClick={() => format('**', '**')}>ตัวหนา</Button>
                <Button onClick={() => format('*', '*')}>ตัวเอียง</Button>
                <Button onClick={() => format('\n- ', '')}>รายการ</Button>
                <Button onClick={() => format('[', '](https://)')}>ลิงก์</Button>
              </div>
              <FormField label="เนื้อหา" error={errors.content}>
                <textarea
                  ref={content}
                  value={body}
                  onChange={(ev) => setBody(ev.target.value)}
                  rows={5}
                  maxLength={100_000}
                  required
                />
              </FormField>
              <small>ตรวจรูปแบบได้จากตัวอย่างข่าว HTML ที่วางจะแสดงเป็นข้อความ</small>
              <ImageField
                label="ภาพปกข่าว"
                asset={cover}
                onChange={setCover}
                onReading={(count) => setFileReads((previous) => previous + count)}
              />
              <p className="vs-muted">PNG, JPEG หรือ WebP สูงสุด 2 MB · ดูภาพตัวอย่างในเครื่อง</p>
            </div>
            <div className="vs-actions vs-ea-actions">
              <Button primary type="submit" disabled={fileReads > 0}>
                {mutation.isPending ? 'กำลังบันทึก…' : mode === 'real' ? 'บันทึก' : 'บันทึก (จำลอง)'}
              </Button>
              <Button
                disabled={fileReads > 0}
                onClick={() => {
                  if (!form.current) return;
                  setPreview(values(form.current));
                  setModal('preview');
                }}
              >
                ดูตัวอย่างข่าว
              </Button>
              {article && <Button onClick={() => setModal('delete')}>ลบข่าว</Button>}
            </div>
          </fieldset>
          {!mutation.isPending && (
            <div className="vs-actions vs-ea-actions">
              <Action href={base}>{readOnly ? 'กลับรายการข่าว' : 'ยกเลิก'}</Action>
            </div>
          )}
        </form>
      )}
      {modal === 'preview' && preview && (
        <Modal title="ตัวอย่างข่าว" onClose={() => setModal(undefined)}>
          <StatusChip>{labels[preview.status]}</StatusChip>
          <article className="vs-stack">
            <h3>{preview.title || 'ยังไม่มีหัวข้อข่าว'}</h3>
            <PublicationTime value={preview.publishedAt} />
            <PublicImage src={cover?.src} className="vs-cover" />
            <NewsContent body={preview.content} />
          </article>
        </Modal>
      )}
      {modal === 'delete' && article && (
        <Modal
          title="ยืนยันลบข่าว"
          onClose={() => setModal(undefined)}
          closeDisabled={mutation.isPending}
        >
          {mutation.isError && <ErrorNotice error={mutation.error} />}
          <p>{article.name}</p>
          <Notice kind="warning">ข่าวจะหายจากรายการและหน้าสาธารณะ ระบบจะเก็บระเบียนไว้</Notice>
          <div className="vs-actions">
            <Button
              primary
              disabled={mutation.isPending}
              onClick={() => {
                if (busy.current || readOnly) return;
                busy.current = true;
                mutation.mutate(undefined);
              }}
            >
              {mode === 'real' ? 'ยืนยันลบ' : 'ยืนยันลบ (จำลอง)'}
            </Button>
            <Button disabled={mutation.isPending} onClick={() => setModal(undefined)}>
              ยกเลิก
            </Button>
          </div>
        </Modal>
      )}
    </EventAdminShell>
  );
}
