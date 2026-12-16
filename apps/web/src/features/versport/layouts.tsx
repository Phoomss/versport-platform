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
  ChevronRight,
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
  Menu,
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
import { useEffect, useRef, useState } from 'react';
import type { MouseEvent, ReactNode, Ref } from 'react';
import { Badge } from '@/components/ui/badge';
import { ShadcnSelect } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useAdminSwitcherEvents } from './admin-events-context';
import { IconButton } from './primitives';
import type { EventTheme, Session, SportEvent } from './contracts';
import { adminSections, eventPath, type ScreenRoute } from './routes';
import { ThemeScope } from './theme-scope';
import { Action, Brand, PublicNav } from './ui';
import { useAuth, useAuthMode } from './auth/provider';

export function PublicLayout({
  event,
  theme = event.theme,
  selected,
  navigation = true,
  children,
}: {
  event: SportEvent;
  theme?: EventTheme;
  selected: string;
  navigation?: boolean;
  children: ReactNode;
}) {
  const { slug, title, shortTitle } = event;
  const favicon = event.theme.assets?.favicon?.src;
  useEffect(() => {
    if (!favicon) return;
    const link = document.createElement('link');
    link.rel = 'icon';
    link.href = favicon;
    link.dataset.versportEventIcon = slug;
    document.head.append(link);
    return () => link.remove();
  }, [slug, favicon]);
  return (
    <ThemeScope theme={theme} className="vs-surface vs-event-home">
      <main id="main-content" className="vs-public">
        <header className="vs-public-header">
          <Brand />
          {theme.assets?.logo && <img src={theme.assets.logo.src} width={30} height={30} alt="" />}
          <Link className="vs-event-label" href={eventPath(slug)}>
            {shortTitle ?? title}
          </Link>
          {navigation && (
            <Link className="vs-menu-link" href={eventPath(slug, '/more')}>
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
          className="vs-auth-showcase relative hidden flex-col justify-center overflow-hidden bg-[var(--color-hero)] bg-cover bg-center p-[clamp(40px,5vw,64px)] text-white lg:flex [background-image:radial-gradient(circle_at_22%_14%,color-mix(in_srgb,var(--color-brand)_24%,transparent),transparent_46%),linear-gradient(180deg,rgba(12,18,13,0.72),rgba(12,18,13,0.56)_48%,rgba(12,18,13,0.82)),url(/images/auth-stadium.jpg)]"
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
  children,
}: {
  event: SportEvent;
  title: string;
  headingRef?: Ref<HTMLHeadingElement>;
  scorekeeperActions?: ReactNode;
  scoreEntry?: boolean;
  children: ReactNode;
}) {
  return (
    <ThemeScope className="vs-surface" theme={{ ...event.theme, mode: 'light' }}>
      <main
        id="main-content"
        className={`vs-public vs-role vs-stack${scoreEntry ? ' vs-score-workspace' : ''}`}
      >
        <header className="vs-public-header">
          <Brand />
          {!scorekeeperActions && <Action href="/workspace">เลือกพื้นที่ทำงาน</Action>}
        </header>
        <p className="vs-muted">
          {event.title}
          {scorekeeperActions && ' · ผู้บันทึกคะแนน'}
        </p>
        <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>
          {title}
        </h1>
        {children}
        {scorekeeperActions && (
          <nav className="vs-stack" aria-label="พื้นที่ผู้บันทึกคะแนน">
            {event.visibility === 'public' && ['active', 'archived'].includes(event.status) && (
              <Action href={eventPath(event.slug)}>หน้าสาธารณะ</Action>
            )}
            <Action href="/workspace">เลือกพื้นที่ทำงาน</Action>
            {scorekeeperActions}
          </nav>
        )}
      </main>
    </ThemeScope>
  );
}

interface NavItem {
  key: string;
  href: string;
  label: string;
  icon: LucideIcon;
}

interface NavGroup {
  title: string;
  items: NavItem[];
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
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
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
        className="min-h-[38px] rounded-lg bg-card px-2.5 py-1.5 text-xs font-semibold"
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
          className="mt-0.5 inline-flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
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
  const drawerReturnFocus = useRef<HTMLElement | null>(null);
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
      <nav className="vs-management-nav" aria-label="เมนูจัดการงาน">
        <SidebarEventSwitcher
          currentSlug={platform ? '' : slug}
          isSuperAdmin={isSuperAdmin}
          onNavigate={onNavigate}
          onSelect={onSelect}
        />
        {groups.map((group) => (
          <div className="vs-nav-group" key={group.title}>
            <span className="vs-nav-group-label">{group.title}</span>
            {group.items.map(({ key, href, label, icon: Icon }) => (
              <Link
                key={key}
                href={href}
                onClick={onSelect}
                aria-current={key === route.section ? 'page' : undefined}
              >
                <Icon size={18} aria-hidden="true" className="vs-nav-icon" />
                <span>{label}</span>
              </Link>
            ))}
          </div>
        ))}
        <div className="vs-nav-footer">
          <SidebarProfileCard
            profile={profile}
            roleLabel={platform || isSuperAdmin ? 'Super Admin' : 'Event Admin'}
            onSelect={onSelect}
          />
          {navigationAction && (
            <div className="vs-nav-logout-wrap">
              <LogOut size={15} aria-hidden="true" className="text-muted-foreground" />
              {navigationAction}
            </div>
          )}
        </div>
      </nav>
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
    <div
      className={
        platform
          ? 'vs-management vs-management-platform !grid !min-h-dvh !grid-cols-[248px_minmax(0,1fr)] max-[900px]:!block'
          : 'vs-management vs-management-event !grid !grid-cols-[248px_minmax(0,1fr)] max-[900px]:!block'
      }
      onClickCapture={intercept}
    >
      <aside
        className={
          platform
            ? 'vs-sidebar !px-5 !py-6 max-[900px]:!hidden'
            : 'vs-sidebar !p-5 max-[900px]:!hidden'
        }
      >
        <div className="vs-sidebar-brand">
          <Brand />
          <div className="vs-sidebar-context">
            <p className="font-semibold tracking-wide text-foreground">
              {platform ? 'PLATFORM CONTROL' : title}
            </p>
            {!platform && <small className="text-muted-foreground">Event Admin · {slug}</small>}
          </div>
        </div>
        {navigation()}
      </aside>
      <header className="vs-management-mobile">
        <div className="vs-management-mobile-left">
          <Brand />
          <Badge variant="secondary" className="vs-management-mobile-pill">
            {platform ? 'Super Admin' : title}
          </Badge>
        </div>
        <IconButton label="เปิดเมนูจัดการงาน" aria-haspopup="dialog" onClick={() => setDrawer(true)}>
          <Menu size={20} aria-hidden="true" />
        </IconButton>
      </header>
      <Sheet open={drawer} onOpenChange={setDrawer}>
        <SheetContent
          onOpenAutoFocus={() => {
            drawerReturnFocus.current =
              document.activeElement instanceof HTMLElement ? document.activeElement : null;
          }}
          onCloseAutoFocus={(event) => {
            if (drawerReturnFocus.current?.isConnected) {
              event.preventDefault();
              drawerReturnFocus.current.focus();
            }
          }}
          side="left"
          closeLabel="ปิด"
          aria-describedby={undefined}
          className="p-0"
        >
          <SheetHeader>
            <div className="flex items-center gap-2">
              <Brand />
            </div>
            <SheetTitle>เมนูจัดการงาน</SheetTitle>
            <p className="text-xs text-muted-foreground">
              {platform ? 'Platform Control · Super Admin' : `Event Admin · ${title}`}
            </p>
          </SheetHeader>
          <div className="vs-management-drawer flex-1 overflow-y-auto px-4 pb-6">
            {navigation(() => setDrawer(false))}
          </div>
        </SheetContent>
      </Sheet>
      <div className="vs-management-column">
        <div className="vs-topbar" role="banner">
          <p className="vs-topbar-crumb">{platform ? title : `Event Admin / ${title}`}</p>
          <span className="vs-topbar-pill">
            {platform
              ? mode === 'real'
                ? 'สิทธิ์ระดับส่วนกลาง'
                : 'บัญชีจำลอง · สิทธิ์ระดับส่วนกลาง'
              : mode === 'real'
                ? `ขอบเขตงาน: ${slug}`
                : `ขอบเขตงาน: ${slug} · จำลอง`}
          </span>
        </div>
        <main
          id="main-content"
          className={
            platform
              ? 'vs-management-main grid w-full !max-w-[1220px] content-start gap-5 !px-[clamp(1rem,2.5vw,2.25rem)] pb-12 pt-6 max-[900px]:!px-[clamp(1rem,7vw,2rem)]'
              : 'vs-management-main vs-stack !max-w-none !px-[clamp(1rem,2.25vw,2rem)] !pt-6 gap-4 min-[901px]:!pb-12 max-[900px]:!px-[clamp(1rem,7vw,2rem)] [&>.vs-card]:max-w-[1060px] [&>.vs-card]:!p-4 min-[601px]:[&>.vs-card]:!p-6'
          }
        >
          {breadcrumbs.length > 0 && (
            <nav className="vs-breadcrumb" aria-label="เส้นทางหน้าปัจจุบัน">
              <ol>
                {breadcrumbs.map((crumb, index) => (
                  <li key={`${crumb.label}-${index}`}>
                    {index > 0 && <ChevronRight size={14} aria-hidden="true" />}
                    {crumb.href ? (
                      <Link href={crumb.href} className="min-w-[44px]">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span aria-current="page">{crumb.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <div className="vs-page-header">
            <div
              className={
                platform
                  ? 'vs-sa-heading grid gap-1 [overflow-wrap:anywhere] [&>h1]:text-[1.7rem] [&>h1]:font-semibold min-[901px]:[&>h1]:text-[2rem]'
                  : 'vs-ea-heading [overflow-wrap:anywhere] [&>h1]:text-[1.7rem] [&>h1]:font-semibold min-[601px]:[&>h1]:text-[2rem]'
              }
            >
              <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>
                {heading}
              </h1>
              {(subtitle || headingMeta) && (
                <div className="flex flex-wrap items-center gap-2">
                  {subtitle && <p className="vs-muted">{subtitle}</p>}
                  {headingMeta}
                </div>
              )}
            </div>
            {headerActions && <div className="vs-page-header-actions">{headerActions}</div>}
          </div>
          {children}
        </main>
      </div>
      {!drawer && (
        <nav className="vs-management-bottom-nav" aria-label="เมนูลัดจัดการงาน">
          {quickNavItems.map(({ key, href, label, ariaLabel, icon: Icon }) => (
            <Link
              key={key}
              href={href}
              aria-label={ariaLabel}
              aria-current={key === route.section ? 'page' : undefined}
            >
              <Icon size={19} aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
          <button type="button" aria-label="เมนูทั้งหมด" onClick={() => setDrawer(true)}>
            <Menu size={19} aria-hidden="true" />
            <span>เมนู</span>
          </button>
        </nav>
      )}
    </div>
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
  const drawerReturnFocus = useRef<HTMLElement | null>(null);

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
      <nav className="vs-management-nav" aria-label="เมนูจัดการงาน">
        <SidebarEventSwitcher
          currentSlug={isPlatformAdmin ? '' : slug}
          isSuperAdmin={Boolean(profile.isSuperAdmin)}
          onSelect={onSelect}
        />
        {groups.map((group) => (
          <div className="vs-nav-group" key={group.title}>
            <span className="vs-nav-group-label">{group.title}</span>
            {group.items.map(({ key, href, label, icon: Icon }) => (
              <Link
                key={key}
                href={href}
                onClick={onSelect}
                aria-current={key === section ? 'page' : undefined}
              >
                <Icon size={18} aria-hidden="true" className="vs-nav-icon" />
                <span>{label}</span>
              </Link>
            ))}
          </div>
        ))}
        <div className="vs-nav-footer">
          <SidebarProfileCard
            profile={profile}
            roleLabel={isPlatformAdmin ? 'Super Admin' : primaryManage ? 'Event Admin' : 'ผู้ใช้งาน'}
            onSelect={onSelect}
          />
          {navigationAction && (
            <div className="vs-nav-logout-wrap">
              <LogOut size={15} aria-hidden="true" className="text-muted-foreground" />
              {navigationAction}
            </div>
          )}
        </div>
      </nav>
    );
  }

  return (
    <ThemeScope
      theme={{ preset: 'Athletic', mode: 'light' }}
      className="vs-surface vs-sa-shell min-h-dvh bg-background text-foreground"
    >
      <div
        className={
          primaryManage
            ? 'vs-management vs-management-event !grid !grid-cols-[248px_minmax(0,1fr)] max-[900px]:!block'
            : 'vs-management vs-management-platform !grid !min-h-dvh !grid-cols-[248px_minmax(0,1fr)] max-[900px]:!block'
        }
      >
        <aside
          className={
            primaryManage
              ? 'vs-sidebar !p-5 max-[900px]:!hidden'
              : 'vs-sidebar !px-5 !py-6 max-[900px]:!hidden'
          }
        >
          <div className="vs-sidebar-brand">
            <Brand />
            <div className="vs-sidebar-context">
              {isPlatformAdmin ? (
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
              )}
            </div>
          </div>
          {navigation()}
        </aside>
        <header className="vs-management-mobile">
          <div className="vs-management-mobile-left">
            <Brand />
            <Badge variant="secondary" className="vs-management-mobile-pill">
              {isPlatformAdmin ? 'Super Admin' : primaryManage ? primaryManageTitle : 'บัญชีผู้ใช้'}
            </Badge>
          </div>
          <IconButton label="เปิดเมนูจัดการงาน" aria-haspopup="dialog" onClick={() => setDrawer(true)}>
            <Menu size={20} aria-hidden="true" />
          </IconButton>
        </header>
        <Sheet open={drawer} onOpenChange={setDrawer}>
          <SheetContent
            onOpenAutoFocus={() => {
              drawerReturnFocus.current =
                document.activeElement instanceof HTMLElement ? document.activeElement : null;
            }}
            onCloseAutoFocus={(event) => {
              if (drawerReturnFocus.current?.isConnected) {
                event.preventDefault();
                drawerReturnFocus.current.focus();
              }
            }}
            side="left"
            closeLabel="ปิด"
            aria-describedby={undefined}
            className="p-0"
          >
            <SheetHeader>
              <div className="flex items-center gap-2">
                <Brand />
              </div>
              <SheetTitle>เมนูจัดการงาน</SheetTitle>
              <p className="text-xs text-muted-foreground">
                {isPlatformAdmin
                  ? 'Platform Control · Super Admin'
                  : primaryManage
                    ? `Event Admin · ${primaryManageTitle}`
                    : profile.email}
              </p>
            </SheetHeader>
            <Separator />
            <div className="vs-management-drawer flex-1 overflow-y-auto px-4 pb-6">
              {navigation(() => setDrawer(false))}
            </div>
          </SheetContent>
        </Sheet>
        <div className="vs-management-column">
          <div className="vs-topbar" role="banner">
            <p className="vs-topbar-crumb">
              {isPlatformAdmin
                ? 'Super Admin / แพลตฟอร์ม'
                : primaryManage
                  ? `Event Admin / ${primaryManageTitle}`
                  : 'บัญชีและพื้นที่ทำงาน'}
            </p>
            <span className="vs-topbar-pill">
              {isPlatformAdmin
                ? mode === 'real'
                  ? 'สิทธิ์ระดับส่วนกลาง'
                  : 'บัญชีจำลอง · สิทธิ์ระดับส่วนกลาง'
                : primaryManage
                  ? `ขอบเขตงาน: ${slug}`
                  : profile.email}
            </span>
          </div>
          <main
            id="main-content"
            className={
              primaryManage
                ? 'vs-management-main vs-stack !max-w-none !px-[clamp(1rem,2.25vw,2rem)] !pt-6 gap-4 min-[901px]:!pb-12 max-[900px]:!px-[clamp(1rem,7vw,2rem)] [&>.vs-card]:max-w-[1060px] [&>.vs-card]:!p-4 min-[601px]:[&>.vs-card]:!p-6'
                : 'vs-management-main grid w-full !max-w-[1220px] content-start gap-5 !px-[clamp(1rem,2.5vw,2.25rem)] pb-12 pt-6 max-[900px]:!px-[clamp(1rem,7vw,2rem)]'
            }
          >
            {breadcrumbs.length > 0 && (
              <nav className="vs-breadcrumb" aria-label="เส้นทางหน้าปัจจุบัน">
                <ol>
                  {breadcrumbs.map((crumb, index) => (
                    <li key={`${crumb.label}-${index}`}>
                      {index > 0 && <ChevronRight size={14} aria-hidden="true" />}
                      {crumb.href ? (
                        <Link href={crumb.href} className="min-w-[44px]">
                          {crumb.label}
                        </Link>
                      ) : (
                        <span aria-current="page">{crumb.label}</span>
                      )}
                    </li>
                  ))}
                </ol>
              </nav>
            )}
            <div className="vs-page-header">
              <div
                className={
                  primaryManage
                    ? 'vs-ea-heading [overflow-wrap:anywhere] [&>h1]:text-[1.7rem] [&>h1]:font-semibold min-[601px]:[&>h1]:text-[2rem]'
                    : 'vs-sa-heading grid gap-1 [overflow-wrap:anywhere] [&>h1]:text-[1.7rem] [&>h1]:font-semibold min-[901px]:[&>h1]:text-[2rem]'
                }
              >
                <h1>{heading}</h1>
                {(subtitle || headingMeta) && (
                  <div className="flex flex-wrap items-center gap-2">
                    {subtitle && <p className="vs-muted">{subtitle}</p>}
                    {headingMeta}
                  </div>
                )}
              </div>
              {headerActions && <div className="vs-page-header-actions">{headerActions}</div>}
            </div>
            {children}
          </main>
        </div>
        {!drawer && (
          <nav className="vs-management-bottom-nav" aria-label="เมนูลัดจัดการงาน">
            {quickNavItems.map(({ key, href, label, ariaLabel, icon: Icon }) => (
              <Link
                key={key}
                href={href}
                aria-label={ariaLabel}
                aria-current={key === section ? 'page' : undefined}
              >
                <Icon size={19} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            ))}
            <button type="button" aria-label="เมนูทั้งหมด" onClick={() => setDrawer(true)}>
              <Menu size={19} aria-hidden="true" />
              <span>เมนู</span>
            </button>
          </nav>
        )}
      </div>
    </ThemeScope>
  );
}
