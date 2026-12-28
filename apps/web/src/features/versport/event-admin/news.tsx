'use client';

import { Card } from '@/components/ui/card';

import { ShadcnTextarea as Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, Eye, Newspaper, Pin, Plus } from 'lucide-react';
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
  data: Pick<ManagementData, 'event' | 'news'>;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
};
const labels = {
  draft: 'ฉบับร่าง',
  scheduled: 'ตั้งเวลา',
  published: 'เผยแพร่แล้ว',
  archived: 'เก็บถาวร',
};
const newsStatusTones: Record<Article['status'], 'neutral' | 'warning' | 'live' | 'finished'> = {
  draft: 'neutral',
  scheduled: 'warning',
  published: 'live',
  archived: 'finished',
};
const pageSize = 5;
const saveLabels = {
  draft: 'บันทึกฉบับร่าง',
  scheduled: 'บันทึกกำหนดเผยแพร่',
  published: 'เผยแพร่ข่าว',
  archived: 'เก็บข่าวถาวร',
};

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
        <div className="flex flex-wrap items-end gap-2 [&>*]:flex-[1_1_100%] min-[601px]:[&>*]:flex-[0_1_auto]">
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
  const orderedNews = mode === 'real' ? [...data.news] : [...data.news].reverse();
  const matches = orderedNews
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
  const publicEvent =
    data.event.visibility === 'public' && ['active', 'archived'].includes(data.event.status);
  const filtersActive = Boolean(search || status || category || pinned);
  function clearFilters() {
    setSearch('');
    setStatus('');
    setCategory('');
    setPinned('');
    setPage(1);
  }

  return (
    <EventAdminShell
      route={route}
      event={data.event}
      heading="จัดการข่าวสาร"
      subtitle="ข่าวสารและประกาศประชาสัมพันธ์เฉพาะงานปัจจุบัน"
      headerActions={
        <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
          {publicEvent && (
            <Action href={eventPath(slug, '/news')}>
              <Eye size={16} aria-hidden="true" /> ดูข่าวสาธารณะ
            </Action>
          )}
          {!readOnly && data.news.length > 0 && (
            <Action primary href={base + '/new'}>
              <Plus size={16} aria-hidden="true" /> เพิ่มข่าว
            </Action>
          )}
        </div>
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
      <div
        className="flex flex-wrap items-center gap-[0.45rem] [&>button[aria-pressed=true]]:border-foreground [&>button[aria-pressed=true]]:bg-foreground [&>button[aria-pressed=true]]:text-background [&_button_span]:rounded-full [&_button_span]:bg-current/10 [&_button_span]:px-[0.45rem] [&_button_span]:py-[0.1rem] [&_button_span]:tabular-nums"
        role="group"
        aria-label="กรองตามสถานะ"
      >
        {(['', ...newsStatuses] as const).map((value) => (
          <Button
            key={value}
            aria-pressed={status === value}
            onClick={() => {
              setStatus(value);
              setPage(1);
            }}
          >
            {value ? labels[value] : 'ทั้งหมด'}
            <span>
              {value ? data.news.filter((item) => item.status === value).length : data.news.length}
            </span>
          </Button>
        ))}
      </div>
      <TableCard>
        <TableToolbar countText={`แสดง ${matches.length} รายการ`}>
          <SearchField
            label="ค้นหาข่าว"
            placeholder="ค้นหาหัวข้อหรือหมวดหมู่"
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
          {filtersActive && <Button onClick={clearFilters}>ล้างตัวกรอง</Button>}
        </TableToolbar>

        {rows.length ? (
          <div className="divide-y divide-border">
            <div
              className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_120px_110px] items-center gap-4 bg-muted/30 px-5 py-2.5 text-xs font-semibold text-muted-foreground md:grid"
              aria-hidden="true"
            >
              <span>ข่าวสาร</span>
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
                  <div className="grid min-w-0 grid-cols-[3.25rem_minmax(0,1fr)] items-center gap-3 [overflow-wrap:anywhere]">
                    <div className="grid h-[3.25rem] place-items-center overflow-hidden rounded-[0.65rem] bg-muted text-muted-foreground [&>img]:size-full [&>img]:object-cover">
                      <PublicImage
                        key={item.coverUrl}
                        src={publicImageSource(item.coverUrl)}
                        fallback={<Newspaper size={21} aria-hidden="true" />}
                      />
                    </div>
                    <div className="min-w-0">
                      <strong className="block text-sm font-semibold text-foreground">
                        {item.name}
                      </strong>
                      {item.summary && (
                        <small className="line-clamp-1 text-muted-foreground">{item.summary}</small>
                      )}
                    </div>
                  </div>
                  <div className="min-w-0 text-xs">
                    <span className="block font-medium text-foreground">
                      {item.category}
                      {item.pinned && (
                        <span className="ms-[0.35rem] inline-flex flex-wrap items-center gap-[0.45rem] text-muted-foreground">
                          <Pin size={12} aria-hidden="true" /> ปักหมุด
                        </span>
                      )}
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
                      className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted/50"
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
            {data.news.length === 0 && !readOnly && (
              <div className="mt-[0.85rem] flex justify-center">
                <Action primary href={base + '/new'}>
                  สร้างข่าวแรก
                </Action>
              </div>
            )}
          </div>
        )}

        <TableFooter
          ariaLabel="หน้ารายการข่าว"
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
  const [draftId, setDraftId] = useState(article?.id);
  const [title, setTitle] = useState(article?.name ?? '');
  const [dirty, setDirty] = useState(false);
  const [leaveHref, setLeaveHref] = useState<string>();
  const [coverRemoved, setCoverRemoved] = useState(false);
  const [status, setStatus] = useState<Article['status']>(article?.status ?? 'draft');
  const [when, setWhen] = useState(toBangkok(article?.publishedAt));
  const [isTicker, setIsTicker] = useState(Boolean(article?.isTicker));
  const [tickerExpiry, setTickerExpiry] = useState(
    toBangkok(article?.tickerExpiresAt ?? undefined),
  );
  const [cover, setCover] = useState(() => {
    const src = article?.coverUrl;
    return src ? { name: 'ภาพปกปัจจุบัน', src } : undefined;
  });
  const [fileReads, setFileReads] = useState(0);
  const [modal, setModal] = useState<'preview' | 'delete'>();
  const [preview, setPreview] = useState<NewsCommand>();
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const form = useRef<HTMLFormElement>(null);
  const content = useRef<HTMLTextAreaElement>(null);
  const busy = useRef(false);
  const suggestedSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 55)
    .replace(/^-+|-+$/g, '');
  const fallbackSlug = useRef('');
  const pendingChanges = dirty || fileReads > 0;
  useEffect(() => {
    if (!pendingChanges) return;
    const confirmUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', confirmUnload);
    return () => window.removeEventListener('beforeunload', confirmUnload);
  }, [pendingChanges]);
  const mutation = useMutation({
    mutationFn: async (input?: NewsCommand) => {
      const epoch = session.getSnapshot().epoch;
      if (input) {
        await adapter.saveNews(
          data.event.slug,
          draftId,
          input,
          coverRemoved ? null : cover?.src,
          (id, coverUrl) => {
            if (session.getSnapshot().epoch !== epoch) return;
            setDraftId(id);
            if (coverUrl) setCover({ name: 'ภาพปกปัจจุบัน', src: coverUrl });
          },
        );
      } else if (draftId) {
        await adapter.deleteNews(data.event.slug, draftId);
      }
      await refresh();
      return epoch;
    },
    onSuccess: (epoch) => {
      if (state.epoch !== epoch || session.getSnapshot().epoch !== epoch || !session.current())
        return;
      setModal(undefined);
      setDirty(false);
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
    fallbackSlug.current ||= `news-${Date.now().toString(36)}`;
    return {
      title: String(fields.get('title') ?? ''),
      slug:
        String(fields.get('slug') ?? '').trim() ||
        (suggestedSlug.length > 1 ? suggestedSlug : fallbackSlug.current),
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
      publishedAt:
        status === 'scheduled'
          ? fromBangkok(when)
          : status === 'published' && article?.status === 'published'
            ? article.publishedAt || null
            : null,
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
    setDirty(true);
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
      subtitle={article ? article.name : 'เขียนข่าว ตรวจตัวอย่าง แล้วเลือกเวลาเผยแพร่'}
      onNavigate={(href) => {
        if (busy.current) return false;
        if (!pendingChanges || readOnly) return true;
        setLeaveHref(href);
        return false;
      }}
    >
      {readOnly && !article ? (
        <div className="flex flex-wrap items-end gap-2 [&>*]:flex-[1_1_100%] min-[601px]:[&>*]:flex-[0_1_auto]">
          <Action href={base}>กลับรายการข่าว</Action>
        </div>
      ) : (
        <Card asChild>
          <form
            ref={form}
            className="grid min-w-0 content-start gap-3"
            onChangeCapture={() => setDirty(true)}
            onSubmit={submit}
            noValidate
          >
            {mutation.isError ? (
              <ErrorNotice error={mutation.error} />
            ) : (
              error && <Notice kind="error">{error}</Notice>
            )}
            <fieldset
              className="grid min-w-0 content-start gap-3 border-0 p-0"
              disabled={readOnly || mutation.isPending}
            >
              <div className="grid items-start gap-4 min-[1050px]:grid-cols-[minmax(0,1.8fr)_minmax(265px,1fr)]">
                <Card asChild>
                  <section
                    className="grid min-w-0 content-start gap-3 p-[clamp(1rem,2vw,1.5rem)] [overflow-wrap:anywhere] [&>h2]:text-[1.15rem] [&>h2]:font-bold [&_textarea]:min-h-60 [&_textarea]:resize-y"
                    aria-labelledby="news-content-title"
                  >
                    <h2 id="news-content-title">เขียนข่าว</h2>
                    <FormField label="หัวข้อข่าว" error={errors.title}>
                      <Input
                        name="title"
                        required
                        maxLength={255}
                        value={title}
                        onChange={(ev) => setTitle(ev.target.value)}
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
                    <div>
                      <FormField label="Slug" error={errors.slug}>
                        <Input
                          name="slug"
                          maxLength={64}
                          defaultValue={article?.slug}
                          placeholder={
                            suggestedSlug.length > 1 ? suggestedSlug : 'สร้างอัตโนมัติเมื่อบันทึก'
                          }
                          autoCapitalize="none"
                          spellCheck={false}
                        />
                      </FormField>
                      <small className="text-sm text-muted-foreground">
                        เว้นว่างเพื่อสร้างลิงก์อัตโนมัติ หรือระบุด้วย a–z, 0–9 และขีดกลาง
                      </small>
                    </div>
                    <div className="grid max-w-[690px] content-start gap-3">
                      <div
                        className="flex flex-wrap items-end gap-2 [&>*]:flex-auto"
                        role="group"
                        aria-label="เครื่องมือจัดรูปแบบ"
                      >
                        <Button onClick={() => format('**', '**')}>ตัวหนา</Button>
                        <Button onClick={() => format('*', '*')}>ตัวเอียง</Button>
                        <Button onClick={() => format('\n- ', '')}>รายการ</Button>
                        <Button onClick={() => format('[', '](https://)')}>ลิงก์</Button>
                      </div>
                      <FormField label="เนื้อหา" error={errors.content}>
                        <Textarea
                          ref={content}
                          value={body}
                          onChange={(ev) => setBody(ev.target.value)}
                          rows={5}
                          maxLength={100_000}
                          required
                        />
                      </FormField>
                      <small>ใช้เครื่องมือจัดรูปแบบแล้วกดดูตัวอย่างข่าวเพื่อตรวจความเรียบร้อย</small>
                    </div>
                  </section>
                </Card>
                <div className="grid content-start gap-3">
                  <Card asChild>
                    <section
                      className="grid min-w-0 content-start gap-3 p-[clamp(1rem,2vw,1.5rem)] [overflow-wrap:anywhere] [&>h2]:text-[1.15rem] [&>h2]:font-bold [&_textarea]:min-h-60 [&_textarea]:resize-y"
                      aria-labelledby="news-publish-title"
                    >
                      <h2 id="news-publish-title">การเผยแพร่</h2>
                      <p className="text-sm text-muted-foreground">
                        {status === 'scheduled'
                          ? 'ข่าวจะแสดงเมื่อถึงเวลาที่กำหนด'
                          : status === 'published'
                            ? 'ผู้อ่านจะเห็นข่าวเมื่อบันทึกในงานที่เปิดสาธารณะ'
                            : 'ข่าวยังไม่แสดงบนหน้าสาธารณะ'}
                      </p>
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
                      {status === 'scheduled' && (
                        <div className="grid content-start gap-3">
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
                      )}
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
                    </section>
                  </Card>
                  <Card asChild>
                    <section
                      className="grid min-w-0 content-start gap-3 p-[clamp(1rem,2vw,1.5rem)] [overflow-wrap:anywhere] [&>h2]:text-[1.15rem] [&>h2]:font-bold [&_textarea]:min-h-60 [&_textarea]:resize-y"
                      aria-labelledby="news-cover-title"
                    >
                      <h2 id="news-cover-title">ภาพปก</h2>
                      <ImageField
                        label="ภาพปกข่าว"
                        compactTitle="ภาพปกข่าว"
                        asset={cover && { ...cover, src: publicImageSource(cover.src) ?? '' }}
                        byteLimit={2 * 1024 * 1024}
                        onChange={(asset) => {
                          setCover(asset);
                          setCoverRemoved(!asset);
                          setDirty(true);
                        }}
                        onReading={(count) => setFileReads((previous) => previous + count)}
                      />
                      <small className="text-sm text-muted-foreground">
                        PNG, JPEG หรือ WebP สูงสุด 2 MB
                      </small>
                    </section>
                  </Card>
                </div>
              </div>
              <div className="flex flex-wrap items-end gap-2 rounded-xl border border-border bg-card p-[0.8rem] [&>*]:flex-auto min-[1050px]:[&>*]:flex-none">
                <Button primary type="submit" disabled={fileReads > 0}>
                  {mutation.isPending
                    ? 'กำลังบันทึก…'
                    : mode === 'real'
                      ? article?.status === 'published' && status === 'published'
                        ? 'บันทึกการเปลี่ยนแปลง'
                        : saveLabels[status]
                      : 'บันทึก (จำลอง)'}
                </Button>
                <Button
                  disabled={fileReads > 0}
                  onClick={() => {
                    if (!form.current) return;
                    setPreview(values(form.current));
                    setModal('preview');
                  }}
                >
                  <Eye size={16} aria-hidden="true" /> ดูตัวอย่างข่าว
                </Button>
                {draftId && <Button onClick={() => setModal('delete')}>ลบข่าว</Button>}
              </div>
            </fieldset>
            {!mutation.isPending && (
              <div className="flex flex-wrap items-end gap-2 [&>*]:flex-[1_1_100%] min-[601px]:[&>*]:flex-[0_1_auto]">
                {readOnly && article && (
                  <Button
                    onClick={() => {
                      setPreview({
                        title: article.name,
                        slug: article.slug,
                        category: article.category,
                        content: article.body,
                        status: article.status,
                        publishedAt: article.publishedAt || null,
                        isPinned: article.pinned,
                      });
                      setModal('preview');
                    }}
                  >
                    <Eye size={16} aria-hidden="true" /> ดูตัวอย่างข่าว
                  </Button>
                )}
                {article?.status === 'published' &&
                  data.event.visibility === 'public' &&
                  ['active', 'archived'].includes(data.event.status) && (
                    <Action
                      href={eventPath(data.event.slug, `/news/${encodeURIComponent(article.slug)}`)}
                    >
                      เปิดข่าวสาธารณะ
                    </Action>
                  )}
                <Action href={base}>
                  <ArrowLeft size={16} aria-hidden="true" /> กลับรายการข่าว
                </Action>
              </div>
            )}
          </form>
        </Card>
      )}
      {leaveHref && (
        <Modal title="ยังไม่ได้บันทึกข่าว" onClose={() => setLeaveHref(undefined)}>
          <p>หากออกจากหน้านี้ การแก้ไขที่ยังไม่บันทึกจะหายไป</p>
          <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
            <Button primary onClick={() => router.push(leaveHref)}>
              ออกจากหน้า
            </Button>
            <Button onClick={() => setLeaveHref(undefined)}>แก้ไขต่อ</Button>
          </div>
        </Modal>
      )}
      {modal === 'preview' && preview && (
        <Modal title="ตัวอย่างข่าว" onClose={() => setModal(undefined)}>
          <StatusChip>{labels[preview.status]}</StatusChip>
          <article className="grid content-start gap-3">
            <h3>{preview.title || 'ยังไม่มีหัวข้อข่าว'}</h3>
            <PublicationTime value={preview.publishedAt} />
            <PublicImage
              src={publicImageSource(cover?.src)}
              className="max-h-80 w-full rounded-xl object-cover"
            />
            <NewsContent body={preview.content} serviceHtml={mode === 'real'} draft />
          </article>
        </Modal>
      )}
      {modal === 'delete' && draftId && (
        <Modal
          title="ยืนยันลบข่าว"
          onClose={() => setModal(undefined)}
          closeDisabled={mutation.isPending}
        >
          {mutation.isError && <ErrorNotice error={mutation.error} />}
          <p>
            {article?.name ??
              form.current?.querySelector<HTMLInputElement>('input[name="title"]')?.value}
          </p>
          <Notice kind="warning">ข่าวจะหายจากรายการและหน้าสาธารณะ ระบบจะเก็บระเบียนไว้</Notice>
          <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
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
