'use client';

import {
  ArrowRight,
  CalendarDays,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  LockKeyhole,
  Monitor,
  Moon,
  Palette,
  Share2,
  Smartphone,
  Sun,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { ShadcnButton } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatStrip, StatusDotBadge } from '../control-ui';
import type { TeamWorkspaceData } from '../contracts';
import { TeamCrest } from '../team-crest';
import { opaqueHex } from '../theme';
import { ThemeScope } from '../theme-scope';
import { EventIdentity, Hero, MatchCard, PublicNav } from '../ui';

type ViewportMode = 'desktop' | 'mobile';

export function TeamThemePreviewPanel({
  data,
  isPublic,
  publicPath,
  onOpenMatches,
}: {
  data: TeamWorkspaceData;
  isPublic: boolean;
  publicPath: string;
  onOpenMatches: () => void;
}) {
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [copied, setCopied] = useState(false);

  const { event, matches } = data;
  const team = data.teams[0];
  const upcoming = matches
    .filter(({ matchStatus }) => ['scheduled', 'live', 'postponed'].includes(matchStatus))
    .sort((a, b) => (a.startsAt ?? '\uffff').localeCompare(b.startsAt ?? '\uffff'));
  const results = matches
    .filter(({ matchStatus }) => matchStatus === 'finished' || matchStatus === 'cancelled')
    .sort((a, b) => (b.startsAt ?? '').localeCompare(a.startsAt ?? ''));
  const sample = upcoming[0] ?? results[0];

  const brandHex =
    event.theme.publishedColors?.accent_color ??
    (event.theme.brand && opaqueHex.test(event.theme.brand) ? event.theme.brand : undefined);
  const hasLogo = Boolean(event.theme.assets?.logo?.src);
  const hasBanner = Boolean(event.theme.assets?.banner?.src);
  const isDark = event.theme.mode === 'dark';

  async function copyPublicLink() {
    try {
      const fullUrl = new URL(publicPath, window.location.origin).href;
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid min-w-0 gap-5">
      {/* 1. 4-Column Read-only Theme Snapshot StatStrip */}
      <StatStrip
        label="สรุปการตั้งค่าธีมของงานกีฬา"
        items={[
          {
            key: 'preset',
            label: 'ชุดธีมของงาน',
            value: event.theme.preset,
            caption: 'ชุดสีหลักที่ผู้จัดงานเลือก',
            icon: Palette,
            tone: 'default',
          },
          {
            key: 'mode',
            label: 'โหมดสีหน้าเว็บ',
            value: isDark ? 'โหมดมืด' : 'โหมดสว่าง',
            caption: isDark ? 'Dark Theme' : 'Light Theme',
            icon: isDark ? Moon : Sun,
            tone: 'default',
          },
          {
            key: 'brand',
            label: 'สีหลักประจำงาน',
            value: (
              <span className="inline-flex items-center gap-2 font-mono text-lg">
                {brandHex && (
                  <span
                    className="inline-block size-5 shrink-0 rounded-full border border-border shadow-xs"
                    style={{ backgroundColor: brandHex }}
                    aria-hidden="true"
                  />
                )}
                <span>{brandHex ?? 'ค่าเริ่มต้น'}</span>
              </span>
            ),
            caption: brandHex ? 'สีที่ปรับแต่งโดยผู้จัด' : `ใช้สีมาตรฐาน ${event.theme.preset}`,
            icon: ImageIcon,
            tone: 'default',
          },
          {
            key: 'publish',
            label: 'สถานะการเผยแพร่',
            value: isPublic ? 'เผยแพร่แล้ว' : 'ยังไม่เผยแพร่',
            caption: isPublic ? 'เปิดให้ผู้ชมเข้าดูได้' : 'เห็นเฉพาะภายในระบบ',
            icon: Globe,
            tone: isPublic ? 'live' : 'warning',
          },
        ]}
      />

      {/* 2. Interactive Isolated Theme Preview Stage */}
      <Card className="overflow-hidden border-border bg-card shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5">
            <Palette size={18} className="shrink-0 text-accent-foreground" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-foreground">
                {isPublic ? 'ตัวอย่างหน้าเว็บที่เผยแพร่ของงาน' : 'ตัวอย่างธีมที่บันทึกของงาน'}
              </p>
              <p className="text-xs text-muted-foreground">
                สลับขนาดหน้าจอเพื่อดูการแสดงผลทั้งบนคอมพิวเตอร์และสมาร์ตโฟน
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatusDotBadge status="neutral">
              <LockKeyhole size={12} aria-hidden="true" />
              อ่านอย่างเดียว
            </StatusDotBadge>
            <div
              role="group"
              aria-label="ขนาดหน้าจอตัวอย่าง"
              className="inline-flex items-center gap-1 rounded-xl border border-border bg-background p-1"
            >
              <ShadcnButton
                type="button"
                size="sm"
                variant={viewport === 'desktop' ? 'default' : 'ghost'}
                aria-pressed={viewport === 'desktop'}
                onClick={() => setViewport('desktop')}
                className="h-auto min-h-9 px-2.5 text-xs"
              >
                <Monitor size={14} aria-hidden="true" />
                เดสก์ท็อป
              </ShadcnButton>
              <ShadcnButton
                type="button"
                size="sm"
                variant={viewport === 'mobile' ? 'default' : 'ghost'}
                aria-pressed={viewport === 'mobile'}
                onClick={() => setViewport('mobile')}
                className="h-auto min-h-9 px-2.5 text-xs"
              >
                <Smartphone size={14} aria-hidden="true" />
                มือถือ
              </ShadcnButton>
            </div>
          </div>
        </div>

        <div className="bg-muted/35 p-4 sm:p-6">
          <div
            className={
              viewport === 'mobile'
                ? 'mx-auto w-full max-w-[390px] overflow-hidden rounded-[2rem] border-4 border-foreground/15 bg-background shadow-xl'
                : 'overflow-hidden rounded-2xl border border-border bg-background shadow-sm'
            }
          >
            {/* Simulated Browser / App Bar */}
            <div className="flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-2 text-[0.7rem] text-muted-foreground">
              <span className="truncate font-mono">{publicPath}</span>
              <Badge variant="outline" lang="en" className="shrink-0 text-[0.65rem]">
                {event.theme.preset} · {isDark ? 'Dark' : 'Light'}
              </Badge>
            </div>

            <ThemeScope
              className="rounded-none border-0 bg-background p-4 font-sans text-foreground sm:p-6"
              theme={event.theme}
              preview
              aria-label="ตัวอย่างธีมงาน"
            >
              <div className="mb-4 flex min-w-0 flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2 text-sm font-bold">
                  <EventIdentity title={event.title} theme={event.theme} />
                </div>
                {team && (
                  <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-2.5 py-1 text-xs font-semibold">
                    <TeamCrest name={team.name} logoUrl={team.logoUrl} size="sm" />
                    <span className="max-w-[140px] truncate">{team.name}</span>
                  </span>
                )}
              </div>

              <div
                className={
                  viewport === 'mobile'
                    ? 'grid gap-4'
                    : 'grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]'
                }
              >
                <Hero event={event} profile="preview" profileHeading="h2">
                  {isPublic && (
                    <ShadcnButton asChild variant="default" className="mt-2 justify-self-start">
                      <Link href={`${publicPath}/schedule`}>ดูตารางการแข่งขัน</Link>
                    </ShadcnButton>
                  )}
                </Hero>

                {sample ? (
                  <section aria-label="ตัวอย่างแมตช์" className="grid min-w-0 content-start gap-2">
                    <h2 className="text-sm font-semibold">ตัวอย่างการแสดงผลแมตช์ของทีม</h2>
                    <MatchCard
                      data={{
                        ...data,
                        opponentNames: Object.fromEntries(
                          Object.entries(data.opponents).map(([id, { name }]) => [id, name]),
                        ),
                      }}
                      match={sample}
                    />
                  </section>
                ) : (
                  <div className="grid content-center justify-items-center gap-2 rounded-2xl border border-dashed border-border bg-card/60 p-6 text-center">
                    <CalendarDays size={22} className="text-muted-foreground" aria-hidden="true" />
                    <p className="text-xs font-semibold">ตัวอย่างการ์ดแมตช์</p>
                    <p className="text-xs text-muted-foreground">
                      เมื่อมีแมตช์ของทีม การ์ดสกอร์จะแสดงในธีมนี้โดยอัตโนมัติ
                    </p>
                  </div>
                )}
              </div>

              {viewport === 'mobile' && (
                <div className="-mx-4 -mb-4 mt-5">
                  <PublicNav slug={event.slug} selected="home" preview />
                </div>
              )}
            </ThemeScope>
          </div>
        </div>
      </Card>

      {/* 3. Theme Details + Public Share Helper */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Palette size={17} aria-hidden="true" className="text-accent-foreground" />
              รายละเอียดอัตลักษณ์งาน
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 pt-0">
            <dl className="grid grid-cols-2 gap-3 rounded-xl border border-border bg-background/60 p-3.5 text-xs">
              <div>
                <dt className="text-muted-foreground">โลโก้งานกีฬา</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {hasLogo ? 'อัปโหลดโลโก้แล้ว' : 'ใช้ชื่อข้อความ'}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">ภาพแบนเนอร์หัวเว็บ</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {hasBanner ? 'อัปโหลดแบนเนอร์แล้ว' : 'ใช้พื้นหลังตามธีม'}
                </dd>
              </div>
              <div>
                <dt className="text-muted-foreground">คำเรียกกลุ่มผู้เข้าแข่ง</dt>
                <dd className="mt-0.5 font-semibold text-foreground">{event.teamLabel || 'ทีม'}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">สิทธิ์การแก้ไขธีม</dt>
                <dd className="mt-0.5 font-semibold text-foreground">เฉพาะ Event Admin</dd>
              </div>
            </dl>
            <p className="text-xs text-muted-foreground">
              หากต้องการปรับสี โลโก้ หรือแบนเนอร์ของงานกีฬา กรุณาประสานผู้ดูแลงานกีฬา (Event Admin)
            </p>
          </CardContent>
        </Card>

        <Card className="border-border bg-card shadow-xs">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Share2 size={17} aria-hidden="true" className="text-accent-foreground" />
              แชร์หน้าเว็บสาธารณะให้ทีมและกองเชียร์
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 pt-0">
            <p className="text-xs text-muted-foreground">
              {isPublic
                ? 'ส่งลิงก์หน้าเว็บสาธารณะของงานให้นักกีฬาและผู้ติดตามดูตารางแข่ง ผลสด และตารางเหรียญได้ทันที'
                : 'งานกีฬานี้ยังไม่เปิดเผยต่อสาธารณะ ลิงก์สาธารณะจะใช้งานได้เมื่อผู้จัดเผยแพร่งานแล้ว'}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {isPublic && (
                <>
                  <ShadcnButton
                    type="button"
                    variant="default"
                    onClick={() => void copyPublicLink()}
                  >
                    {copied ? (
                      <Check size={15} aria-hidden="true" />
                    ) : (
                      <Copy size={15} aria-hidden="true" />
                    )}
                    {copied ? 'คัดลอกลิงก์แล้ว' : 'คัดลอกลิงก์หน้าสาธารณะ'}
                  </ShadcnButton>
                  <ShadcnButton asChild variant="outline">
                    <Link href={publicPath}>
                      <ExternalLink size={15} aria-hidden="true" />
                      เปิดหน้าสาธารณะ
                    </Link>
                  </ShadcnButton>
                </>
              )}
              <ShadcnButton type="button" variant="outline" onClick={onOpenMatches}>
                ตารางแข่งของทีม
                <ArrowRight size={15} aria-hidden="true" />
              </ShadcnButton>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
