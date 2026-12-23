'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  CalendarDays,
  ChevronRight,
  Clock,
  Landmark,
  Megaphone,
  Newspaper,
  Pin,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import type { EventData } from '../contracts';
import { Heading, PublicShareButton } from '../public-competition/controls';
import { estimateReadingMinutes, PublicEditorialSidebar, stripHtmlText } from '../public-newsroom';
import { eventPath } from '../routes';
import { dateLabel } from '../ui';
import { MissingDetail, PublicImage, publicImageSource } from './components';
import { NewsContent } from './news-content';

export function News({
  data,
  resourceId,
  real = false,
}: {
  data: EventData;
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

    const cover = publicImageSource(news.coverUrl);
    const readMinutes = estimateReadingMinutes(news.body || news.summary);
    const relatedNews = [...data.news]
      .filter((item) => item.slug !== news.slug)
      .sort((a, b) => {
        const sameCatDiff =
          Number(b.category === news.category) - Number(a.category === news.category);
        if (sameCatDiff !== 0) return sameCatDiff;
        return b.publishedAt.localeCompare(a.publishedAt);
      })
      .slice(0, 4);

    return (
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Main Editorial Article (8 Cols) */}
        <article className="space-y-5 lg:col-span-8">
          {/* Editorial Breadcrumb */}
          <nav
            aria-label="เส้นทางบทความ"
            className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-muted-foreground"
          >
            <Link href={eventPath(data.event.slug)} className="hover:text-foreground">
              หน้าแรก
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link href={listHref} className="hover:text-foreground">
              ข่าวสารและประกาศ
            </Link>
            {news.category && (
              <>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                <Link
                  href={`${base}?category=${encodeURIComponent(news.category)}`}
                  className="text-accent-foreground hover:underline"
                >
                  {news.category}
                </Link>
              </>
            )}
          </nav>

          {/* Article Header */}
          <header className="space-y-3 border-b border-border pb-4">
            <div className="flex flex-wrap items-center gap-2">
              {news.category && (
                <Badge className="rounded-full bg-primary px-3 py-0.5 text-xs font-bold text-primary-foreground">
                  {news.category}
                </Badge>
              )}
              {news.pinned && (
                <Badge className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                  <Pin className="mr-1 h-3 w-3" aria-hidden="true" />
                  ข่าวเด่น · ปักหมุด
                </Badge>
              )}
            </div>

            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl">
              {news.name}
            </h1>

            {news.summary && (
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                {news.summary}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs font-medium text-muted-foreground">
              {data.event.institution && (
                <span className="inline-flex items-center gap-1.5">
                  <Landmark className="h-3.5 w-3.5 text-accent-foreground" aria-hidden="true" />
                  {data.event.institution}
                </span>
              )}
              {news.publishedAt && (
                <time dateTime={news.publishedAt} className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-3.5 w-3.5 text-accent-foreground" aria-hidden="true" />
                  {dateLabel(news.publishedAt, 'long')}
                </time>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-accent-foreground" aria-hidden="true" />
                อ่านประมาณ {readMinutes} นาที
              </span>
            </div>
          </header>

          {/* Article Body Card */}
          <Card className="overflow-hidden border-border bg-card">
            {cover && (
              <div className="bg-accent">
                <PublicImage
                  key={news.coverUrl}
                  src={cover}
                  className="max-h-[420px] w-full object-cover"
                />
              </div>
            )}
            <div className="p-5 sm:p-7">
              <div className="text-sm leading-[1.85] text-foreground sm:text-base [&_p+p]:mt-4">
                <NewsContent body={news.body} serviceHtml={real} />
              </div>
            </div>
          </Card>

          {/* Share & Action Row */}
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
              className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
            >
              <Link href={eventPath(data.event.slug, '/schedule')}>
                <CalendarDays className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                <span>ดูตารางการแข่งขัน</span>
              </Link>
            </ShadcnButton>
            <ShadcnButton
              asChild
              variant="outline"
              className="rounded-xl border-border bg-card text-sm font-semibold text-foreground shadow-none hover:bg-accent"
            >
              <Link href={listHref}>
                <Newspaper className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                <span>กลับข่าวสาร</span>
              </Link>
            </ShadcnButton>
          </div>

          {/* Related Stories */}
          {relatedNews.length > 0 && (
            <section aria-label="ข่าวอื่นที่น่าสนใจ" className="space-y-4 pt-4">
              <div className="flex items-center justify-between border-b border-border pb-2.5">
                <div className="flex items-center gap-2.5">
                  <span aria-hidden="true" className="h-5 w-1 rounded-full bg-primary" />
                  <h2 className="text-lg font-extrabold tracking-tight text-foreground">
                    ข่าวอื่นที่น่าสนใจ
                  </h2>
                </div>
                <Link
                  href={base}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-xl px-2 text-xs font-bold text-accent-foreground hover:bg-accent"
                >
                  <span>ดูทั้งหมด</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {relatedNews.map((item) => {
                  const thumb = publicImageSource(item.coverUrl);
                  return (
                    <Card
                      key={item.id}
                      asChild
                      className="group overflow-hidden border-border bg-card transition-all duration-150 hover:border-accent-foreground/40 hover:shadow-md"
                    >
                      <Link
                        href={`${base}/${encodeURIComponent(item.slug)}`}
                        className="flex h-full flex-col rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        {thumb && (
                          <div className="aspect-[16/9] w-full overflow-hidden bg-accent">
                            <PublicImage
                              src={thumb}
                              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                            />
                          </div>
                        )}
                        <div className="flex flex-1 flex-col justify-between gap-2 p-4">
                          <div className="space-y-1.5">
                            <Badge className="rounded-full bg-accent px-2.5 py-0.5 text-[0.68rem] font-semibold text-accent-foreground">
                              {item.category || 'ข่าวสาร'}
                            </Badge>
                            <h3 className="line-clamp-2 text-sm font-bold leading-snug text-foreground group-hover:text-accent-foreground sm:text-base">
                              {item.name}
                            </h3>
                          </div>
                          {item.publishedAt && (
                            <time
                              dateTime={item.publishedAt}
                              className="text-xs text-muted-foreground"
                            >
                              {dateLabel(item.publishedAt, 'long')}
                            </time>
                          )}
                        </div>
                      </Link>
                    </Card>
                  );
                })}
              </div>
            </section>
          )}
        </article>

        {/* Sticky Newsroom Sidebar (4 Cols) */}
        <div className="lg:col-span-4">
          <PublicEditorialSidebar data={data} currentNewsSlug={news.slug} />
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
  const leadItem = items[0];
  const restItems = items.slice(1);
  const leadCover = leadItem ? publicImageSource(leadItem.coverUrl) : undefined;
  const leadExcerpt = leadItem ? leadItem.summary || stripHtmlText(leadItem.body) : '';

  return (
    <div className="space-y-6">
      <Heading
        title="ศูนย์ข่าวสารและประกาศ"
        badge={
          <Badge className="rounded-full bg-accent px-3 py-0.5 text-xs font-semibold text-accent-foreground">
            {items.length} ข่าว
          </Badge>
        }
      >
        ติดตามข่าวประชาสัมพันธ์ ประกาศสำคัญ และไฮไลต์จากผู้จัดการแข่งขัน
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
                ? 'border-primary bg-primary text-primary-foreground hover:brightness-95'
                : 'border-border bg-card text-foreground hover:bg-accent',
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
                    ? 'border-primary bg-primary text-primary-foreground hover:brightness-95'
                    : 'border-border bg-card text-foreground hover:bg-accent',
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

      {/* 8:4 Editorial Newsroom Layout */}
      <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          {leadItem ? (
            <>
              {/* Featured Lead News Card */}
              <Card
                asChild
                className="group overflow-hidden border-border bg-card transition-all duration-150 hover:border-accent-foreground/40 hover:shadow-md"
              >
                <Link
                  href={`${base}/${encodeURIComponent(leadItem.slug)}${category ? `?category=${encodeURIComponent(category)}` : ''}`}
                  className="grid grid-cols-1 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-12"
                >
                  {leadCover ? (
                    <div className="relative aspect-[16/10] overflow-hidden bg-accent sm:col-span-6 sm:aspect-auto sm:min-h-[240px]">
                      <PublicImage
                        src={leadCover}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  ) : (
                    <div className="flex min-h-[160px] items-center justify-center bg-accent p-6 text-accent-foreground sm:col-span-5">
                      {leadItem.pinned ? (
                        <Pin className="h-12 w-12 opacity-40" aria-hidden="true" />
                      ) : (
                        <Newspaper className="h-12 w-12 opacity-40" aria-hidden="true" />
                      )}
                    </div>
                  )}

                  <div
                    className={cn(
                      'flex flex-col justify-between gap-3 p-5',
                      leadCover ? 'sm:col-span-6' : 'sm:col-span-7',
                    )}
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge className="rounded-full bg-primary px-2.5 py-0.5 text-[0.7rem] font-bold text-primary-foreground">
                          {leadItem.pinned ? 'ข่าวเด่น · ปักหมุด' : 'ข่าวล่าสุด'}
                        </Badge>
                        {leadItem.category && (
                          <Badge className="rounded-full bg-accent px-2.5 py-0.5 text-[0.7rem] font-semibold text-accent-foreground">
                            {leadItem.category}
                          </Badge>
                        )}
                      </div>
                      <h2 className="line-clamp-2 text-lg font-extrabold leading-snug text-foreground group-hover:text-accent-foreground sm:text-xl">
                        {leadItem.name}
                      </h2>
                      {leadExcerpt && (
                        <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                          {leadExcerpt}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-border pt-3 text-xs">
                      {leadItem.publishedAt && (
                        <time
                          dateTime={leadItem.publishedAt}
                          className="font-medium text-muted-foreground"
                        >
                          {dateLabel(leadItem.publishedAt, 'long')}
                        </time>
                      )}
                      <span className="inline-flex items-center gap-1 font-bold text-accent-foreground">
                        อ่านต่อ
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              </Card>

              {/* Remaining News Cards Grid */}
              {restItems.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {restItems.map((item) => {
                    const cover = publicImageSource(item.coverUrl);
                    const excerpt = item.summary || stripHtmlText(item.body);
                    return (
                      <Card
                        key={item.id}
                        asChild
                        className="group overflow-hidden border-border bg-card transition-all duration-150 hover:border-accent-foreground/40 hover:shadow-md"
                      >
                        <Link
                          href={`${base}/${encodeURIComponent(item.slug)}${category ? `?category=${encodeURIComponent(category)}` : ''}`}
                          className="flex h-full flex-col rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {cover && (
                            <div className="aspect-[16/10] w-full overflow-hidden bg-accent">
                              <PublicImage
                                src={cover}
                                className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                              />
                            </div>
                          )}
                          <div className="flex flex-1 items-start gap-3 p-4 sm:p-5">
                            {!cover && (
                              <div
                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground"
                                aria-hidden="true"
                              >
                                {item.pinned ? (
                                  <Pin className="h-4 w-4" />
                                ) : (
                                  <Megaphone className="h-4 w-4" />
                                )}
                              </div>
                            )}
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <Badge className="rounded-full bg-accent px-2.5 py-0.5 text-[0.7rem] font-semibold text-accent-foreground">
                                  {item.category || 'ข่าวสาร'}
                                </Badge>
                                {item.pinned && (
                                  <Badge
                                    variant="provisional"
                                    className="rounded-full px-2 py-0.5 text-[0.7rem] font-semibold"
                                  >
                                    ปักหมุด
                                  </Badge>
                                )}
                              </div>
                              <h2 className="line-clamp-2 text-base font-bold leading-snug text-foreground group-hover:text-accent-foreground">
                                {item.name}
                              </h2>
                              {excerpt && (
                                <p className="line-clamp-2 text-xs text-muted-foreground sm:text-sm">
                                  {excerpt}
                                </p>
                              )}
                              <div className="flex items-center gap-3 pt-1 text-xs text-muted-foreground">
                                {item.publishedAt && (
                                  <time dateTime={item.publishedAt}>
                                    {dateLabel(item.publishedAt, 'long')}
                                  </time>
                                )}
                                <span>
                                  · ~{estimateReadingMinutes(item.body || item.summary)} นาที
                                </span>
                              </div>
                            </div>
                            <ChevronRight
                              className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </div>
                        </Link>
                      </Card>
                    );
                  })}
                </div>
              )}
            </>
          ) : (
            <Card className="flex flex-col items-center gap-3 border-dashed border-border bg-card/80 px-6 py-12 text-center shadow-none">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                <Newspaper className="h-6 w-6" aria-hidden="true" />
              </div>
              <p className="text-base font-bold text-foreground">
                {category ? 'ไม่พบข่าวในหมวดหมู่นี้' : 'ยังไม่มีข่าวเผยแพร่'}
              </p>
              {category && (
                <ShadcnButton
                  asChild
                  variant="outline"
                  size="sm"
                  className="rounded-xl border-border bg-card text-xs font-semibold text-foreground shadow-none hover:bg-accent"
                >
                  <Link href={base}>ดูข่าวทั้งหมด</Link>
                </ShadcnButton>
              )}
            </Card>
          )}
        </div>

        {/* Sticky Sidebar (Live Matches + Mini Medal Table + Sports/Teams/Venues) */}
        <div className="lg:col-span-4">
          <PublicEditorialSidebar data={data} showLatestNews={false} />
        </div>
      </div>
    </div>
  );
}
