'use client';

import { ExternalLink, LayoutGrid, Moon, Sun, UserRound } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSyncExternalStore, type ReactNode } from 'react';
import { Button } from '../primitives';
import { ThemeScope } from '../theme-scope';
import { Brand } from '../ui';
import styles from './platform-layout.module.css';

const appearanceKey = 'versport:platform-appearance';
const listeners = new Set<() => void>();
type Appearance = 'light' | 'dark';
let currentAppearance: Appearance | undefined;

function readAppearance(): Appearance {
  if (currentAppearance) return currentAppearance;
  try {
    return window.localStorage.getItem(appearanceKey) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function subscribeAppearance(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function setAppearance(mode: Appearance) {
  currentAppearance = mode;
  try {
    window.localStorage.setItem(appearanceKey, mode);
  } catch {
    // Keep the preference for client-side navigation when storage is unavailable.
  }
  listeners.forEach((listener) => listener());
}

export function usePlatformAppearance(): Appearance {
  return useSyncExternalStore(subscribeAppearance, readAppearance, () => 'light');
}

export function AppearanceOptions() {
  const appearance = usePlatformAppearance();
  return (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="ธีมแพลตฟอร์ม">
      <Button
        primary={appearance === 'light'}
        aria-pressed={appearance === 'light'}
        onClick={() => setAppearance('light')}
      >
        <Sun size={17} aria-hidden="true" /> สว่าง
      </Button>
      <Button
        primary={appearance === 'dark'}
        aria-pressed={appearance === 'dark'}
        onClick={() => setAppearance('dark')}
      >
        <Moon size={17} aria-hidden="true" /> มืด
      </Button>
    </div>
  );
}

const navigation = [
  { href: '/me/workspaces', label: 'พื้นที่ทำงานของฉัน', Icon: LayoutGrid },
  { href: '/me/account', label: 'บัญชีของฉัน', Icon: UserRound },
] as const;

export function PlatformLayout({
  heading,
  subtitle,
  greeting,
  actions,
  children,
}: {
  heading: string;
  subtitle?: string;
  greeting?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const appearance = usePlatformAppearance();
  const pathname = usePathname();
  return (
    <ThemeScope
      theme={{ preset: 'Athletic', mode: appearance }}
      className={`${styles.palette} ${styles.shell}`}
      data-platform-appearance={appearance}
    >
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Brand logoAppearance="dark" />
          <nav
            aria-label="เมนูแพลตฟอร์ม"
            className={styles.nav}
            data-active-path={pathname}
          >
            {navigation.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? 'page' : undefined}
                className={styles.navLink}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
          <Link href="/" className={styles.publicLink}>
            <ExternalLink size={17} aria-hidden="true" />
            เว็บไซต์สาธารณะ
          </Link>
        </div>
      </header>
      <main id="main-content" className={styles.main}>
        <div className={greeting ? styles.hero : styles.titleBlock}>
          <div className="min-w-0">
            <h1>{heading}</h1>
            {greeting && <p className={styles.greeting}>{greeting}</p>}
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          {actions && <div className={styles.actions}>{actions}</div>}
        </div>
        {children}
      </main>
    </ThemeScope>
  );
}
