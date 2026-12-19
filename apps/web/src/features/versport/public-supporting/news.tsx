'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import type { EventData } from '../contracts';
import { Heading, FilterSelect } from '../public-competition/controls';
import { eventPath } from '../routes';
import { Action, dateLabel, Empty, Share } from '../ui';
import { MissingDetail, PublicImage, publicImageSource } from './components';
import { NewsContent } from './news-content';

export function News({
  data,
  resourceId,
  real = false,
}: {
  data: Pick<EventData, 'event' | 'news'>;
  resourceId?: string;
  real?: boolean;
}) {
  const params = useSearchParams();
  const base = eventPath(data.event.slug, '/news');
  const category = params.get('category') ?? '';
  const list = category ? `${base}?category=${encodeURIComponent(category)}` : base;
  if (resourceId) {
    const news = data.news.find((item) => item.slug === resourceId);
    return (
      <>
        <Heading title={news?.name ?? 'ข่าวสาร'}>
          {news && [news.category, news.pinned && 'ปักหมุด'].filter(Boolean).join(' · ')}
        </Heading>
        {news ? (
          <>
            <article className="vs-card vs-supporting-panel">
              {news.publishedAt && (
                <time dateTime={news.publishedAt}>
                  {dateLabel(news.publishedAt, 'long')} · เผยแพร่แล้ว
                </time>
              )}
              <PublicImage
                key={news.coverUrl}
                src={publicImageSource(news.coverUrl)}
                className="vs-cover"
              />
              <NewsContent body={news.body} serviceHtml={real} />
            </article>
            {!real && (
              <Action href={eventPath(data.event.slug, '/schedule')}>ดูตารางการแข่งขัน</Action>
            )}
            <Action href={list}>กลับข่าวสาร</Action>
            <Share path={`${base}/${encodeURIComponent(news.slug)}`} label="แชร์ข่าว / QR" />
          </>
        ) : (
          <MissingDetail message="ไม่พบข่าวที่เผยแพร่" back={list} label="กลับข่าวสาร" />
        )}
      </>
    );
  }
  const categories = [...new Set(data.news.map((item) => item.category))].filter(Boolean);
  const items = data.news
    .filter((item) => !category || item.category === category)
    .sort(
      (a, b) => Number(b.pinned) - Number(a.pinned) || b.publishedAt.localeCompare(a.publishedAt),
    );
  if (!items.length) {
    return (
      <>
        <Heading title="ข่าวสาร">{category ? 'ไม่มีข่าวตรงกับหมวดหมู่' : undefined}</Heading>
        <div className="vs-card vs-supporting-panel vs-news-empty">
          <Empty>
            <strong>{category ? 'ไม่พบข่าวในหมวดหมู่นี้' : 'ยังไม่มีข่าวเผยแพร่'}</strong>
            {category && <span>ลองเลือกหมวดหมู่อื่นหรือแสดงทั้งหมด</span>}
          </Empty>
        </div>
        {category && <Action href={base}>กลับข่าวทั้งหมด</Action>}
      </>
    );
  }
  return (
    <>
      <Heading title="ข่าวสาร">ข่าวประกาศจากผู้จัดการแข่งขัน</Heading>
      {categories.length > 0 && (
        <div className="vs-supporting-filters">
          <Link href={base} className="vs-button" aria-current={!category ? 'page' : undefined}>
            ทั้งหมด
          </Link>
          <label className="vs-competition-select">
            <FilterSelect
              aria-label="หมวดหมู่"
              all="ทุกหมวดหมู่"
              options={categories.map((value) => [value, value])}
              value={category}
              onChange={(event) => {
                const value = event.target.value;
                window.history.pushState(
                  null,
                  '',
                  value ? `${base}?category=${encodeURIComponent(value)}` : base,
                );
              }}
            />
          </label>
        </div>
      )}
      {items.map((item) => (
        <Link
          key={item.id}
          className="vs-card vs-supporting-news"
          href={`${base}/${encodeURIComponent(item.slug)}${category ? `?category=${encodeURIComponent(category)}` : ''}`}
        >
          <span className="vs-supporting-accent">
            {item.category}
            {item.pinned && ' · ปักหมุด'}
          </span>
          <strong>{item.name}</strong>
          {item.summary && <p className="line-clamp-2 text-sm">{item.summary}</p>}
          {item.publishedAt && (
            <time dateTime={item.publishedAt}>{dateLabel(item.publishedAt, 'long')}</time>
          )}
        </Link>
      ))}
    </>
  );
}
