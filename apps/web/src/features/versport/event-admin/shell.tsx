'use client';

import { ShadcnButton } from '@/components/ui/button';

import { useEffect, useRef, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useAuthMode } from '../auth/provider';
import type { SportEvent } from '../contracts';
import { ManagementLayout } from '../layouts';
import type { ScreenRoute } from '../routes';
import { ThemeScope } from '../theme-scope';
import { Notice } from '../ui';

export function isReadonly(event: SportEvent) {
  return event.status === 'archived' || event.status === 'suspended';
}

export function EventAdminShell({
  route,
  event,
  heading,
  subtitle,
  headingMeta,
  headerActions,
  onNavigate,
  children,
}: {
  route: ScreenRoute;
  event: SportEvent;
  heading?: string;
  subtitle?: string;
  headingMeta?: ReactNode;
  headerActions?: ReactNode;
  onNavigate?: (href: string) => boolean;
  children: ReactNode;
}) {
  const { logout } = useAuth();
  const mode = useAuthMode();
  const router = useRouter();
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [route.section, route.resourceId, route.mode]);
  return (
    <ThemeScope
      className="vs-ea-shell min-h-dvh bg-background text-foreground [overflow-wrap:anywhere]"
      theme={{ preset: 'Athletic', mode: 'light' }}
    >
      <ManagementLayout
        route={route}
        title={event.title}
        heading={heading}
        headingRef={headingRef}
        subtitle={subtitle}
        headingMeta={headingMeta}
        headerActions={headerActions}
        onNavigate={onNavigate}
        navigationAction={
          <ShadcnButton
            variant="ghost"
            type="button"
            onClick={() => {
              void logout(false).then(
                () => router.replace('/login'),
                () => router.replace('/login?logout=unconfirmed'),
              );
            }}
          >
            {mode === 'real' ? 'ออกจากระบบ' : 'ออกจากระบบ (จำลอง)'}
          </ShadcnButton>
        }
      >
        {isReadonly(event) && <Notice kind="warning">พื้นที่นี้เปิดให้อ่านอย่างเดียว</Notice>}
        {children}
      </ManagementLayout>
    </ThemeScope>
  );
}
