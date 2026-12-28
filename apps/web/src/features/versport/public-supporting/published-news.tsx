'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useId } from 'react';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShadcnInput } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { newsCategory } from '../../../lib/api-client';
import type { PublishedEvent } from '../public-event-profile';
import { Heading, PublicShareButton } from '../public-competition/controls';
import { eventPath } from '../routes';
import { dateLabel } from '../ui';
import { MissingDetail, PublicImage, publishedAsset } from './components';
import { readArticle, readNews, readTickers, type PublicNews } from './content-api';
import { ContentResult, usePublicContent } from './content-query';
import { PublishedRichText } from './published-rich-text';

function newsPath(base: string, page: number, category: string) {
  const params = new URLSearchParams();
  if (page > 1) params.set('page', String(page));
  if (category) params.set('category', category);
  return params.size ? `${base}?${params}` : base;
}

function EmptyPanel({ children }: { children: string }) {
  return (
    <Card
      role="status"
      className="border-dashed border-border bg-muted/35 px-4 py-8 text-center text-sm text-muted-foreground shadow-none"
    >
      {children}
    </Card>
  );
}

function NewsCards({ items, base, list }: { items: PublicNews[]; base: string; list: string }) {
  return (
    <div className="grid gap-3">
      {items.map((item) => (
        <Card
          key={item.slug}
          asChild
          className="group border-border bg-card transition-all duration-150 hover:border-accent-foreground/40 hover:bg-accent/40 hover:shadow-md"
        >
          <Link
            className="grid min-h-[100px] min-w-0 content-center gap-1 rounded-2xl p-4 [overflow-wrap:anywhere] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            href={`${base}/${encodeURIComponent(item.slug)}${list.slice(base.length)}`}
          >
            <span className="text-xs font-semibold text-accent-foreground">
              {item.category}
              {item.isPinned && ' · ปักหมุด'}
            </span>
            <strong className="text-sm font-bold text-foreground sm:text-base">{item.title}</strong>
            {item.publishedAt && (
              <time dateTime={item.publishedAt} className="text-xs text-muted-foreground">
                {dateLabel(item.publishedAt, 'long')}
              </time>
            )}
          </Link>
        </Card>
      ))}
    </div>
  );
}

function NewsList({
  event,
  base,
  category,
  page,
}: {
  event: PublishedEvent;
  base: string;
  category: string;
  page: number;
}) {
  const router = useRouter();
  const categoryId = useId();
  const query = usePublicContent([event.slug, 'news', page, category], (signal) =>
    readNews(event, page, category, signal),
  );
  const list = newsPath(base, page, category);
  return (
    <div className="grid min-w-0 content-start gap-4 [overflow-wrap:anywhere]">
      <Heading title="ข่าวสาร">ข่าวประกาศจากผู้จัดการแข่งขัน</Heading>
      <form
        className="flex flex-wrap items-end justify-between gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const value = new FormData(event.currentTarget).get('category');
          router.push(newsPath(base, 1, typeof value === 'string' ? newsCategory(value) : ''));
        }}
      >
        <div className="grid min-w-0 flex-[0_1_14rem] content-start gap-1.5">
          <Label htmlFor={categoryId}>หมวดหมู่</Label>
          <ShadcnInput
            id={categoryId}
            key={category}
            name="category"
            defaultValue={category}
            maxLength={64}
            placeholder="เช่น ประกาศ"
            className="min-h-[44px] rounded-xl border-border bg-card text-foreground"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ShadcnButton
            type="submit"
            variant="outline"
            className="justify-start rounded-xl border-border bg-card px-4 text-sm font-semibold text-foreground shadow-none hover:bg-accent"
          >
            กรองข่าว
          </ShadcnButton>
          {category && (
            <ShadcnButton
              asChild
              variant="outline"
              className="justify-start rounded-xl border-border bg-card px-4 text-sm font-semibold text-foreground shadow-none hover:bg-accent"
            >
              <Link href={base}>กลับข่าวทั้งหมด</Link>
            </ShadcnButton>
          )}
        </div>
      </form>
      <ContentResult query={query}>
        {({ items, pagination }) => (
          <>
            {items.length > 0 ? (
              <NewsCards items={items} base={base} list={list} />
            ) : (
              <EmptyPanel>
                {pagination.total > 0
                  ? 'ไม่พบข่าวในหน้านี้'
                  : category
                    ? 'ไม่พบข่าวในหมวดหมู่นี้'
                    : 'ยังไม่มีข่าวเผยแพร่'}
              </EmptyPanel>
            )}
            {(pagination.totalPages > 1 || page > 1) && (
              <nav className="flex flex-wrap items-center gap-2.5" aria-label="หน้าข่าวสาร">
                {page > 1 && (
                  <ShadcnButton
                    asChild
                    variant="outline"
                    className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
                  >
                    <Link
                      href={newsPath(
                        base,
                        Math.min(page - 1, pagination.totalPages || 1),
                        category,
                      )}
                    >
                      หน้าก่อนหน้า
                    </Link>
                  </ShadcnButton>
                )}
                {page <= pagination.totalPages && (
                  <span className="text-sm text-muted-foreground">
                    หน้า {page} / {pagination.totalPages}
                  </span>
                )}
                {page < pagination.totalPages && (
                  <ShadcnButton
                    asChild
                    variant="outline"
                    className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
                  >
                    <Link href={newsPath(base, page + 1, category)}>หน้าถัดไป</Link>
                  </ShadcnButton>
                )}
              </nav>
            )}
          </>
        )}
      </ContentResult>
    </div>
  );
}

