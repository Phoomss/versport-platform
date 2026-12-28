import {
  ControlPanelFrame,
  ControlPanelNavigation,
  SidebarLogout,
  type NavItem,
  type NavGroup,
  type QuickNavItem,
} from './control-layout';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  ArrowLeft,
  ArrowLeftRight,
  Award,
  BarChart3,
  CalendarClock,
  CalendarDays,
  Check,
  ChevronLeft,
  ClipboardCheck,
  Copy,
  Download,
  Ellipsis,
  ExternalLink,
  FileBadge,
  FileSpreadsheet,
  GitBranch,
  History,
  House,
  IdCard,
  Images,
  Layers,
  LayoutDashboard,
  LogOut,
  MapPin,
  Medal,
  Newspaper,
  Palette,
  Scale,
  Share2,
  Shield,
  ShieldCheck,
  Smartphone,
  Trophy,
  UserCheck,
  UserCog,
  Users,
  type LucideIcon,
} from 'lucide-react';
import QRCode from 'qrcode';
import { Fragment, useEffect, useRef, useState } from 'react';
import type { MouseEvent, ReactNode, Ref } from 'react';
import { ShadcnButton } from '@/components/ui/button';
import {
  ShadcnDialog,
  ShadcnDialogContent,
  ShadcnDialogDescription,
  ShadcnDialogHeader,
  ShadcnDialogTitle,
} from '@/components/ui/dialog';
import { ShadcnInput } from '@/components/ui/input';
import { ShadcnSelect } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { useAdminSwitcherEvents } from './admin-events-context';
import type { EventData, EventTheme, Session, SportEvent } from './contracts';
import { GlassBottomNavigation, glassNavigationClearance } from './glass-bottom-navigation';
import { MotionContent, navigationFeedback, SlidingIndicator } from './navigation-motion';
import { getBracketHref, PublicScoreStrip } from './public-newsroom';
import { adminSections, eventPath, type ScreenRoute } from './routes';
import { ThemeScope } from './theme-scope';
import { Brand } from './ui';
import { workspacePath } from './auth/membership';
import { useAuth, useAuthMode, useOptionalAuth } from './auth/provider';
import { ScorekeeperNetworkBadge } from './scorekeeper-status';

function PublicEventShareTrigger({ slug, title }: { slug: string; title: string }) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [qr, setQr] = useState('');
  const [qrFailed, setQrFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const handleOpen = () => {
    const shareUrl = new URL(eventPath(slug), window.location.origin).href;
    setUrl(shareUrl);
    setQr('');
    setQrFailed(false);
    setCopied(false);
    setCopyError(false);
    setOpen(true);
    void QRCode.toDataURL(shareUrl, { margin: 2, width: 240 }).then(
      (dataUrl) => setQr(dataUrl),
      () => setQrFailed(true),
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setCopyError(false);
    } catch {
      setCopied(false);
      setCopyError(true);
    }
  };

  return (
    <>
      <ShadcnButton
        ref={triggerRef}
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleOpen}
        aria-label="แชร์ / QR งานกีฬา"
        className="min-h-[44px] gap-1.5 rounded-xl px-2.5 text-xs font-semibold text-foreground hover:bg-accent hover:text-accent-foreground sm:px-3 sm:text-sm"
      >
        <Share2 className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
        <span>แชร์ / QR</span>
      </ShadcnButton>

      <ShadcnDialog open={open} onOpenChange={setOpen}>
        <ShadcnDialogContent
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            triggerRef.current?.focus();
          }}
          className="border-border bg-popover text-foreground"
        >
          <ShadcnDialogHeader>
            <ShadcnDialogTitle className="text-foreground">แชร์งานกีฬา</ShadcnDialogTitle>
            <ShadcnDialogDescription className="text-muted-foreground">
              สแกน QR Code หรือคัดลอกลิงก์เพื่อเปิดหน้า {title}
            </ShadcnDialogDescription>
          </ShadcnDialogHeader>

          <div className="grid gap-4">
            {qr ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-background p-4">
                <img
                  src={qr}
                  width={200}
                  height={200}
                  alt={`QR สำหรับเปิดหน้างาน ${title}`}
                  className="rounded-xl bg-white p-2 shadow-xs"
                />
                <ShadcnButton
                  asChild
                  variant="outline"
                  size="sm"
                  className="rounded-xl border-border bg-popover text-xs font-semibold text-foreground hover:bg-accent"
                >
                  <a download={`${slug}-qr.png`} href={qr}>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>ดาวน์โหลด QR</span>
                  </a>
                </ShadcnButton>
              </div>
            ) : qrFailed ? (
              <p className="rounded-xl bg-[var(--color-status-warning-bg)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-status-warning-fg)]">
                สร้าง QR ไม่สำเร็จ สามารถคัดลอกลิงก์ด้านล่างเพื่อแชร์ได้ทันที
              </p>
            ) : null}

            <div className="grid gap-1.5">
              <label
                htmlFor={`share-url-${slug}`}
                className="text-xs font-semibold text-muted-foreground"
              >
                ลิงก์สำหรับแชร์
              </label>
              <ShadcnInput
                id={`share-url-${slug}`}
                readOnly
                value={url}
                onFocus={(event) => event.currentTarget.select()}
                className="rounded-xl border-border bg-background text-sm text-foreground"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <ShadcnButton
                type="button"
                variant="default"
                onClick={() => void handleCopy()}
                className="flex-1 rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:brightness-95"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>คัดลอกลิงก์แล้ว</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>คัดลอกลิงก์</span>
                  </>
                )}
              </ShadcnButton>
            </div>
            {copyError && (
              <p className="text-xs font-medium text-[var(--color-status-danger-fg)]" role="alert">
                คัดลอกอัตโนมัติไม่ได้ กรุณาคัดลอกจากช่องลิงก์ด้านบน
              </p>
            )}
          </div>
        </ShadcnDialogContent>
      </ShadcnDialog>
    </>
  );
}

