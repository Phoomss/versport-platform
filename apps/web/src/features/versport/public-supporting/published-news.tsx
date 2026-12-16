'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { newsCategory } from '../../../lib/api-client';
import type { PublishedEvent } from '../public-event-profile';
import { Heading } from '../public-competition/controls';
import { Button, FormField, Input } from '../primitives';
import { eventPath } from '../routes';
import { Action, dateLabel, Empty, Share } from '../ui';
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

function NewsCards({ items, base, list }: { items: PublicNews[]; base: string; list: string }) {
  return items.map((item) => (
    <Link
      className="vs-card vs-supporting-news"
      key={item.slug}
      href={`${base}/${encodeURIComponent(item.slug)}${list.slice(base.length)}`}
    >
      <span className="vs-supporting-accent">
        {item.category}
        {item.isPinned && ' · ปักหมุด'}
      </span>
      <strong>{item.title}</strong>
      {item.publishedAt && (
        <time dateTime={item.publishedAt}>{dateLabel(item.publishedAt, 'long')}</time>
      )}
    </Link>
  ));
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
  const query = usePublicContent([event.slug, 'news', page, category], (signal) =>
    readNews(event, page, category, signal),
  );
  const list = newsPath(base, page, category);
  return (
    <>
      <Heading title="ข่าวสาร">ข่าวประกาศจากผู้จัดการแข่งขัน</Heading>
      <form
        className="vs-supporting-filters"
        onSubmit={(event) => {
          event.preventDefault();
          const value = new FormData(event.currentTarget).get('category');
          router.push(newsPath(base, 1, typeof value === 'string' ? newsCategory(value) : ''));
        }}
      >
        <FormField label="หมวดหมู่">
          <Input
            key={category}
            name="category"
            defaultValue={category}
            maxLength={64}
            placeholder="เช่น ประกาศ"
          />
        </FormField>
        <Button type="submit">กรองข่าว</Button>
        {category && <Action href={base}>กลับข่าวทั้งหมด</Action>}
      </form>
      <ContentResult query={query}>
        {({ items, pagination }) => (
          <>
            {items.length > 0 ? (
              <NewsCards items={items} base={base} list={list} />
            ) : (
              <Empty>
                {pagination.total > 0
                  ? 'ไม่พบข่าวในหน้านี้'
                  : category
                    ? 'ไม่พบข่าวในหมวดหมู่นี้'
                    : 'ยังไม่มีข่าวเผยแพร่'}
              </Empty>
            )}
            {(pagination.totalPages > 1 || page > 1) && (
              <nav className="vs-actions" aria-label="หน้าข่าวสาร">
                {page > 1 && (
                  <Action
                    href={newsPath(base, Math.min(page - 1, pagination.totalPages || 1), category)}
                  >
                    หน้าก่อนหน้า
                  </Action>
                )}
                {page <= pagination.totalPages && (
                  <span>
                    หน้า {page} / {pagination.totalPages}
                  </span>
                )}
                {page < pagination.totalPages && (
                  <Action href={newsPath(base, page + 1, category)}>หน้าถัดไป</Action>
                )}
              </nav>
            )}
          </>
        )}
      </ContentResult>
    </>
  );
}

function Article({ event, slug, list }: { event: PublishedEvent; slug: string; list: string }) {
  const query = usePublicContent([event.slug, 'article', slug], (signal) =>
    readArticle(event, slug, signal),
  );
  return (
    <>
      <Heading title="ข่าวสาร" />
      <ContentResult
        query={query}
        missing={<MissingDetail message="ไม่พบข่าวที่เผยแพร่" back={list} label="กลับข่าวสาร" />}
      >
        {(item) => (
          <>
            <article className="vs-card vs-supporting-panel">
              <h2 className="vs-news-title">{item.title}</h2>
              <p>
                {item.category}
                {item.isPinned && ' · ปักหมุด'}
              </p>
              {item.publishedAt && (
                <time dateTime={item.publishedAt}>
                  {dateLabel(item.publishedAt, 'long')} · เผยแพร่แล้ว
                </time>
              )}
              <PublicImage
                key={item.coverImage}
                src={publishedAsset(item.coverImage, event.id, 'news/covers')}
                className="vs-cover"
              />
              <PublishedRichText body={item.content} />
            </article>
            <Action href={list}>กลับข่าวสาร</Action>
            <Share
              path={eventPath(event.slug, `/news/${encodeURIComponent(item.slug)}`)}
              label="แชร์ข่าว / QR"
            />
          </>
        )}
      </ContentResult>
    </>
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
    <>
      <section className="vs-stack">
        <h2>ข่าวปักหมุด</h2>
        <ContentResult query={news}>
          {({ items }) => {
            const pinned = items.filter((item) => item.isPinned);
            return pinned.length ? (
              <NewsCards items={pinned} base={base} list={base} />
            ) : (
              <Empty>ยังไม่มีข่าวปักหมุด</Empty>
            );
          }}
        </ContentResult>
        <Action href={base}>ดูข่าวทั้งหมด</Action>
      </section>
      <section className="vs-stack">
        <h2>ประกาศล่าสุด</h2>
        <ContentResult query={tickers}>
          {(items) => {
            const active = items.filter(
              (item) => !item.tickerExpiresAt || Date.parse(item.tickerExpiresAt) > Date.now(),
            );
            return active.length ? (
              <ul className="vs-card vs-supporting-panel">
                {active.map((item) => (
                  <li key={item.slug}>
                    <Link href={`${base}/${encodeURIComponent(item.slug)}`}>{item.title}</Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>ยังไม่มีประกาศที่กำลังแสดง</Empty>
            );
          }}
        </ContentResult>
      </section>
    </>
  );
}
