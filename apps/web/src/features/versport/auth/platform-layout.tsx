'use client';

import { ExternalLink, LayoutGrid, Moon, Sun, UserRound } from 'lucide-react';
import Link from 'next/link';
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
  { section: 'workspace', href: '/workspace', label: 'เลือกพื้นที่ทำงาน', Icon: LayoutGrid },
  { section: 'account', href: '/account', label: 'บัญชีของฉัน', Icon: UserRound },
  { section: 'public', href: '/', label: 'เว็บไซต์สาธารณะ', Icon: ExternalLink },
] as const;

export function PlatformLayout({
  section,
  heading,
  subtitle,
  greeting,
  actions,
  children,
}: {
  section: 'workspace' | 'account';
  heading: string;
  subtitle?: string;
  greeting?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const appearance = usePlatformAppearance();
  return (
    <ThemeScope theme={{ preset: 'Athletic', mode: appearance }} className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Brand />
          <nav aria-label="เมนูแพลตฟอร์ม" className={styles.nav}>
            {navigation.map(({ section: key, href, label, Icon }) => (
              <Link
                key={key}
                href={href}
                aria-current={section === key ? 'page' : undefined}
                className={styles.navLink}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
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
