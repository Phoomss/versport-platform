'use client';

import { ExternalLink, LayoutGrid, Moon, Sun, UserRound } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSyncExternalStore, type ReactNode } from 'react';
import { ShadcnButton } from '@/components/ui/button';
import { ThemeScope } from '../theme-scope';
import { Brand } from '../ui';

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
      <ShadcnButton
        type="button"
        variant={appearance === 'light' ? 'default' : 'outline'}
        aria-pressed={appearance === 'light'}
        onClick={() => setAppearance('light')}
      >
        <Sun size={17} aria-hidden="true" /> สว่าง
      </ShadcnButton>
      <ShadcnButton
        type="button"
        variant={appearance === 'dark' ? 'default' : 'outline'}
        aria-pressed={appearance === 'dark'}
        onClick={() => setAppearance('dark')}
      >
        <Moon size={17} aria-hidden="true" /> มืด
      </ShadcnButton>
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
      className="min-h-dvh bg-background text-foreground motion-reduce:[&_a]:transition-none motion-reduce:[&_button]:transition-none motion-reduce:[&_input]:transition-none motion-reduce:[&_select]:transition-none"
      data-platform-appearance={appearance}
    >
      <header className="border-b border-[#38383e] bg-[#111113] text-white">
        <div className="mx-auto flex w-full max-w-7xl items-center gap-x-6 gap-y-2 px-[clamp(1rem,4vw,3rem)] py-3">
          <Brand logoAppearance="dark" />
          <nav
            aria-label="เมนูแพลตฟอร์ม"
            className="fixed inset-x-[max(1rem,env(safe-area-inset-left))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-30 mx-auto grid max-w-[35rem] grid-cols-2 gap-1 rounded-[2.5rem] border border-border bg-popover/90 p-1.5 shadow-[0_2px_8px_rgb(0_0_0/0.12),0_12px_32px_rgb(0_0_0/0.18)] supports-[backdrop-filter]:bg-popover/85 supports-[backdrop-filter]:backdrop-blur-md [@media(forced-colors:active)]:border-[CanvasText] [@media(forced-colors:active)]:bg-[Canvas] [@media(forced-colors:active)]:shadow-none [@media(forced-colors:active)]:backdrop-blur-none [@media(prefers-reduced-transparency:reduce)]:bg-popover [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none xl:static xl:inset-auto xl:z-auto xl:me-0 xl:ms-auto xl:flex xl:max-w-none xl:grid-cols-none xl:rounded-none xl:border-0 xl:bg-transparent xl:p-0 xl:shadow-none xl:backdrop-blur-none"
            data-active-path={pathname}
          >
            {navigation.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={pathname === href ? 'page' : undefined}
                className="relative grid min-h-[59px] content-center justify-items-center gap-[3px] rounded-[2.5rem] border border-transparent p-1 text-center text-xs font-bold leading-[1.4] text-muted-foreground transition-[background-color,color,transform] duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent-foreground aria-[current=page]:border-border aria-[current=page]:bg-accent aria-[current=page]:text-accent-foreground aria-[current=page]:shadow-xs motion-safe:active:scale-[0.985] [@media(forced-colors:active)]:aria-[current=page]:border-[Highlight] [@media(forced-colors:active)]:aria-[current=page]:text-[LinkText] xl:flex xl:min-h-[44px] xl:items-center xl:justify-center xl:gap-2 xl:rounded-xl xl:px-3 xl:py-2 xl:text-sm xl:text-white xl:hover:bg-[#38383e] xl:hover:text-white xl:aria-[current=page]:border-[#38383e] xl:aria-[current=page]:bg-popover xl:aria-[current=page]:text-foreground xl:aria-[current=page]:[&_svg]:text-accent-foreground [&_svg]:shrink-0"
              >
                <Icon size={17} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            ))}
          </nav>
          <Link
            href="/"
            className="ms-auto flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-transparent px-2 py-2 text-center text-xs font-bold leading-[1.4] text-white transition-[background-color,color,transform] duration-150 hover:bg-[#38383e] motion-safe:active:scale-[0.985] xl:ms-0 xl:px-3 xl:text-sm [&_svg]:shrink-0"
          >
            <ExternalLink size={17} aria-hidden="true" />
            เว็บไซต์สาธารณะ
          </Link>
        </div>
      </header>
      <main
        id="main-content"
        className="mx-auto grid w-full max-w-7xl gap-[clamp(1rem,3vw,2rem)] px-[clamp(1rem,4vw,3rem)] pb-[calc(6.25rem+env(safe-area-inset-bottom))] pt-[clamp(1.25rem,4vw,3rem)] xl:pb-[calc(3rem+env(safe-area-inset-bottom))]"
      >
        <div className="flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-border bg-card bg-[radial-gradient(ellipse_at_95%_0%,color-mix(in_srgb,var(--primary)_14%,transparent),transparent_60%)] p-[clamp(1.25rem,4vw,2.5rem)] shadow-sm [overflow-wrap:anywhere]">
          <div className="min-w-0">
            <h1 className="text-[clamp(1.65rem,4vw,2.375rem)] font-bold leading-tight tracking-tight text-foreground">
              {heading}
            </h1>
            {greeting && (
              <p className="mt-2 text-[clamp(1.125rem,2vw,1.375rem)] font-bold text-accent-foreground">
                {greeting}
              </p>
            )}
            {subtitle && <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        {children}
      </main>
    </ThemeScope>
  );
}
