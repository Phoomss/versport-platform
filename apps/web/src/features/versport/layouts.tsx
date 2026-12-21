import {
  ControlPanelFrame,
  ControlPanelNavigation,
  SidebarLogout,
  type NavItem,
  type NavGroup,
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
  ClipboardCheck,
  ExternalLink,
  FileBadge,
  FileSpreadsheet,
  GitBranch,
  History,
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
  Settings,
  Shield,
  ShieldCheck,
  Smartphone,
  Trophy,
  UserCheck,
  UserCog,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { MouseEvent, ReactNode, Ref } from 'react';
import { ShadcnSelect } from '@/components/ui/select';
import { useAdminSwitcherEvents } from './admin-events-context';
import type { EventTheme, Session, SportEvent } from './contracts';
import { adminSections, eventPath, type ScreenRoute } from './routes';
import { ThemeScope } from './theme-scope';
import { Action, Brand, EventIdentity, PublicNav } from './ui';
import { useAuth, useAuthMode } from './auth/provider';
import { ScorekeeperAccountMenu } from './scorekeeper/header-actions';
import { ScorekeeperNetworkBadge } from './scorekeeper-status';

export function PublicLayout({
  event,
  theme = event.theme,
  selected,
  navigation = true,
  published = false,
  children,
}: {
  event: SportEvent;
  theme?: EventTheme;
  selected: string;
  navigation?: boolean;
  published?: boolean;
  children: ReactNode;
}) {
  const { slug, title } = event;
  const favicon = event.theme.assets?.favicon?.src;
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
    <ThemeScope theme={theme} className={`vs-surface vs-event-home${published ? ' vs-published-event' : ''}`}>
      <main id="main-content" className="vs-public">
        <header className="vs-public-header mb-3 grid min-h-12 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
          <Brand />
          <Link
            className="vs-event-label flex min-h-11 min-w-0 items-center gap-3 text-base font-bold leading-[1.4]"
            href={eventPath(slug)}
          >
            <EventIdentity title={title} theme={theme} />
          </Link>
          {navigation && (
            <Link
              className="vs-menu-link inline-flex min-h-12 min-w-12 items-center justify-center text-sm font-semibold"
              href={eventPath(slug, '/more')}
            >
              เมนู
            </Link>
          )}
        </header>
        {children}
        {navigation && <PublicNav slug={slug} selected={selected} />}
      </main>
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
      className="vs-auth-shell min-h-dvh overflow-x-clip bg-background text-foreground [background-image:radial-gradient(circle_at_96%_8%,color-mix(in_srgb,var(--color-brand)_24%,transparent),transparent_40%),radial-gradient(circle_at_0%_100%,color-mix(in_srgb,var(--color-brand)_8%,transparent),transparent_44%)] [&_.vs-brand]:min-h-12 [&_.vs-brand]:text-[1.75rem] [&_.vs-brand]:leading-none [&_.vs-button]:min-h-12 [&_.vs-button]:rounded-xl [&_.vs-button]:font-semibold motion-reduce:[&_.vs-button]:transition-none"
    >
      <div className="vs-auth-stage grid min-h-dvh grid-cols-1 lg:grid-cols-[minmax(24rem,42%)_minmax(0,1fr)]">
        <aside
          className="vs-auth-showcase relative hidden flex-col justify-center overflow-hidden bg-[var(--color-hero)] bg-cover bg-center p-[clamp(40px,5vw,64px)] text-white lg:flex [background-image:radial-gradient(circle_at_22%_14%,color-mix(in_srgb,var(--color-brand)_24%,transparent),transparent_46%),linear-gradient(180deg,rgba(12,18,13,0.72),rgba(12,18,13,0.56)_48%,rgba(12,18,13,0.82)),url(/images/auth-stadium.webp)]"
          aria-hidden="true"
        >
          <div className="vs-auth-showcase-inner relative z-10 mx-auto grid max-w-[27rem] gap-5">
            <span className="vs-auth-showcase-badge inline-flex items-center justify-self-start gap-1.5 rounded-full border border-[color-mix(in_srgb,var(--primary)_40%,transparent)] bg-[color-mix(in_srgb,var(--primary)_15%,transparent)] px-3.5 py-1.5 text-xs font-bold tracking-[0.08em] text-primary backdrop-blur-sm">
              <Activity size={14} aria-hidden="true" />
              VERSPORT PLATFORM
            </span>
            <p className="vs-auth-showcase-title m-0 text-[clamp(1.85rem,2.5vw,2.35rem)] font-bold leading-[1.24] text-white [text-shadow:0_2px_16px_rgb(0_0_0/0.35)]">
              ระบบบริหารจัดการการ
              <br />
              แข่งขันกีฬาส่วนกลาง
            </p>
            <p className="vs-auth-showcase-desc m-0 text-[0.98rem] leading-[1.65] text-white/85">
              เข้าถึงตารางแข่ง บันทึกผลคะแนน และจัดการสิทธิ์ทุกบทบาทได้อย่างปลอดภัยในที่เดียว
            </p>
            <ul className="vs-auth-showcase-list m-0 mt-2 grid list-none gap-3 p-0 [&>li]:grid [&>li]:grid-cols-[42px_minmax(0,1fr)] [&>li]:items-center [&>li]:gap-3.5 [&>li]:rounded-2xl [&>li]:border [&>li]:border-white/10 [&>li]:bg-black/40 [&>li]:px-4 [&>li]:py-3.5 [&>li]:shadow-lg [&>li]:backdrop-blur-md [&_strong]:mb-0.5 [&_strong]:block [&_strong]:text-[0.95rem] [&_strong]:font-[650] [&_strong]:text-white [&_li>div>span]:block [&_li>div>span]:text-[0.83rem] [&_li>div>span]:leading-[1.48] [&_li>div>span]:text-white/85">
              <li>
                <span className="vs-auth-showcase-icon inline-flex size-[42px] shrink-0 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--primary)_40%,transparent)] bg-[color-mix(in_srgb,var(--primary)_15%,transparent)] text-primary">
                  <Shield size={19} />
                </span>
                <div>
                  <strong>ปลอดภัยมาตรฐานองค์กร</strong>
                  <span>แยกสิทธิ์ตามงานกีฬา รองรับการยืนยันตัวตนสองชั้น (MFA)</span>
                </div>
              </li>
              <li>
                <span className="vs-auth-showcase-icon inline-flex size-[42px] shrink-0 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--primary)_40%,transparent)] bg-[color-mix(in_srgb,var(--primary)_15%,transparent)] text-primary">
                  <Trophy size={19} />
                </span>
                <div>
                  <strong>ครบทุกบทบาทในที่เดียว</strong>
                  <span>Super Admin, Event Admin, ผู้บันทึกคะแนน และผู้จัดการทีม</span>
                </div>
              </li>
              <li>
                <span className="vs-auth-showcase-icon inline-flex size-[42px] shrink-0 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--primary)_40%,transparent)] bg-[color-mix(in_srgb,var(--primary)_15%,transparent)] text-primary">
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
          className="vs-auth m-0 flex min-h-dvh w-full max-w-none flex-col items-center px-[clamp(16px,5vw,32px)] pb-[max(20px,env(safe-area-inset-bottom))] pt-[max(20px,env(safe-area-inset-top))] [overflow-wrap:anywhere] md:justify-center md:px-8 md:pb-7 md:pt-10 lg:px-[clamp(32px,5vw,64px)] lg:py-12"
          id="main-content"
        >
          <div className="vs-auth-inner flex w-full max-w-md flex-[1_0_auto] flex-col gap-4 md:max-w-[30rem] md:flex-[0_1_auto] lg:max-w-[31rem]">
            <header className="mb-1 flex items-center">
              <Brand />
            </header>
            <div className="vs-auth-heading grid gap-1 [&>h1]:text-[clamp(1.5rem,4vw,1.875rem)] [&>h1]:font-bold [&>h1]:leading-[1.3] [&>h1]:tracking-[-0.01em] [&>p]:text-muted-foreground">
              <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>
                {title}
              </h1>
              {subtitle && <p>{subtitle}</p>}
            </div>
            <div className="vs-stack vs-auth-body grid content-start gap-4">{children}</div>
            <footer className="vs-auth-footer mt-auto pt-4 text-center text-[var(--type-caption-size)] leading-[var(--type-caption-line)] text-muted-foreground md:mt-4">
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
  return (
    <ThemeScope className="min-h-dvh bg-background font-sans text-foreground" theme={event.theme}>
      <main
        id="main-content"
        className={`mx-auto grid min-w-0 w-full max-w-6xl content-start gap-5 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] [overflow-wrap:anywhere] sm:pl-[max(1.5rem,env(safe-area-inset-left))] sm:pr-[max(1.5rem,env(safe-area-inset-right))] lg:gap-6 lg:pt-8 [&>*]:min-w-0 [&>h1]:m-0 [&>h1]:text-2xl [&>h1]:font-bold sm:[&>h1]:text-3xl ${scoreEntry ? 'lg:max-w-5xl' : ''}`}
      >
        <header className="mb-3 flex flex-wrap items-center justify-between gap-3 lg:mb-6">
          <Brand />
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {headerActions}
            <Action href="/workspace">เลือกพื้นที่ทำงาน</Action>
            {scorekeeperActions && <ScorekeeperAccountMenu actions={scorekeeperActions} />}
          </div>
        </header>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
          <p>
            {event.title}
            {scorekeeperActions && ' · ผู้บันทึกคะแนน'}
          </p>
          <ScorekeeperNetworkBadge />
        </div>
        <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>
          {title}
        </h1>
        {children}
        {scorekeeperActions && (
          <nav
            className="mt-4 grid items-center gap-3 border-t pt-4 text-sm text-muted-foreground sm:grid-cols-[1fr_auto_1fr]"
            aria-label="พื้นที่ผู้บันทึกคะแนน"
          >
            {event.visibility === 'public' && ['active', 'archived'].includes(event.status) && (
              <div className="sm:justify-self-start">
                <Action href={eventPath(event.slug)}>
                  <ArrowLeft size={15} aria-hidden="true" />
                  กลับสู่หน้าสาธารณะ
                </Action>
              </div>
            )}
            <p className="text-center text-xs">© VERSPORT · ระบบบริหารจัดการแข่งขันกีฬา</p>
            <div className="grid sm:justify-self-end">{scorekeeperActions}</div>
          </nav>
        )}
      </main>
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

function buildPlatformAdminItems(realMode: boolean): NavItem[] {
  return [
    { key: 'events', href: '/super-admin/events', label: 'งานกีฬา', icon: Trophy },
    { key: 'accounts', href: '/super-admin/accounts', label: 'บัญชีผู้ใช้', icon: Users },
    ...(realMode
      ? [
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
        ]
      : []),
  ];
}

function buildNavGroups(
  platform: boolean,
  slug: string,
  realMode: boolean,
  includePlatformGroup = false,
): NavGroup[] {
  if (platform) {
    return [
      {
        title: 'จัดการแพลตฟอร์ม',
        items: buildPlatformAdminItems(realMode),
      },
      {
        title: 'บัญชีและพื้นที่ทำงาน',
        items: [
          { key: 'account', href: '/account', label: 'บัญชีของฉัน', icon: UserCog },
          { key: 'workspace', href: '/workspace', label: 'เลือกพื้นที่ทำงาน', icon: ArrowLeftRight },
        ],
      },
    ];
  }
  const manage = eventPath(slug, '/manage');
  const sectionItem = (key: keyof typeof adminSections): NavItem => ({
    key,
    href: `${manage}/${key}`,
    label: adminSections[key][1],
    icon: adminSectionIcons[key],
  });
  return [
    ...(includePlatformGroup
      ? [
          {
            title: 'จัดการแพลตฟอร์ม (Super Admin)',
            items: buildPlatformAdminItems(realMode).map((item) => ({
              ...item,
              key: `platform-${item.key}`,
            })),
          },
        ]
      : []),
    {
      title: 'ภาพรวมและตั้งค่า',
      items: [
        { key: 'overview', href: manage, label: 'ภาพรวม', icon: LayoutDashboard },
        sectionItem('theme'),
        sectionItem('news'),
      ],
    },
    {
      title: 'ข้อมูลการแข่งขัน',
      items: [
        sectionItem('sports'),
        sectionItem('divisions'),
        sectionItem('teams'),
        ...(realMode
          ? [{ key: 'athletes', href: `${manage}/athletes`, label: 'นักกีฬาและ E-ID', icon: IdCard }]
          : []),
        sectionItem('venues'),
      ],
    },
    {
      title: 'ตารางและผลการแข่งขัน',
      items: [
        sectionItem('schedule'),
        ...(realMode
          ? [
              {
                key: 'auto-schedule',
                href: `${manage}/auto-schedule`,
                label: 'จัดตารางอัตโนมัติ',
                icon: CalendarClock,
              },
            ]
          : []),
        sectionItem('bracket'),
        ...(realMode
          ? [
              {
                key: 'checkin',
                href: `${manage}/checkin`,
                label: 'เช็กชื่อข้างสนาม',
                icon: UserCheck,
              },
            ]
          : []),
        sectionItem('results'),
        ...(realMode
          ? [
              {
                key: 'disputes',
                href: `${manage}/disputes`,
                label: 'คำประท้วงผล',
                icon: Scale,
              },
            ]
          : []),
        sectionItem('placements'),
      ],
    },
    ...(realMode
      ? [
          {
            title: 'เอกสาร สื่อ และประวัติ',
            items: [
              {
                key: 'certificates',
                href: `${manage}/certificates`,
                label: 'เกียรติบัตร E-Cert',
                icon: FileBadge,
              },
              {
                key: 'exports',
                href: `${manage}/exports`,
                label: 'ส่งออกรายงาน',
                icon: FileSpreadsheet,
              },
              {
                key: 'media',
                href: `${manage}/media`,
                label: 'คลังสื่อ',
                icon: Images,
              },
              {
                key: 'audit-logs',
                href: `${manage}/audit-logs`,
                label: 'บันทึกเหตุการณ์',
                icon: History,
              },
            ],
          },
        ]
      : []),
    {
      title: 'ทีมงานและบัญชี',
      items: [
        sectionItem('members'),
        ...(slug
          ? [{ key: 'public', href: eventPath(slug), label: 'หน้าสาธารณะ', icon: ExternalLink }]
          : []),
        { key: 'account', href: '/account', label: 'บัญชีของฉัน', icon: UserCog },
        { key: 'workspace', href: '/workspace', label: 'เลือกพื้นที่ทำงาน', icon: ArrowLeftRight },
      ],
    },
  ];
}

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
    items.push({ label: 'ชนิดกีฬา', href: `${manage}/sports` });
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

function sidebarInitials(name?: string, email?: string) {
  const source = (name || email || 'U').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase();
  return source.slice(0, 2).toUpperCase() || 'U';
}

function SidebarProfileCard({
  profile,
  roleLabel,
  onSelect,
}: {
  profile?: Session | null;
  roleLabel: string;
  onSelect?: () => void;
}) {
  if (!profile) return null;
  return (
    <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-border bg-background/70 px-2.5 py-2">
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-foreground text-xs font-bold text-background"
          aria-hidden="true"
        >
          {sidebarInitials(profile.name, profile.email)}
        </span>
        <div className="grid min-w-0 leading-tight">
          <strong className="truncate text-xs font-semibold text-foreground">{profile.name}</strong>
          <small className="truncate text-[0.7rem] text-muted-foreground">{roleLabel}</small>
        </div>
      </div>
      <Link
        href="/account"
        onClick={onSelect}
        aria-label="ตั้งค่าบัญชีผู้ใช้"
        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
      >
        <Settings size={15} aria-hidden="true" />
      </Link>
    </div>
  );
}

function SidebarEventSwitcher({
  currentSlug,
  isSuperAdmin,
  onNavigate,
  onSelect,
}: {
  currentSlug: string;
  isSuperAdmin: boolean;
  onNavigate?: (href: string) => boolean;
  onSelect?: () => void;
}) {
  const router = useRouter();
  const events = useAdminSwitcherEvents();
  const mode = useAuthMode();

  if (mode !== 'real') return null;
  if (!isSuperAdmin && events.length <= 1) return null;
  if (isSuperAdmin && events.length === 0) return null;

  const value = currentSlug || (isSuperAdmin ? '__platform__' : '__workspace__');

  return (
    <div className="mb-3 grid gap-1.5 rounded-xl border border-border bg-background/75 p-2.5">
      <span className="flex items-center gap-1.5 px-0.5 text-[0.7rem] font-semibold text-muted-foreground">
        <ArrowLeftRight size={12} aria-hidden="true" />
        สลับขอบเขตงานกีฬา
      </span>
      <ShadcnSelect
        aria-label="เลือกงานกีฬาที่จะจัดการ"
        value={value}
        className="min-h-[44px] rounded-lg bg-card px-2.5 py-1.5 text-xs font-semibold"
        onChange={(event) => {
          const next = event.target.value;
          if (next === '__workspace__') return;
          const targetHref =
            next === '__platform__' ? '/super-admin/events' : eventPath(next, '/manage');
          if (onNavigate && !onNavigate(targetHref)) return;
          onSelect?.();
          router.push(targetHref);
        }}
      >
        {isSuperAdmin ? (
          <option value="__platform__">แพลตฟอร์มส่วนกลาง (Super Admin)</option>
        ) : (
          !currentSlug && <option value="__workspace__">เลือกงานกีฬาที่ต้องการ…</option>
        )}
        {events.map((ev) => (
          <option key={ev.slug} value={ev.slug}>
            {ev.name} ({ev.slug})
          </option>
        ))}
      </ShadcnSelect>
      {isSuperAdmin && currentSlug && (
        <Link
          href="/super-admin/events"
          onClick={onSelect}
          className="mt-0.5 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
        >
          <ArrowLeft size={13} aria-hidden="true" />
          กลับสู่แพลตฟอร์มหลัก
        </Link>
      )}
    </div>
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
  const manage = eventPath(slug, '/manage');
  const isSuperAdmin = Boolean(profile?.isSuperAdmin);
  const groups = buildNavGroups(platform, slug, mode === 'real', mode === 'real' && isSuperAdmin);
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
            isSuperAdmin={isSuperAdmin}
            onNavigate={onNavigate}
            onSelect={onSelect}
          />
        }
        footer={
          <>
            <SidebarProfileCard
              profile={profile}
              roleLabel={platform || isSuperAdmin ? 'Super Admin' : 'Event Admin'}
              onSelect={onSelect}
            />
            {navigationAction && (
              <SidebarLogout>
                <LogOut size={15} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                {navigationAction}
              </SidebarLogout>
            )}
          </>
        }
      />
    );
  }

  const quickNavItems: {
    key: string;
    href: string;
    label: string;
    ariaLabel: string;
    icon: LucideIcon;
  }[] = platform
    ? [
        {
          key: 'events',
          href: '/super-admin/events',
          label: 'งานกีฬา',
          ariaLabel: 'เมนูลัด งานกีฬา',
          icon: Trophy,
        },
        {
          key: 'accounts',
          href: '/super-admin/accounts',
          label: 'บัญชี',
          ariaLabel: 'เมนูลัด บัญชีผู้ใช้',
          icon: Users,
        },
        {
          key: 'workspace',
          href: '/workspace',
          label: 'พื้นที่',
          ariaLabel: 'เลือกพื้นที่ทำงาน',
          icon: ArrowLeftRight,
        },
        {
          key: 'account',
          href: '/account',
          label: 'บัญชีฉัน',
          ariaLabel: 'บัญชีของฉัน',
          icon: UserCog,
        },
      ]
    : [
        {
          key: 'overview',
          href: manage,
          label: 'ภาพรวม',
          ariaLabel: 'เมนูลัด ภาพรวม',
          icon: LayoutDashboard,
        },
        {
          key: 'schedule',
          href: `${manage}/schedule`,
          label: 'ตาราง',
          ariaLabel: 'เมนูลัด ตารางแข่งขัน',
          icon: CalendarDays,
        },
        {
          key: 'results',
          href: `${manage}/results`,
          label: 'ตรวจผล',
          ariaLabel: 'เมนูลัด ตรวจผล',
          icon: ClipboardCheck,
        },
        {
          key: 'sports',
          href: `${manage}/sports`,
          label: 'กีฬา',
          ariaLabel: 'เมนูลัด กีฬา',
          icon: Medal,
        },
      ];

  return (
    <ControlPanelFrame
      platform={platform}
      drawer={drawer}
      onDrawerChange={setDrawer}
      navigation={navigation}
      context={
        <>
          <p>{platform ? 'PLATFORM CONTROL' : title}</p>
          {!platform && <small>Event Admin · {slug}</small>}
        </>
      }
      mobileLabel={platform ? 'Super Admin' : title}
      drawerDescription={platform ? 'Platform Control · Super Admin' : 'Event Admin · ' + title}
      topbarTitle={platform ? title : 'Event Admin / ' + title}
      scopeLabel={
        platform
          ? mode === 'real'
            ? 'สิทธิ์ระดับส่วนกลาง'
            : 'บัญชีจำลอง · สิทธิ์ระดับส่วนกลาง'
          : mode === 'real'
            ? 'ขอบเขตงาน: ' + slug
            : 'ขอบเขตงาน: ' + slug + ' · จำลอง'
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
  const manage = slug ? eventPath(slug, '/manage') : '';

  const groups: NavGroup[] = isPlatformAdmin
    ? buildNavGroups(true, '', mode === 'real')
    : primaryManage
      ? buildNavGroups(false, slug, mode === 'real')
      : [
          {
            title: 'บัญชีและพื้นที่ทำงาน',
            items: [
              { key: 'workspace', href: '/workspace', label: 'เลือกพื้นที่ทำงาน', icon: ArrowLeftRight },
              { key: 'account', href: '/account', label: 'บัญชีของฉัน', icon: UserCog },
            ],
          },
        ];

  const quickNavItems: {
    key: string;
    href: string;
    label: string;
    ariaLabel: string;
    icon: LucideIcon;
  }[] = isPlatformAdmin
    ? [
        {
          key: 'events',
          href: '/super-admin/events',
          label: 'งานกีฬา',
          ariaLabel: 'เมนูลัด งานกีฬา',
          icon: Trophy,
        },
        {
          key: 'accounts',
          href: '/super-admin/accounts',
          label: 'บัญชีผู้ใช้',
          ariaLabel: 'เมนูลัด บัญชีผู้ใช้',
          icon: Users,
        },
        {
          key: 'workspace',
          href: '/workspace',
          label: 'พื้นที่',
          ariaLabel: 'เลือกพื้นที่ทำงาน',
          icon: ArrowLeftRight,
        },
        {
          key: 'account',
          href: '/account',
          label: 'บัญชีฉัน',
          ariaLabel: 'บัญชีของฉัน',
          icon: UserCog,
        },
      ]
    : primaryManage
      ? [
          {
            key: 'overview',
            href: manage,
            label: 'ภาพรวม',
            ariaLabel: 'เมนูลัด ภาพรวม',
            icon: LayoutDashboard,
          },
          {
            key: 'schedule',
            href: `${manage}/schedule`,
            label: 'ตาราง',
            ariaLabel: 'เมนูลัด ตารางแข่งขัน',
            icon: CalendarDays,
          },
          {
            key: 'workspace',
            href: '/workspace',
            label: 'พื้นที่',
            ariaLabel: 'เลือกพื้นที่ทำงาน',
            icon: ArrowLeftRight,
          },
          {
            key: 'account',
            href: '/account',
            label: 'บัญชีฉัน',
            ariaLabel: 'บัญชีของฉัน',
            icon: UserCog,
          },
        ]
      : [
          {
            key: 'workspace',
            href: '/workspace',
            label: 'พื้นที่ทำงาน',
            ariaLabel: 'เลือกพื้นที่ทำงาน',
            icon: ArrowLeftRight,
          },
          {
            key: 'account',
            href: '/account',
            label: 'บัญชีของฉัน',
            ariaLabel: 'บัญชีของฉัน',
            icon: UserCog,
          },
        ];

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
          <>
            <SidebarProfileCard
              profile={profile}
              roleLabel={isPlatformAdmin ? 'Super Admin' : primaryManage ? 'Event Admin' : 'ผู้ใช้งาน'}
              onSelect={onSelect}
            />
            {navigationAction && (
              <SidebarLogout>
                <LogOut size={15} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                {navigationAction}
              </SidebarLogout>
            )}
          </>
        }
      />
    );
  }

  return (
    <ThemeScope
      theme={{ preset: 'Athletic', mode: 'light' }}
      className="vs-surface vs-sa-shell min-h-dvh bg-background text-foreground"
    >
      <ControlPanelFrame
        platform={!primaryManage}
        drawer={drawer}
        onDrawerChange={setDrawer}
        navigation={navigation}
        context={
          isPlatformAdmin ? (
            <p>PLATFORM CONTROL</p>
          ) : primaryManage ? (
            <>
              <p>{primaryManageTitle}</p>
              <small>Event Admin · {slug}</small>
            </>
          ) : (
            <>
              <p>VERSPORT CONTROL</p>
              <small>{profile.name}</small>
            </>
          )
        }
        mobileLabel={
          isPlatformAdmin ? 'Super Admin' : primaryManage ? primaryManageTitle : 'บัญชีผู้ใช้'
        }
        drawerDescription={
          isPlatformAdmin
            ? 'Platform Control · Super Admin'
            : primaryManage
              ? 'Event Admin · ' + primaryManageTitle
              : profile.email
        }
        topbarTitle={
          isPlatformAdmin
            ? 'Super Admin / แพลตฟอร์ม'
            : primaryManage
              ? 'Event Admin / ' + primaryManageTitle
              : 'บัญชีและพื้นที่ทำงาน'
        }
        scopeLabel={
          isPlatformAdmin
            ? mode === 'real'
              ? 'สิทธิ์ระดับส่วนกลาง'
              : 'บัญชีจำลอง · สิทธิ์ระดับส่วนกลาง'
            : primaryManage
              ? 'ขอบเขตงาน: ' + slug
              : profile.email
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
