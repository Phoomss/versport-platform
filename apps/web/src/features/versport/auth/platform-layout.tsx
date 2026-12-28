'use client';

import {
  ExternalLink,
  LayoutGrid,
  LogOut,
  Moon,
  ShieldCheck,
  Sun,
  UserRound,
  Users,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { ShadcnButton } from '@/components/ui/button';
import {
  ControlPanelFrame,
  ControlPanelNavigation,
  SidebarLogout,
  type BreadcrumbItem,
  type NavGroup,
  type QuickNavItem,
} from '../control-layout';
import { ThemeScope } from '../theme-scope';
import { ConfirmedLogoutActions } from './logout-actions';
import { useAuth } from './provider';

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
  return () => {
    listeners.delete(listener);
  };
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

export function PlatformLayout({
  heading,
  subtitle,
  greeting,
  headingMeta,
  actions,
  breadcrumbs,
  sectionLabel,
  children,
}: {
  heading: string;
  subtitle?: string;
  greeting?: string;
  headingMeta?: ReactNode;
  actions?: ReactNode;
  breadcrumbs?: BreadcrumbItem[];
  sectionLabel?: string;
  children: ReactNode;
}) {
  const appearance = usePlatformAppearance();
  const pathname = usePathname();
  const { profile } = useAuth();
  const [drawer, setDrawer] = useState(false);

  const isAccount = pathname.startsWith('/me/account');
  const selected = isAccount ? 'account' : 'workspaces';
  const hasSuperAdmin = Boolean(
    profile?.isSuperAdmin ||
      profile?.workspaces.some((item) => item.audience === 'super-admin'),
  );

  const currentRootName = 'ศูนย์รวมพื้นที่ทำงาน';
  const currentSection = sectionLabel ?? heading;
  const resolvedBreadcrumbs: BreadcrumbItem[] =
    breadcrumbs ??
    (isAccount
      ? [
          { label: currentRootName, href: '/me/workspaces' },
          { label: currentSection },
        ]
      : [
          { label: 'หน้าหลักผู้ใช้งาน' },
          { label: currentRootName },
        ]);

  const navGroups: NavGroup[] = [
    {
      title: 'หน้าหลักผู้ใช้งาน',
      items: [
        {
          key: 'workspaces',
          href: '/me/workspaces',
          label: 'ศูนย์รวมพื้นที่ทำงาน',
          icon: LayoutGrid,
        },
        {
          key: 'account',
          href: '/me/account',
          label: 'บัญชีและความปลอดภัย',
          icon: UserRound,
        },
      ],
    },
    ...(hasSuperAdmin
      ? [
          {
            title: 'ศูนย์ควบคุมแพลตฟอร์ม',
            items: [
              {
                key: 'super-admin-events',
                href: '/super-admin/events',
                label: 'จัดการงานกีฬาส่วนกลาง',
                icon: ShieldCheck,
              },
              {
                key: 'super-admin-accounts',
                href: '/super-admin/accounts',
                label: 'บัญชีผู้ใช้และสิทธิ์',
                icon: Users,
              },
            ],
          } satisfies NavGroup,
        ]
      : []),
    {
      title: 'หน้าสาธารณะ',
      items: [
        {
          key: 'public-home',
          href: '/',
          label: 'เว็บไซต์สาธารณะ',
          icon: ExternalLink,
        },
      ],
    },
  ];

  const quickNavItems: QuickNavItem[] = [
    {
      key: 'workspaces',
      href: '/me/workspaces',
      label: 'พื้นที่ทำงาน',
      ariaLabel: 'ศูนย์รวมพื้นที่ทำงาน',
      icon: LayoutGrid,
    },
    {
      key: 'account',
      href: '/me/account',
      label: 'บัญชีของฉัน',
      ariaLabel: 'บัญชีและความปลอดภัย',
      icon: UserRound,
    },
    ...(hasSuperAdmin
      ? [
          {
            key: 'super-admin-events',
            href: '/super-admin/events',
            label: 'แพลตฟอร์ม',
            ariaLabel: 'ศูนย์ควบคุมแพลตฟอร์ม',
            icon: ShieldCheck,
          },
        ]
      : [
          {
            key: 'public-home',
            href: '/',
            label: 'สาธารณะ',
            ariaLabel: 'เว็บไซต์สาธารณะ',
            icon: ExternalLink,
          },
        ]),
  ];

  const resolvedSubtitle =
    greeting && subtitle ? `${greeting} · ${subtitle}` : (greeting ?? subtitle);

  return (
    <ThemeScope
      theme={{ preset: 'Athletic', mode: appearance }}
      className="min-h-dvh bg-background font-sans text-foreground [overflow-wrap:anywhere]"
      data-platform-appearance={appearance}
    >
      <ControlPanelFrame
        platform
        drawer={drawer}
        onDrawerChange={setDrawer}
        drawerTitle={currentRootName}
        menuButtonLabel="เปิดเมนูศูนย์รวมพื้นที่ทำงาน"
        quickNavLabel="เมนูลัดหน้าหลักผู้ใช้งาน"
        context={
          <>
            <p>{currentRootName}</p>
            <small>{profile?.name?.trim() || profile?.email || 'หน้าหลักผู้ใช้งาน'}</small>
          </>
        }
        mobileLabel={currentRootName}
        drawerDescription={`${currentRootName} · ${pathname}`}
        topbarTitle={`${currentRootName} / ${currentSection}`}
        scopeLabel={`ตำแหน่งปัจจุบัน: ${pathname}`}
        selected={selected}
        quickNavItems={quickNavItems}
        heading={heading}
        subtitle={resolvedSubtitle}
        headingMeta={headingMeta}
        headerActions={actions}
        breadcrumbs={resolvedBreadcrumbs}
        navigation={(onSelect) => (
          <ControlPanelNavigation
            ariaLabel="เมนูแพลตฟอร์ม"
            groups={navGroups}
            selected={selected}
            onSelect={onSelect}
            switcher={null}
            footer={
              profile ? (
                <SidebarLogout>
                  <LogOut size={15} aria-hidden="true" className="shrink-0 text-muted-foreground" />
                  <ConfirmedLogoutActions />
                </SidebarLogout>
              ) : null
            }
          />
        )}
      >
        {children}
      </ControlPanelFrame>
    </ThemeScope>
  );
}
