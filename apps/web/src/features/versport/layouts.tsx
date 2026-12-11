import Link from 'next/link';
import type { ReactNode, Ref } from 'react';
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
  children,
}: {
  route: ScreenRoute;
  title: string;
  children: ReactNode;
}) {
  const slug = route.slug ?? '';
  const manage = eventPath(slug, '/manage');
  const links: [string, string, string][] =
    route.audience === 'super-admin'
      ? [
          ['events', '/super-admin/events', 'งานกีฬา'],
          ['accounts', '/super-admin/accounts', 'บัญชีกลาง'],
        ]
      : [
          ['overview', manage, 'ภาพรวม'],
          ...Object.entries(adminSections).map(([key, [, label]]): [string, string, string] => [
            key,
            `${manage}/${key}`,
            label,
          ]),
        ];
  return (
    <div className="vs-management">
      <aside className="vs-sidebar">
        <Brand />
        <p>{title}</p>
        <nav className="vs-management-nav" aria-label="เมนูจัดการงาน">
          {links.map(([key, href, text]) => (
            <Link key={key} href={href} aria-current={key === route.section ? 'page' : undefined}>
              {text}
            </Link>
          ))}
          {slug && <Link href={eventPath(slug)}>หน้าสาธารณะ</Link>}
          <Link href="/workspace">เลือกพื้นที่ทำงาน</Link>
          <Link href="/account">บัญชีของฉัน</Link>
        </nav>
      </aside>
      <main id="main-content" className="vs-management-main vs-stack">
        <p className="vs-muted">{title}</p>
        <h1>{route.title}</h1>
        {children}
      </main>
    </div>
  );
}
