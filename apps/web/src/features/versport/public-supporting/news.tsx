'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CalendarDays, ChevronRight, Megaphone, Newspaper, Pin } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { EventData } from '../contracts';
import { Heading, PublicShareButton } from '../public-competition/controls';
import { eventPath } from '../routes';
import { dateLabel } from '../ui';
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
  const listHref = category ? `${base}?category=${encodeURIComponent(category)}` : base;

  if (resourceId) {
    const news = data.news.find((item) => item.slug === resourceId);
    if (!news) {
      return (
        <div className="space-y-5">
          <Heading title="ข่าวสาร" backHref={listHref} backLabel="กลับข่าวสาร" />
          <MissingDetail message="ไม่พบข่าวที่เผยแพร่" back={listHref} label="กลับข่าวสาร" />
        </div>
      );
    }

    return (
      <div className="space-y-5">
        <Heading
          title={news.name}
          backHref={listHref}
          backLabel="กลับข่าวสาร"
          badge={
            news.pinned ? (
              <Badge className="rounded-full bg-[#e0f0da] px-2.5 py-0.5 text-xs font-semibold text-[#1f4f2d]">
                <Pin className="mr-1 h-3 w-3" aria-hidden="true" />
                ปักหมุด
              </Badge>
            ) : undefined
          }
        >
          {[news.category, news.publishedAt && `${dateLabel(news.publishedAt, 'long')}`]
            .filter(Boolean)
            .join(' · ')}
        </Heading>

        <Card className="space-y-4 border-[#e3e8e1] bg-white p-5 shadow-[0_1px_3px_rgba(17,23,16,0.03)] sm:p-6">
          <PublicImage
            key={news.coverUrl}
            src={publicImageSource(news.coverUrl)}
            className="max-h-80 w-full rounded-xl object-cover"
          />
          <div className="text-sm leading-relaxed text-[#232d25] sm:text-base [&_p+p]:mt-3">
            <NewsContent body={news.body} serviceHtml={real} />
          </div>
        </Card>

        <div className="flex flex-wrap items-center gap-3">
          <PublicShareButton
            path={`${base}/${encodeURIComponent(news.slug)}`}
            label="แชร์ข่าว / QR"
            title="แชร์ข่าวสาร"
            primary
          />
          <ShadcnButton
            asChild
            variant="outline"
            className="rounded-xl border-[#cdd5cb] bg-white text-sm font-semibold text-[#111710] shadow-none hover:bg-[#f2f6f0]"
          >
            <Link href={eventPath(data.event.slug, '/schedule')}>
              <CalendarDays className="h-4 w-4 text-[#2c5238]" aria-hidden="true" />
              <span>ดูตารางการแข่งขัน</span>
            </Link>
          </ShadcnButton>
        </div>
      </div>
    );
  }

  const categories = [...new Set(data.news.map((item) => item.category))].filter(Boolean);
  const items = data.news
    .filter((item) => !category || item.category === category)
    .sort(
      (a, b) => Number(b.pinned) - Number(a.pinned) || b.publishedAt.localeCompare(a.publishedAt),
    );

  return (
    <div className="space-y-5">
      <Heading
        title="ข่าวสารและประกาศ"
        badge={
          <Badge className="rounded-full bg-[#eaf1e8] px-3 py-0.5 text-xs font-semibold text-[#235431]">
            {items.length} ข่าว
          </Badge>
        }
      >
        ข่าวประกาศและอัปเดตสำคัญจากผู้จัดการแข่งขัน
      </Heading>

      {/* Category Pills */}
      {categories.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="กรองตามหมวดหมู่ข่าว"
        >
          <ShadcnButton
            asChild
            variant="outline"
            size="sm"
            className={cn(
              'rounded-full px-4 text-xs font-semibold shadow-none sm:text-sm',
              !category
                ? 'border-[#44634f] bg-[#44634f] text-white hover:bg-[#385341] hover:text-white'
                : 'border-[#d6ddd4] bg-white text-[#232d25] hover:bg-[#f2f6f0]',
            )}
          >
            <Link href={base} aria-current={!category ? 'page' : undefined}>
              ทั้งหมด
            </Link>
          </ShadcnButton>
          {categories.map((cat) => {
            const active = category === cat;
            return (
              <ShadcnButton
                key={cat}
                asChild
                variant="outline"
                size="sm"
                className={cn(
                  'rounded-full px-4 text-xs font-semibold shadow-none sm:text-sm',
                  active
                    ? 'border-[#44634f] bg-[#44634f] text-white hover:bg-[#385341] hover:text-white'
                    : 'border-[#d6ddd4] bg-white text-[#232d25] hover:bg-[#f2f6f0]',
                )}
              >
                <Link
                  href={`${base}?category=${encodeURIComponent(cat)}`}
                  aria-current={active ? 'page' : undefined}
                >
                  {cat}
                </Link>
              </ShadcnButton>
            );
          })}
        </div>
      )}

      {/* News Cards Grid */}
      {items.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {items.map((item) => {
            const cover = publicImageSource(item.coverUrl);
            return (
              <Card
                key={item.id}
                asChild
                className="group overflow-hidden border-[#e3e8e1] bg-white shadow-[0_1px_3px_rgba(17,23,16,0.03)] transition-all duration-150 hover:border-[#b7cab2] hover:shadow-[0_8px_24px_rgba(17,23,16,0.06)]"
              >
                <Link
                  href={`${base}/${encodeURIComponent(item.slug)}${category ? `?category=${encodeURIComponent(category)}` : ''}`}
                  className="flex flex-col rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#44634f]"
                >
                  {cover && (
                    <PublicImage
                      src={cover}
                      className="h-44 w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                  )}
                  <div className="flex flex-1 items-start gap-3.5 p-4 sm:p-5">
                    {!cover && (
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#eaf1e8] text-[#2c5238]"
                        aria-hidden="true"
                      >
                        {item.pinned ? (
                          <Pin className="h-5 w-5" />
                        ) : (
                          <Megaphone className="h-5 w-5" />
                        )}
                      </div>
                    )}
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge className="rounded-full bg-[#eaf1e8] px-2.5 py-0.5 text-[0.7rem] font-semibold text-[#235431]">
                          {item.category}
                        </Badge>
                        {item.pinned && (
                          <Badge className="rounded-full bg-[#fcefb8] px-2.5 py-0.5 text-[0.7rem] font-semibold text-[#734f00]">
                            ปักหมุด
                          </Badge>
                        )}
                      </div>
                      <h2 className="line-clamp-2 text-base font-bold leading-snug text-[#111710]">
                        {item.name}
                      </h2>
                      {item.summary && (
                        <p className="line-clamp-2 text-xs text-[#525e55] sm:text-sm">
                          {item.summary}
                        </p>
                      )}
                      {item.publishedAt && (
                        <time
                          dateTime={item.publishedAt}
                          className="block pt-1 text-xs text-[#647067]"
                        >
                          {dateLabel(item.publishedAt, 'long')}
                        </time>
                      )}
                    </div>
                    <ChevronRight
                      className="mt-1 h-4 w-4 shrink-0 text-[#4a564d] transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </Link>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="flex flex-col items-center gap-3 border-dashed border-[#cfd7cd] bg-white/80 px-6 py-12 text-center shadow-none">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf1e8] text-[#2c5238]">
            <Newspaper className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-base font-bold text-[#111710]">
            {category ? 'ไม่พบข่าวในหมวดหมู่นี้' : 'ยังไม่มีข่าวเผยแพร่'}
          </p>
          {category && (
            <ShadcnButton
              asChild
              variant="outline"
              className="mt-1 rounded-full border-[#cdd5cb] bg-white px-5 text-sm font-semibold text-[#111710]"
            >
              <Link href={base}>ดูข่าวทั้งหมด</Link>
            </ShadcnButton>
          )}
        </Card>
      )}
    </div>
  );
}
