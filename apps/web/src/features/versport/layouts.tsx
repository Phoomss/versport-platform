import Link from 'next/link';
import { Menu, ShieldCheck, Smartphone, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { MouseEvent, ReactNode, Ref } from 'react';
import { Dialog, IconButton } from './primitives';
import type { EventTheme, SportEvent } from './contracts';
import { adminSections, eventPath, type ScreenRoute } from './routes';
import { ThemeScope } from './theme-scope';
import { Action, Brand, PublicNav } from './ui';
import { useAuthMode } from './auth/provider';

export function PublicLayout({
  event,
  theme = event.theme,
  selected,
  children,
}: {
  event: SportEvent;
  theme?: EventTheme;
  selected: string;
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
          <Link className="vs-menu-link" href={eventPath(slug, '/more')}>
            เมนู
          </Link>
        </header>
        {children}
        <PublicNav slug={slug} selected={selected} />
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
    <ThemeScope theme={{ preset: 'Athletic', mode: 'light' }} className="vs-auth-shell">
      <div className="vs-auth-stage">
        <aside className="vs-auth-showcase" aria-hidden="true">
          <div className="vs-auth-showcase-inner">
            <span className="vs-auth-showcase-badge">VERSPORT PLATFORM</span>
            <p className="vs-auth-showcase-title">ระบบบริหารจัดการการแข่งขันกีฬาส่วนกลาง</p>
            <p className="vs-auth-showcase-desc">
              เข้าถึงตารางแข่ง บันทึกผลคะแนน และจัดการสิทธิ์ทุกบทบาทได้อย่างปลอดภัยในที่เดียว
            </p>
            <ul className="vs-auth-showcase-list">
              <li>
                <span className="vs-auth-showcase-icon">
                  <ShieldCheck size={20} />
                </span>
                <div>
                  <strong>ปลอดภัยมาตรฐานองค์กร</strong>
                  <span>แยกสิทธิ์ตามงานกีฬา รองรับการยืนยันตัวตนสองชั้น (MFA)</span>
                </div>
              </li>
              <li>
                <span className="vs-auth-showcase-icon">
                  <Trophy size={20} />
                </span>
                <div>
                  <strong>ครบทุกบทบาทในที่เดียว</strong>
                  <span>Super Admin, Event Admin, ผู้บันทึกคะแนน และผู้จัดการทีม</span>
                </div>
              </li>
              <li>
                <span className="vs-auth-showcase-icon">
                  <Smartphone size={20} />
                </span>
                <div>
                  <strong>ใช้งานลื่นไหลทุกหน้าจอ</strong>
                  <span>ออกแบบมาเพื่อทั้งมือถือข้างสนาม แท็บเล็ต และคอมพิวเตอร์</span>
                </div>
              </li>
            </ul>
          </div>
        </aside>
        <main className="vs-public vs-auth" id="main-content">
          <div className="vs-auth-inner">
            <header className="vs-public-header">
              <Brand />
            </header>
            <div className="vs-auth-heading">
              <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>
                {title}
              </h1>
              {subtitle && <p>{subtitle}</p>}
            </div>
            <div className="vs-stack vs-auth-body">{children}</div>
            <footer className="vs-auth-footer">
              {mode === 'real' ? 'VERSPORT' : 'VERSPORT · โหมดตัวอย่าง'}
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
        <p className="vs-muted">{event.title}{scorekeeperActions && ' · ผู้บันทึกคะแนน'}</p>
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

export function ManagementLayout({
  route,
  title,
  heading = route.title,
  headingRef,
  subtitle,
  navigationAction,
  onNavigate,
  children,
}: {
  route: ScreenRoute;
  title: string;
  heading?: string;
  headingRef?: Ref<HTMLHeadingElement>;
  subtitle?: string;
  navigationAction?: ReactNode;
  onNavigate?: (href: string) => boolean;
  children: ReactNode;
}) {
  const mode = useAuthMode();
  const [drawer, setDrawer] = useState(false);
  const platform = route.audience === 'super-admin';
  const slug = route.slug ?? '';
  const manage = eventPath(slug, '/manage');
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
  const links: [string, string, string][] = platform
    ? [
        ['events', '/super-admin/events', 'งานกีฬา'],
        ['accounts', '/super-admin/accounts', 'บัญชีผู้ใช้'],
      ]
    : [
        ['overview', manage, 'ภาพรวม'],
        ...Object.entries(adminSections).map(([key, [, label]]): [string, string, string] => [
          key,
          `${manage}/${key}`,
          label,
        ]),
      ];
  function navigation(onNavigate?: () => void) {
    return (
      <nav className="vs-management-nav" aria-label="เมนูจัดการงาน">
        {links.map(([key, href, text]) => (
          <Link
            key={key}
            href={href}
            onClick={onNavigate}
            aria-current={key === route.section ? 'page' : undefined}
          >
            {text}
          </Link>
        ))}
        {slug && <Link href={eventPath(slug)}>หน้าสาธารณะ</Link>}
        <Link href="/account" onClick={onNavigate}>
          บัญชีของฉัน
        </Link>
        <Link href="/workspace" onClick={onNavigate}>
          เลือกพื้นที่ทำงาน
        </Link>
        {navigationAction}
      </nav>
    );
  }
  return (
    <div
      className={
        platform ? 'vs-management vs-management-platform' : 'vs-management vs-management-event'
      }
      onClickCapture={intercept}
    >
      <aside className="vs-sidebar">
        <Brand />
        <p>{platform ? 'PLATFORM CONTROL' : title}</p>
        {!platform && <small>Event Admin · งานปัจจุบัน</small>}
        {navigation()}
      </aside>
      {
        <header className="vs-management-mobile">
          <Brand />
          <IconButton label="เปิดเมนูจัดการงาน" aria-haspopup="dialog" onClick={() => setDrawer(true)}>
            <Menu size={20} aria-hidden="true" />
          </IconButton>
        </header>
      }
      {drawer && (
        <Dialog title="เมนูจัดการงาน" onClose={() => setDrawer(false)}>
          <div className="vs-management-drawer">{navigation(() => setDrawer(false))}</div>
        </Dialog>
      )}
      <main id="main-content" className="vs-management-main vs-stack">
        {platform ? (
          <div className="vs-management-context">
            <p>{title}</p>
            <p className="vs-muted">
              {mode === 'real' ? 'สิทธิ์ระดับส่วนกลาง' : 'บัญชีจำลอง · สิทธิ์ระดับส่วนกลาง'}
            </p>
          </div>
        ) : (
          <div className="vs-management-context">
            <p>Event Admin / {title}</p>
            <p className="vs-muted">
              {mode === 'real' ? `ขอบเขตงาน ${slug}` : `ขอบเขตงาน ${slug} · ข้อมูลจำลอง`}
            </p>
          </div>
        )}
        <div className={platform ? 'vs-sa-heading' : 'vs-ea-heading'}>
          <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>
            {heading}
          </h1>
          {subtitle && <p className="vs-muted">{subtitle}</p>}
        </div>
        {children}
      </main>
    </div>
  );
}