function Article({ event, slug, list }: { event: PublishedEvent; slug: string; list: string }) {
  const query = usePublicContent([event.slug, 'article', slug], (signal) =>
    readArticle(event, slug, signal),
  );
  return (
    <div className="grid min-w-0 content-start gap-4 [overflow-wrap:anywhere]">
      <Heading title="ข่าวสาร" />
      <ContentResult
        query={query}
        missing={<MissingDetail message="ไม่พบข่าวที่เผยแพร่" back={list} label="กลับข่าวสาร" />}
      >
        {(item) => (
          <>
            <Card
              asChild
              className="grid min-w-0 content-start gap-3 border-border bg-card p-5 [overflow-wrap:anywhere]"
            >
              <article>
                <h2 className="text-[1.375rem] font-bold leading-[1.9rem] text-foreground">
                  {item.title}
                </h2>
                <p className="m-0 text-xs font-semibold text-accent-foreground">
                  {item.category}
                  {item.isPinned && ' · ปักหมุด'}
                </p>
                {item.publishedAt && (
                  <time dateTime={item.publishedAt} className="text-xs text-muted-foreground">
                    {dateLabel(item.publishedAt, 'long')} · เผยแพร่แล้ว
                  </time>
                )}
                <PublicImage
                  key={item.coverImage}
                  src={publishedAsset(item.coverImage, event.id, 'news/covers')}
                  className="max-h-80 w-full rounded-xl object-cover"
                />
                <PublishedRichText body={item.content} />
              </article>
            </Card>
            <div className="flex flex-wrap items-center gap-2.5">
              <ShadcnButton
                asChild
                variant="outline"
                className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
              >
                <Link href={list}>กลับข่าวสาร</Link>
              </ShadcnButton>
              <PublicShareButton
                path={eventPath(event.slug, `/news/${encodeURIComponent(item.slug)}`)}
                label="แชร์ข่าว / QR"
                title="แชร์ข่าวสาร"
              />
            </div>
          </>
        )}
      </ContentResult>
    </div>
  );
}

export function PublishedNews({
  event,
  resourceId,
}: {
  event: PublishedEvent;
  resourceId?: string;
}) {
  const params = useSearchParams();
  const base = eventPath(event.slug, '/news');
  const category = newsCategory(params.get('category') ?? '');
  const rawPage = params.get('page') ?? '';
  const page = /^[1-9]\d{0,5}$/.test(rawPage) ? Number(rawPage) : 1;
  return resourceId ? (
    <Article event={event} slug={resourceId} list={newsPath(base, page, category)} />
  ) : (
    <NewsList event={event} base={base} category={category} page={page} />
  );
}

export function HomepageAnnouncements({ event }: { event: PublishedEvent }) {
  const base = eventPath(event.slug, '/news');
  const news = usePublicContent([event.slug, 'home-news'], (signal) =>
    readNews(event, 1, '', signal, 3),
  );
  const tickers = usePublicContent([event.slug, 'tickers'], (signal) => readTickers(event, signal));
  return (
    <div className="grid min-w-0 content-start gap-4 [overflow-wrap:anywhere]">
      <section className="grid gap-3">
        <h2 className="text-lg font-extrabold tracking-tight text-foreground">ข่าวปักหมุด</h2>
        <ContentResult query={news}>
          {({ items }) => {
            const pinned = items.filter((item) => item.isPinned);
            return pinned.length ? (
              <NewsCards items={pinned} base={base} list={base} />
            ) : (
              <EmptyPanel>ยังไม่มีข่าวปักหมุด</EmptyPanel>
            );
          }}
        </ContentResult>
        <ShadcnButton
          asChild
          variant="outline"
          className="justify-self-start rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
        >
          <Link href={base}>ดูข่าวทั้งหมด</Link>
        </ShadcnButton>
      </section>
      <section className="grid gap-3">
        <h2 className="text-lg font-extrabold tracking-tight text-foreground">ประกาศล่าสุด</h2>
        <ContentResult query={tickers}>
          {(items) => {
            const active = items.filter(
              (item) => !item.tickerExpiresAt || Date.parse(item.tickerExpiresAt) > Date.now(),
            );
            return active.length ? (
              <Card
                asChild
                className="grid min-w-0 content-start gap-3 border-border bg-card p-5 [overflow-wrap:anywhere]"
              >
                <ul>
                  {active.map((item) => (
                    <li key={item.slug}>
                      <Link
                        href={`${base}/${encodeURIComponent(item.slug)}`}
                        className="inline-flex min-h-[44px] items-center text-sm font-semibold text-accent-foreground underline-offset-4 hover:underline"
                      >
                        {item.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            ) : (
              <EmptyPanel>ยังไม่มีประกาศที่กำลังแสดง</EmptyPanel>
            );
          }}
        </ContentResult>
      </section>
    </div>
  );
}