const PUBLIC_NAV_ITEMS: readonly {
  key: string;
  label: string;
  tail: string;
  Icon: LucideIcon;
}[] = [
  { key: 'home', label: 'หน้าแรก', tail: '', Icon: House },
  { key: 'news', label: 'ข่าว', tail: '/news', Icon: Newspaper },
  { key: 'schedule', label: 'ตาราง', tail: '/schedule', Icon: CalendarDays },
  { key: 'results', label: 'ผลแข่ง', tail: '/results', Icon: Trophy },
  { key: 'more', label: 'เพิ่มเติม', tail: '/more', Icon: Ellipsis },
];

export function PublicLayout({
  event,
  eventData,
  theme = event.theme,
  selected,
  activeSection,
  contentIdentity,
  navigation = true,
  published = false,
  children,
}: {
  event: SportEvent;
  eventData?: EventData;
  theme?: EventTheme;
  selected: string;
  activeSection?: string;
  contentIdentity: string;
  navigation?: boolean;
  published?: boolean;
  children: ReactNode;
}) {
  const { slug, title } = event;
  const auth = useOptionalAuth();
  const profile = auth?.profile;
  const matchedWorkspace = profile?.workspaces.find((item) => item.slug === slug);
  const staffReturnHref = profile
    ? matchedWorkspace
      ? workspacePath(matchedWorkspace)
      : profile.isSuperAdmin
        ? eventPath(slug, '/manage')
        : '/me/workspaces'
    : undefined;
  const favicon = event.theme.assets?.favicon?.src;
  const logo = event.theme.assets?.logo?.src;
  const sectionKey = activeSection ?? selected;
  const bracketHref = eventData ? getBracketHref(eventData) : eventPath(slug, '/sports');
  const competitionLabel = eventData?.sports.some((item) => item.competitionTrack === 'academic')
    ? 'กีฬาและทักษะวิชาการ'
    : 'ชนิดกีฬา';
  const sectionLinks = [
    { key: 'home', label: 'หน้าแรกข่าวกีฬา', href: eventPath(slug) },
    { key: 'news', label: 'ข่าวสารและประกาศ', href: eventPath(slug, '/news') },
    { key: 'schedule', label: 'ตารางแข่ง', href: eventPath(slug, '/schedule') },
    { key: 'results', label: 'ผลการแข่งขัน', href: eventPath(slug, '/results') },
    { key: 'bracket', label: 'สายแข่งขัน', href: bracketHref },
    { key: 'medals', label: 'ตารางเหรียญ', href: eventPath(slug, '/medals') },
    { key: 'sports', label: competitionLabel, href: eventPath(slug, '/sports') },
    { key: 'teams', label: event.teamLabel || 'ทีม', href: eventPath(slug, '/teams') },
    { key: 'venues', label: 'สนามแข่งขัน', href: eventPath(slug, '/venues') },
  ] as const;

  useEffect(() => {
    if (!favicon) return;
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = favicon;
    link.referrerPolicy = 'no-referrer';
    link.dataset.versportEventIcon = slug;
    document.head.append(link);
    return () => link.remove();
  }, [slug, favicon]);

  return (
    <ThemeScope
      theme={theme}
      data-published-event={published || undefined}
      className="flex min-h-[100dvh] flex-col bg-background font-sans text-foreground"
    >
      {/* Top Live Scoreboard Ribbon across all /e/[slug]/* pages */}
      {navigation && eventData && <PublicScoreStrip data={eventData} />}

      {/* Sports News Masthead Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-popover/95 shadow-xs backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
          {/* Left: Back button (Directory on home, Event Home on subpages) + Masthead Brand */}
          <div className="flex min-w-0 items-center gap-1 sm:gap-2.5">
            <Link
              href={selected === 'home' ? '/' : eventPath(slug)}
              aria-label={selected === 'home' ? 'กลับหน้ารายการงานกีฬา' : 'กลับหน้าแรกงานกีฬา'}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link
              href={eventPath(slug)}
              className="flex min-w-0 items-center gap-2.5 rounded-xl py-1 pr-2 transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {logo && (
                <img
                  src={logo}
                  alt=""
                  width={34}
                  height={34}
                  className="hidden h-9 w-9 shrink-0 rounded-lg object-contain sm:block"
                />
              )}
              <div className="min-w-0 leading-tight">
                <span className="block truncate text-base font-extrabold tracking-tight text-foreground sm:text-lg">
                  {title || 'ชื่องานกีฬา'}
                </span>
                {event.institution && (
                  <span className="hidden truncate text-[0.7rem] font-medium text-muted-foreground sm:block">
                    {event.institution} · ศูนย์ข่าวและการแข่งขัน
                  </span>
                )}
              </div>
            </Link>
          </div>

          {/* Center: Desktop Primary Navigation */}
          {navigation && (
            <nav aria-label="เมนูงานกีฬา" className="hidden items-center gap-1 md:flex">
              {PUBLIC_NAV_ITEMS.map(({ key, label, tail, Icon }) => {
                const active = key === selected;
                return (
                  <Link
                    key={key}
                    href={eventPath(slug, tail)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      active
                        ? 'bg-primary font-bold text-primary-foreground shadow-xs'
                        : 'font-medium text-muted-foreground hover:bg-accent hover:text-foreground',
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>
          )}

          {/* Right: Staff Return (when logged in) + Share / QR */}
          <div className="flex shrink-0 items-center gap-1">
            {staffReturnHref && (
              <ShadcnButton
                asChild
                variant="outline"
                size="sm"
                className="min-h-[44px] gap-1.5 rounded-xl px-2.5 text-xs font-semibold sm:px-3"
              >
                <Link href={staffReturnHref}>
                  <LayoutDashboard className="h-4 w-4 text-accent-foreground" aria-hidden="true" />
                  <span className="hidden sm:inline">พื้นที่ทำงาน</span>
                </Link>
              </ShadcnButton>
            )}
            <PublicEventShareTrigger slug={slug} title={title} />
          </div>
        </div>

        {/* Secondary Editorial Section Strip (Newsroom Sections) */}
        {navigation && (
          <nav
            aria-label="หมวดหมู่ข่าวและการแข่งขัน"
            className="border-t border-border/80 bg-background/80"
          >
            <div className="relative mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-3 sm:px-6 lg:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <SlidingIndicator activeKey={sectionKey} underline reveal />
              {sectionLinks.map((item) => {
                const isActive = sectionKey === item.key;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    data-motion-tab=""
                    aria-current={isActive ? 'page' : undefined}
                    className={cn(
                      navigationFeedback,
                      'inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap px-3 text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:text-[0.8rem]',
                      isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main
        id="main-content"
        className={cn(
          'mx-auto w-full max-w-7xl flex-1 overflow-x-clip px-4 pt-5 sm:px-6 sm:pt-7 lg:px-8',
          navigation ? 'pb-28 md:pb-12' : 'pb-12',
        )}
      >
        <MotionContent
          identity={contentIdentity}
          order={sectionLinks.findIndex(({ key }) => key === sectionKey)}
        >
          <Fragment key={contentIdentity}>{children}</Fragment>
        </MotionContent>
      </main>

      {/* Editorial Footer */}
      <footer
        className={cn(
          'border-t border-border bg-popover',
          navigation && glassNavigationClearance,
          navigation && 'md:pb-0',
        )}
      >
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-5">
              <p className="text-base font-extrabold tracking-tight text-foreground">{title}</p>
              {event.institution && (
                <p className="text-xs font-medium text-muted-foreground">{event.institution}</p>
              )}
              <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
                ศูนย์รวมข่าวสารประชาสัมพันธ์ โปรแกรมแข่งขัน รายงานผลสด สายการแข่งขัน
                และสรุปตารางเหรียญรางวัลอย่างเป็นทางการ
              </p>
              <div className="pt-1">
                <ShadcnButton
                  asChild
                  variant="outline"
                  size="sm"
                  className="rounded-xl border-border bg-card text-xs font-semibold text-foreground shadow-none hover:bg-accent"
                >
                  <Link href="/">
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>ดูงานกีฬาทั้งหมด</span>
                  </Link>
                </ShadcnButton>
              </div>
            </div>

            {navigation && (
              <>
                <div className="space-y-2 lg:col-span-3">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                    ข่าวและการแข่งขัน
                  </p>
                  <ul className="space-y-1.5 text-xs text-muted-foreground">
                    <li>
                      <Link href={eventPath(slug, '/news')} className="hover:text-foreground">
                        ข่าวสารและประกาศ
                      </Link>
                    </li>
                    <li>
                      <Link href={eventPath(slug, '/schedule')} className="hover:text-foreground">
                        ตารางการแข่งขัน
                      </Link>
                    </li>
                    <li>
                      <Link href={eventPath(slug, '/results')} className="hover:text-foreground">
                        ผลการแข่งขัน
                      </Link>
                    </li>
                    <li>
                      <Link href={eventPath(slug, '/medals')} className="hover:text-foreground">
                        ตารางเหรียญรางวัล
                      </Link>
                    </li>
                  </ul>
                </div>

                <div className="space-y-2 lg:col-span-4">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-foreground">
                    สำรวจข้อมูลงาน
                  </p>
                  <ul className="space-y-1.5 text-xs text-muted-foreground">
                    <li>
                      <Link href={eventPath(slug, '/sports')} className="hover:text-foreground">
                        {competitionLabel}
                      </Link>
                    </li>
                    <li>
                      <Link href={eventPath(slug, '/teams')} className="hover:text-foreground">
                        รายชื่อ{event.teamLabel || 'ทีม'}
                      </Link>
                    </li>
                    <li>
                      <Link href={eventPath(slug, '/venues')} className="hover:text-foreground">
                        สนามแข่งขันและแผนที่
                      </Link>
                    </li>
                    <li>
                      <Link
                        href={staffReturnHref ?? '/login'}
                        className="hover:text-foreground"
                      >
                        {staffReturnHref ? 'กลับพื้นที่ทำงานเจ้าหน้าที่' : 'เข้าสู่ระบบสำหรับเจ้าหน้าที่'}
                      </Link>
                    </li>
                  </ul>
                </div>
              </>
            )}
          </div>

          <Separator className="my-5 bg-border" />
          <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>© VERSPORT Platform · ระบบบริหารจัดการแข่งขันกีฬาส่วนกลาง</p>
            <p
              className="inline-flex items-center gap-1.5 font-medium text-muted-foreground"
              lang="en"
            >
              <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-primary" />
              Every Sport. Every Scale.
            </p>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      {navigation && (
<<<<<<< HEAD
        <GlassBottomNavigation
          label="เมนูงานกีฬามือถือ"
          items={PUBLIC_NAV_ITEMS.map(({ label, tail, Icon }) => ({
            href: eventPath(slug, tail),
            label,
            icon: Icon,
          }))}
          activeHref={eventPath(slug, PUBLIC_NAV_ITEMS.find(({ key }) => key === selected)?.tail)}
          accent={theme.publishedColors?.accent_color}
        />
=======
        <nav
          aria-label="เมนูงานกีฬามือถือ"
          className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-popover/95 px-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] backdrop-blur-md md:hidden"
        >
          <div className="mx-auto grid max-w-md grid-cols-5 gap-1">
            {PUBLIC_NAV_ITEMS.map(({ key, label, tail, Icon }) => {
              const active = key === selected;
              return (
                <Link
                  key={key}
                  href={eventPath(slug, tail)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-1.5 text-[0.7rem] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    active
                      ? 'bg-primary font-bold text-primary-foreground'
                      : 'font-medium text-muted-foreground hover:bg-accent hover:text-foreground',
                  )}
                >
                  <Icon
                    className="h-5 w-5 shrink-0"
                    strokeWidth={active ? 2.1 : 1.75}
                    aria-hidden="true"
                  />
                  <span className="leading-none">{label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
>>>>>>> origin/develop
      )}
    </ThemeScope>
  );
}

export function AuthLayout({
  title,
  subtitle,
  headingRef,
  children,
}: {
  title: string;
  subtitle?: string;
  headingRef?: Ref<HTMLHeadingElement>;
  children: ReactNode;
}) {
  const mode = useAuthMode();
  return (
    <ThemeScope
      theme={{ preset: 'Athletic', mode: 'light' }}
      className="min-h-dvh overflow-x-clip bg-background text-foreground [background-image:radial-gradient(circle_at_96%_8%,color-mix(in_srgb,var(--color-brand)_24%,transparent),transparent_40%),radial-gradient(circle_at_0%_100%,color-mix(in_srgb,var(--color-brand)_8%,transparent),transparent_44%)]"
    >
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-[minmax(24rem,42%)_minmax(0,1fr)]">
        <aside
          className="relative hidden flex-col justify-center overflow-hidden bg-[var(--color-hero)] bg-cover bg-center p-[clamp(40px,5vw,64px)] text-white lg:flex [background-image:radial-gradient(circle_at_22%_14%,color-mix(in_srgb,var(--color-brand)_24%,transparent),transparent_46%),linear-gradient(180deg,rgba(12,18,13,0.72),rgba(12,18,13,0.56)_48%,rgba(12,18,13,0.82)),url(/images/auth-stadium.webp)]"
          aria-hidden="true"
        >
          <div className="relative z-10 mx-auto grid max-w-[27rem] gap-5">
            <span className="inline-flex items-center justify-self-start gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--primary)_40%,transparent)] bg-[color-mix(in_srgb,var(--primary)_15%,transparent)] px-3.5 py-1.5 text-xs font-bold tracking-[0.08em] text-primary backdrop-blur-sm">
              <Activity size={14} aria-hidden="true" />
              VERSPORT PLATFORM
            </span>
            <p className="m-0 text-[clamp(1.85rem,2.5vw,2.35rem)] font-bold leading-[1.24] text-white [text-shadow:0_2px_16px_rgb(0_0_0/0.35)]">
              ระบบบริหารจัดการการ
              <br />
              แข่งขันกีฬาส่วนกลาง
            </p>
            <p className="m-0 text-[0.98rem] leading-[1.65] text-white/85">
              เข้าถึงตารางแข่ง บันทึกผลคะแนน และจัดการสิทธิ์ทุกบทบาทได้อย่างปลอดภัยในที่เดียว
            </p>
            <ul className="m-0 mt-2 grid list-none gap-3 p-0 [&>li]:grid [&>li]:grid-cols-[42px_minmax(0,1fr)] [&>li]:items-center [&>li]:gap-3.5 [&>li]:rounded-2xl [&>li]:border [&>li]:border-white/10 [&>li]:bg-black/40 [&>li]:px-4 [&>li]:py-3.5 [&>li]:shadow-lg [&>li]:backdrop-blur-md [&_strong]:mb-0.5 [&_strong]:block [&_strong]:text-[0.95rem] [&_strong]:font-[650] [&_strong]:text-white [&_li>div>span]:block [&_li>div>span]:text-[0.83rem] [&_li>div>span]:leading-[1.48] [&_li>div>span]:text-white/85">
              <li>
                <span className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--primary)_40%,transparent)] bg-[color-mix(in_srgb,var(--primary)_15%,transparent)] text-primary">
                  <Shield size={19} />
                </span>
                <div>
                  <strong>ปลอดภัยมาตรฐานองค์กร</strong>
                  <span>แยกสิทธิ์ตามงานกีฬา รองรับการยืนยันตัวตนสองชั้น (MFA)</span>
                </div>
              </li>
              <li>
                <span className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--primary)_40%,transparent)] bg-[color-mix(in_srgb,var(--primary)_15%,transparent)] text-primary">
                  <Trophy size={19} />
                </span>
                <div>
                  <strong>ครบทุกบทบาทในที่เดียว</strong>
                  <span>Super Admin, Event Admin, ผู้บันทึกคะแนน และผู้จัดการทีม</span>
                </div>
              </li>
              <li>
                <span className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--primary)_40%,transparent)] bg-[color-mix(in_srgb,var(--primary)_15%,transparent)] text-primary">
                  <Smartphone size={19} />
                </span>
                <div>
                  <strong>ใช้งานลื่นไหลทุกหน้าจอ</strong>
                  <span>ออกแบบมาเพื่อสมาร์ตโฟนข้างสนาม แท็บเล็ต และคอมพิวเตอร์</span>
                </div>
              </li>
            </ul>
          </div>
        </aside>
        <main
          className="m-0 flex min-h-dvh w-full max-w-none flex-col items-center px-[clamp(16px,5vw,32px)] pb-[max(20px,env(safe-area-inset-bottom))] pt-[max(20px,env(safe-area-inset-top))] [overflow-wrap:anywhere] md:justify-center md:px-8 md:pb-7 md:pt-10 lg:px-[clamp(32px,5vw,64px)] lg:py-12"
          id="main-content"
        >
          <div className="flex w-full max-w-md flex-[1_0_auto] flex-col gap-4 md:max-w-[30rem] md:flex-[0_1_auto] lg:max-w-[31rem]">
            <header className="mb-1 flex items-center">
              <Brand />
            </header>
            <div className="grid gap-1 [&>h1]:text-[clamp(1.5rem,4vw,1.875rem)] [&>h1]:font-bold [&>h1]:leading-[1.3] [&>h1]:tracking-[-0.01em] [&>p]:text-muted-foreground">
              <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>
                {title}
              </h1>
              {subtitle && <p>{subtitle}</p>}
            </div>
            <div className="grid content-start gap-4">{children}</div>
            <footer className="mt-auto pt-4 text-center text-xs text-muted-foreground md:mt-4">
              {mode === 'real'
                ? '© VERSPORT · ระบบบริหารจัดการแข่งขันกีฬามาตรฐานองค์กร'
                : 'VERSPORT · โหมดตัวอย่าง'}
            </footer>
          </div>
        </main>
      </div>
    </ThemeScope>
  );
}

export function ScorekeeperLayout({
  event,
  title,
  headingRef,
  scorekeeperActions,
  scoreEntry = false,
  headerActions,
  children,
}: {
  event: SportEvent;
  title: string;
  headingRef?: Ref<HTMLHeadingElement>;
  scorekeeperActions?: ReactNode;
  scoreEntry?: boolean;
  headerActions?: ReactNode;
  children: ReactNode;
}) {
  const [drawer, setDrawer] = useState(false);
  const scorekeeperHome = eventPath(event.slug, '/scorekeeper');
  const isPublic = event.visibility === 'public' && ['active', 'archived'].includes(event.status);

  const navGroups: NavGroup[] = [
    {
      title: 'พื้นที่ผู้บันทึกคะแนน',
      items: [
        {
          key: 'assigned',
          href: scorekeeperHome,
          label: 'แมตช์ที่ได้รับมอบหมาย',
          icon: ClipboardCheck,
        },
      ],
    },
    ...(isPublic
      ? [
          {
            title: 'หน้าสาธารณะ',
            items: [
              {
                key: 'public',
                href: eventPath(event.slug),
                label: 'หน้าสาธารณะของงาน',
                icon: ExternalLink,
              },
            ],
          } satisfies NavGroup,
        ]
      : []),
    workspaceGroup,
  ];

  const quickNavItems: QuickNavItem[] = [
    {
      key: 'assigned',
      href: scorekeeperHome,
      label: 'แมตช์',
      ariaLabel: 'แมตช์ที่ได้รับมอบหมาย',
      icon: ClipboardCheck,
    },
    {
      key: 'workspace',
      href: '/me/workspaces',
      label: 'พื้นที่ทำงาน',
      ariaLabel: 'ศูนย์รวมพื้นที่ทำงาน',
      icon: ArrowLeftRight,
    },
    {
      key: 'account',
      href: '/me/account',
      label: 'บัญชี',
      ariaLabel: 'บัญชีและความปลอดภัย',
      icon: UserCog,
    },
  ];

  const breadcrumbs = scoreEntry
    ? [
        { label: 'ศูนย์รวมพื้นที่ทำงาน', href: '/me/workspaces' },
        { label: 'พื้นที่ผู้บันทึกคะแนน', href: scorekeeperHome },
        { label: title },
      ]
    : [
        { label: 'ศูนย์รวมพื้นที่ทำงาน', href: '/me/workspaces' },
        { label: 'พื้นที่ผู้บันทึกคะแนน' },
      ];

  return (
    <ThemeScope
      className="min-h-dvh bg-background font-sans text-foreground [overflow-wrap:anywhere]"
      theme={{ preset: 'Athletic', mode: 'light' }}
    >
      <ControlPanelFrame
        platform={false}
        drawer={drawer}
        onDrawerChange={setDrawer}
        drawerTitle="เมนูผู้บันทึกคะแนน"
        menuButtonLabel="เปิดเมนูผู้บันทึกคะแนน"
        quickNavLabel="เมนูลัดผู้บันทึกคะแนน"
        context={
          <>
            <p>{event.title}</p>
            <small>พื้นที่ผู้บันทึกคะแนน</small>
          </>
        }
        mobileLabel={event.title}
        drawerDescription={`พื้นที่ผู้บันทึกคะแนน · ${event.title}`}
        topbarTitle={`พื้นที่ผู้บันทึกคะแนน / ${event.title}`}
        scopeLabel={
          scoreEntry
            ? `ตำแหน่งปัจจุบัน: บันทึกคะแนน · /e/${event.slug}/scorekeeper`
            : `ตำแหน่งปัจจุบัน: /e/${event.slug}/scorekeeper`
        }
        selected="assigned"
        quickNavItems={quickNavItems}
        heading={title}
        headingRef={headingRef}
        headingMeta={
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>{event.title}</span>
            <ScorekeeperNetworkBadge />
          </div>
        }
        headerActions={headerActions}
        breadcrumbs={breadcrumbs}
        navigation={(onSelect) => (
          <ControlPanelNavigation
            ariaLabel="เมนูผู้บันทึกคะแนน"
            groups={navGroups}
            selected="assigned"
            onSelect={onSelect}
            switcher={null}
            footer={
              scorekeeperActions && (
                <SidebarLogout>
                  <LogOut
                    size={15}
                    aria-hidden="true"
                    className="shrink-0 text-muted-foreground"
                  />
                  {scorekeeperActions}
                </SidebarLogout>
              )
            }
          />
        )}
      >
        <div className={scoreEntry ? 'mx-auto grid w-full max-w-5xl min-w-0 gap-4' : 'grid min-w-0 gap-4'}>
          {children}
        </div>
      </ControlPanelFrame>
    </ThemeScope>
  );
}

const adminSectionIcons: Record<keyof typeof adminSections, LucideIcon> = {
  theme: Palette,
  news: Newspaper,
  sports: Medal,
  divisions: Layers,
  teams: Users,
  venues: MapPin,
  schedule: CalendarDays,
  bracket: GitBranch,
  results: ClipboardCheck,
  placements: Award,
  members: ShieldCheck,
};

const workspaceItem: NavItem = {
  key: 'workspace',
  href: '/me/workspaces',
  label: 'ศูนย์รวมพื้นที่ทำงาน',
  icon: ArrowLeftRight,
};

const accountItem: NavItem = {
  key: 'account',
  href: '/me/account',
  label: 'บัญชีและความปลอดภัย',
  icon: UserCog,
};

const workspaceGroup: NavGroup = {
  title: 'หน้าหลักผู้ใช้งานและบัญชี',
  items: [workspaceItem, accountItem],
};

function buildNavGroups(platform: boolean, slug: string, realMode: boolean): NavGroup[] {
  if (platform) {
    const groups: NavGroup[] = [
      {
        title: 'จัดการแพลตฟอร์ม',
        items: [
          { key: 'events', href: '/super-admin/events', label: 'งานกีฬา', icon: Trophy },
          { key: 'accounts', href: '/super-admin/accounts', label: 'บัญชีผู้ใช้', icon: Users },
        ],
      },
    ];
    if (realMode) {
      groups.push({
        title: 'รายงานและประวัติ',
        items: [
          {
            key: 'reports',
            href: '/super-admin/reports',
            label: 'รายงานแพลตฟอร์ม',
            icon: BarChart3,
          },
          {
            key: 'audit-logs',
            href: '/super-admin/audit-logs',
            label: 'บันทึกเหตุการณ์ระบบ',
            icon: History,
          },
        ],
      });
    }
    return [...groups, workspaceGroup];
  }

  const manage = eventPath(slug, '/manage');
  const sectionItem = (key: keyof typeof adminSections): NavItem => ({
    key,
    href: `${manage}/${key}`,
    label: adminSections[key][1],
    icon: adminSectionIcons[key],
  });
  const realItem = (key: string, label: string, icon: LucideIcon): NavItem[] =>
    realMode ? [{ key, href: `${manage}/${key}`, label, icon }] : [];

  return [
    {
      items: [{ key: 'overview', href: manage, label: 'ภาพรวม', icon: LayoutDashboard }],
    },
    {
      title: 'เตรียมการแข่งขัน',
      items: [
        { ...sectionItem('sports'), label: 'กีฬาและทักษะวิชาการ' },
        sectionItem('divisions'),
        sectionItem('teams'),
        ...realItem('athletes', 'นักกีฬาและ E-ID', IdCard),
        sectionItem('venues'),
      ],
    },
    {
      title: 'จัดการแข่งขัน',
      items: [
        sectionItem('schedule'),
        ...realItem('auto-schedule', 'จัดตารางอัตโนมัติ', CalendarClock),
        sectionItem('bracket'),
        ...realItem('checkin', 'เช็กชื่อข้างสนาม', UserCheck),
      ],
    },
    {
      title: 'ตรวจผลและสรุปอันดับ',
      items: [
        sectionItem('results'),
        ...realItem('disputes', 'คำประท้วงผล', Scale),
        sectionItem('placements'),
      ],
    },
    {
      title: 'หน้าเว็บและข่าวสาร',
      items: [
        sectionItem('theme'),
        sectionItem('news'),
        ...realItem('media', 'คลังสื่อ', Images),
        { key: 'public', href: eventPath(slug), label: 'หน้าสาธารณะ', icon: ExternalLink },
      ],
    },
    {
      title: 'ทีมงาน',
      items: [sectionItem('members')],
    },
    ...(realMode
      ? [
          {
            title: 'เอกสารและประวัติ',
            collapsible: true,
            items: [
              ...realItem('certificates', 'เกียรติบัตร E-Cert', FileBadge),
              ...realItem('exports', 'ส่งออกรายงาน', FileSpreadsheet),
              ...realItem('audit-logs', 'บันทึกเหตุการณ์', History),
            ],
          },
        ]
      : []),
    workspaceGroup,
  ];
}

function buildQuickNav(groups: NavGroup[], shortcuts: Record<string, string>): QuickNavItem[] {
  const items = groups.flatMap((group) => group.items);
  return Object.entries(shortcuts).flatMap(([key, label]) => {
    const item = items.find((candidate) => candidate.key === key);
    return item ? [{ ...item, label, ariaLabel: `เมนูลัด ${label}` }] : [];
  });
}

const platformShortcuts = { events: 'งานกีฬา', accounts: 'ผู้ใช้', reports: 'รายงาน' };
const eventShortcuts = { overview: 'ภาพรวม', sports: 'กีฬา', schedule: 'ตาราง', results: 'ตรวจผล' };
const accountShortcuts = { workspace: 'พื้นที่ทำงาน', account: 'บัญชีของฉัน' };

function buildBreadcrumbs(route: ScreenRoute, heading: string): { label: string; href?: string }[] {
  if (route.audience === 'super-admin') {
    const items: { label: string; href?: string }[] = [];
    if (route.section === 'events' && (route.mode === 'new' || route.resourceId)) {
      items.push({ label: 'งานกีฬา', href: '/super-admin/events' });
      items.push({ label: heading });
    }
    return items;
  }
  const manage = eventPath(route.slug ?? '', '/manage');
  if (route.section === 'overview') return [];
  const items: { label: string; href?: string }[] = [{ label: 'ภาพรวม', href: manage }];
  if (route.section === 'divisions' && route.parentId) {
    items.push({ label: 'รุ่นการแข่งขัน', href: `${manage}/divisions` });
    items.push({ label: heading });
  } else if (route.section === 'news' && (route.mode === 'new' || route.resourceId)) {
    items.push({ label: 'ข่าวสาร', href: `${manage}/news` });
    items.push({ label: heading });
  } else if (route.section === 'results' && route.resourceId) {
    items.push({ label: 'ตรวจรับรองผล', href: `${manage}/results` });
    items.push({ label: heading });
  } else if (route.section === 'bracket' && route.resourceId) {
    items.push({ label: 'สายแข่งขัน', href: `${manage}/bracket` });
    items.push({ label: heading });
  } else {
    items.push({ label: heading });
  }
  return items;
}

function SidebarEventSwitcher({
  currentSlug,
  currentTitle,
  isSuperAdmin,
  onNavigate,
  onSelect,
}: {
  currentSlug: string;
  currentTitle?: string;
  isSuperAdmin: boolean;
  onNavigate?: (href: string) => boolean;
  onSelect?: () => void;
}) {
  const router = useRouter();
  const events = useAdminSwitcherEvents();
  const mode = useAuthMode();

  if (mode !== 'real' && !isSuperAdmin) return null;

  const canSwitchEvents = events.some((event) => event.slug !== currentSlug);
  return (
    <>
      {isSuperAdmin && currentSlug && (
        <ShadcnButton asChild variant="outline" className="w-full justify-start px-3 text-sm">
          <Link href="/super-admin/events" onClick={onSelect}>
            <ArrowLeft size={16} aria-hidden="true" />
            กลับไปจัดการแพลตฟอร์ม
          </Link>
        </ShadcnButton>
      )}
      {canSwitchEvents && (
        <label className="grid min-w-0 gap-1.5 rounded-xl border border-border bg-background p-2.5">
          <span className="flex items-center gap-1.5 px-0.5 text-xs font-semibold text-muted-foreground">
            <ArrowLeftRight size={14} aria-hidden="true" />
            {currentSlug ? 'สลับงานกีฬา' : 'เปิดงานกีฬา'}
          </span>
          <ShadcnSelect
            aria-label="เลือกงานกีฬาที่จะจัดการ"
            value={currentSlug}
            className="min-h-11 w-full rounded-lg bg-card px-2.5 py-1.5 text-xs font-semibold"
            onChange={(event) => {
              const next = event.target.value;
              if (!next) return;
              const href = eventPath(next, '/manage');
              const canNavigate = onNavigate?.(href) ?? true;
              onSelect?.();
              if (canNavigate) router.push(href);
            }}
          >
            {!currentSlug && (
              <option value="" disabled>
                เลือกงานกีฬา
              </option>
            )}
            {currentSlug && !events.some((event) => event.slug === currentSlug) && (
              <option value={currentSlug}>{currentTitle ?? currentSlug}</option>
            )}
            {events.map((event) => (
              <option key={event.slug} value={event.slug}>
                {event.name} ({event.slug})
              </option>
            ))}
          </ShadcnSelect>
        </label>
      )}
    </>
  );
}

export function ManagementLayout({
  route,
  title,
  heading = route.title,
  headingRef,
  subtitle,
  headingMeta,
  headerActions,
  navigationAction,
  onNavigate,
  children,
}: {
  route: ScreenRoute;
  title: string;
  heading?: string;
  headingRef?: Ref<HTMLHeadingElement>;
  subtitle?: string;
  headingMeta?: ReactNode;
  headerActions?: ReactNode;
  navigationAction?: ReactNode;
  onNavigate?: (href: string) => boolean;
  children: ReactNode;
}) {
  const mode = useAuthMode();
  const { profile } = useAuth();
  const [drawer, setDrawer] = useState(false);
  const platform = route.audience === 'super-admin';
  const slug = route.slug ?? '';
  const isSuperAdmin =
    Boolean(profile?.isSuperAdmin) ||
    (mode !== 'real' &&
      Boolean(profile?.workspaces.some((item) => item.audience === 'super-admin')));
  const roleLabel = platform || isSuperAdmin ? 'Super Admin' : 'Event Admin';
  const groups = buildNavGroups(platform, slug, mode === 'real');
  const quickNavItems = buildQuickNav(groups, platform ? platformShortcuts : eventShortcuts);
  const breadcrumbs = buildBreadcrumbs(route, heading);

  function intercept(event: MouseEvent<HTMLDivElement>) {
    if (
      !onNavigate ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    const href = link?.getAttribute('href');
    if (href?.startsWith('/') && !onNavigate(href)) {
      event.preventDefault();
      event.stopPropagation();
      setDrawer(false);
    }
  }

  function navigation(onSelect?: () => void) {
    return (
      <ControlPanelNavigation
        groups={groups}
        selected={route.section ?? ''}
        onSelect={onSelect}
        switcher={
          <SidebarEventSwitcher
            currentSlug={platform ? '' : slug}
            currentTitle={title}
            isSuperAdmin={isSuperAdmin}
            onNavigate={onNavigate}
            onSelect={onSelect}
          />
        }
        footer={
          navigationAction && (
            <SidebarLogout>
              <LogOut size={15} aria-hidden="true" className="shrink-0 text-muted-foreground" />
              {navigationAction}
            </SidebarLogout>
          )
        }
      />
    );
  }

  return (
    <ControlPanelFrame
      platform={platform}
      drawer={drawer}
      onDrawerChange={setDrawer}
      navigation={navigation}
      context={
        <>
          <p>{platform ? 'ศูนย์ควบคุมแพลตฟอร์ม' : title}</p>
          <small>{platform ? 'Super Admin · จัดการแพลตฟอร์ม' : `ศูนย์จัดการงานกีฬา · ${roleLabel}`}</small>
        </>
      }
      mobileLabel={platform ? 'ศูนย์ควบคุมแพลตฟอร์ม' : title}
      drawerDescription={platform ? 'ศูนย์ควบคุมแพลตฟอร์ม · Super Admin' : `ศูนย์จัดการงานกีฬา · ${title}`}
      topbarTitle={platform ? `ศูนย์ควบคุมแพลตฟอร์ม / ${heading}` : `ศูนย์จัดการงานกีฬา / ${title}`}
      scopeLabel={
        platform
          ? mode === 'real'
            ? 'ตำแหน่งปัจจุบัน: ศูนย์ควบคุมแพลตฟอร์ม (Super Admin)'
            : 'ตำแหน่งปัจจุบัน: ศูนย์ควบคุมแพลตฟอร์ม (จำลอง)'
          : mode === 'real'
            ? `ตำแหน่งปัจจุบัน: /e/${slug}/manage`
            : `ตำแหน่งปัจจุบัน: /e/${slug}/manage · จำลอง`
      }
      selected={route.section ?? ''}
      quickNavItems={quickNavItems}
      heading={heading}
      headingRef={headingRef}
      subtitle={subtitle}
      headingMeta={headingMeta}
      headerActions={headerActions}
      breadcrumbs={breadcrumbs}
      onClickCapture={intercept}
    >
      {children}
    </ControlPanelFrame>
  );
}

export function AccountControlLayout({
  profile,
  section,
  heading,
  subtitle,
  headingMeta,
  headerActions,
  breadcrumbs = [],
  navigationAction,
  children,
}: {
  profile: Session;
  section: 'workspace' | 'account';
  heading: string;
  subtitle?: string;
  headingMeta?: ReactNode;
  headerActions?: ReactNode;
  breadcrumbs?: { label: string; href?: string }[];
  navigationAction?: ReactNode;
  children: ReactNode;
}) {
  const mode = useAuthMode();
  const [drawer, setDrawer] = useState(false);

  const isPlatformAdmin =
    Boolean(profile.isSuperAdmin) ||
    profile.workspaces.some((item) => item.audience === 'super-admin');
  const primaryManage = !isPlatformAdmin
    ? profile.workspaces.find((item) => item.audience === 'manage' && item.slug)
    : undefined;
  const primaryManageTitle = primaryManage
    ? (primaryManage.eventName ??
      (primaryManage.label.replace(/\s*·\s*(แอดมินงานกีฬา|ผู้บันทึกคะแนน|ผู้จัดการทีม).*$/, '').trim() ||
        primaryManage.label))
    : '';
  const slug = primaryManage?.slug ?? '';

  const groups =
    isPlatformAdmin || primaryManage
      ? buildNavGroups(isPlatformAdmin, slug, mode === 'real')
      : [workspaceGroup];
  const quickNavItems = buildQuickNav(
    groups,
    isPlatformAdmin ? platformShortcuts : primaryManage ? eventShortcuts : accountShortcuts,
  );

  function navigation(onSelect?: () => void) {
    return (
      <ControlPanelNavigation
        groups={groups}
        selected={section}
        onSelect={onSelect}
        switcher={
          <SidebarEventSwitcher
            currentSlug={isPlatformAdmin ? '' : slug}
            isSuperAdmin={Boolean(profile.isSuperAdmin)}
            onSelect={onSelect}
          />
        }
        footer={
          navigationAction && (
            <SidebarLogout>
              <LogOut size={15} aria-hidden="true" className="shrink-0 text-muted-foreground" />
              {navigationAction}
            </SidebarLogout>
          )
        }
      />
    );
  }

  return (
    <ThemeScope
      theme={{ preset: 'Athletic', mode: 'light' }}
      className="min-h-dvh bg-background font-sans text-foreground"
    >
      <ControlPanelFrame
        platform={!primaryManage}
        drawer={drawer}
        onDrawerChange={setDrawer}
        navigation={navigation}
        context={
          isPlatformAdmin ? (
            <>
              <p>ศูนย์ควบคุมแพลตฟอร์ม</p>
              <small>Super Admin</small>
            </>
          ) : primaryManage ? (
            <>
              <p>{primaryManageTitle}</p>
              <small>ศูนย์จัดการงานกีฬา · {slug}</small>
            </>
          ) : (
            <>
              <p>ศูนย์รวมพื้นที่ทำงาน</p>
              <small>{profile.name}</small>
            </>
          )
        }
        mobileLabel={
          isPlatformAdmin ? 'ศูนย์ควบคุมแพลตฟอร์ม' : primaryManage ? primaryManageTitle : 'ศูนย์รวมพื้นที่ทำงาน'
        }
        drawerDescription={
          isPlatformAdmin
            ? 'ศูนย์ควบคุมแพลตฟอร์ม · Super Admin'
            : primaryManage
              ? 'ศูนย์จัดการงานกีฬา · ' + primaryManageTitle
              : profile.email
        }
        topbarTitle={
          isPlatformAdmin
            ? 'ศูนย์ควบคุมแพลตฟอร์ม / บัญชีและพื้นที่ทำงาน'
            : primaryManage
              ? 'ศูนย์จัดการงานกีฬา / ' + primaryManageTitle
              : 'ศูนย์รวมพื้นที่ทำงาน'
        }
        scopeLabel={
          isPlatformAdmin
            ? mode === 'real'
              ? 'ตำแหน่งปัจจุบัน: ศูนย์ควบคุมแพลตฟอร์ม (Super Admin)'
              : 'ตำแหน่งปัจจุบัน: ศูนย์ควบคุมแพลตฟอร์ม (จำลอง)'
            : primaryManage
              ? 'ตำแหน่งปัจจุบัน: /e/' + slug + '/manage'
              : 'ตำแหน่งปัจจุบัน: /me/workspaces'
        }
        selected={section}
        quickNavItems={quickNavItems}
        heading={heading}
        subtitle={subtitle}
        headingMeta={headingMeta}
        headerActions={headerActions}
        breadcrumbs={breadcrumbs}
      >
        {children}
      </ControlPanelFrame>
    </ThemeScope>
  );
}
