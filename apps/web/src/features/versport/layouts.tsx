import Link from 'next/link';
import { Menu } from 'lucide-react';
import { useState } from 'react';
import type { ReactNode, Ref } from 'react';
import { Dialog, IconButton } from './primitives';
import type { EventTheme, SportEvent } from './contracts';
import { adminSections, eventPath, type ScreenRoute } from './routes';
import { ThemeScope } from './theme-scope';
import { Action, Brand, PublicNav } from './ui';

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
  return (
    <ThemeScope theme={{ preset: 'Athletic', mode: 'light' }} className="vs-auth-shell">
      <main className="vs-public vs-auth" id="main-content">
        <header className="vs-public-header">
          <Brand />
        </header>
        <div className="vs-auth-heading">
          <h1 ref={headingRef} tabIndex={headingRef ? -1 : undefined}>
            {title}
          </h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {children}
        <footer className="vs-auth-footer">VERSPORT · โหมดตัวอย่าง</footer>
      </main>
    </ThemeScope>
  );
}

export function ScorekeeperLayout({
  event,
  title,
  children,
}: {
  event: SportEvent;
  title: string;
  children: ReactNode;
}) {
  return (
    <ThemeScope className="vs-surface" theme={{ ...event.theme, mode: 'light' }}>
      <main id="main-content" className="vs-public vs-role vs-stack">
        <header className="vs-public-header">
          <Brand />
          <Action href="/workspace">เลือกพื้นที่ทำงาน</Action>
        </header>
        <p className="vs-muted">{event.title}</p>
        <h1>{title}</h1>
        {children}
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
  children,
}: {
  route: ScreenRoute;
  title: string;
  heading?: string;
  headingRef?: Ref<HTMLHeadingElement>;
  subtitle?: string;
  navigationAction?: ReactNode;
  children: ReactNode;
}) {
  const [drawer, setDrawer] = useState(false);
  const platform = route.audience === 'super-admin';
  const slug = route.slug ?? '';
  const manage = eventPath(slug, '/manage');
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
    <div className={platform ? 'vs-management vs-management-platform' : 'vs-management'}>
      <aside className="vs-sidebar">
        <Brand />
        <p>{platform ? 'PLATFORM CONTROL' : title}</p>
        {navigation()}
      </aside>
      {platform && (
        <header className="vs-management-mobile">
          <Brand />
          <IconButton label="เปิดเมนูจัดการงาน" aria-haspopup="dialog" onClick={() => setDrawer(true)}>
            <Menu size={20} aria-hidden="true" />
          </IconButton>
        </header>
      )}
      {drawer && (
        <Dialog title="เมนูจัดการงาน" onClose={() => setDrawer(false)}>
          <div className="vs-management-drawer">{navigation(() => setDrawer(false))}</div>
        </Dialog>
      )}
      <main id="main-content" className="vs-management-main vs-stack">
        {platform ? (
          <div className="vs-management-context">
            <p>{title}</p>
            <p className="vs-muted">บัญชีจำลอง · สิทธิ์ระดับส่วนกลาง</p>
          </div>
        ) : (
          <p className="vs-muted">{title}</p>
        )}
        <div className={platform ? 'vs-sa-heading' : undefined}>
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
