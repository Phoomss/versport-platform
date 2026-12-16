'use client';

import { ShadcnButton } from '@/components/ui/button';

import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useAuth, useAuthMode } from '../auth/provider';
import { ManagementLayout } from '../layouts';
import type { ScreenRoute } from '../routes';
import { ThemeScope } from '../theme-scope';
import { usePageHeading } from './controls';

export function PlatformLayout({
  route,
  heading,
  subtitle,
  headingMeta,
  headerActions,
  children,
}: {
  route: ScreenRoute;
  heading?: string;
  subtitle?: string;
  headingMeta?: ReactNode;
  headerActions?: ReactNode;
  children: ReactNode;
}) {
  const { logout } = useAuth();
  const mode = useAuthMode();
  const router = useRouter();
  const headingRef = usePageHeading(heading ?? route.title);
  return (
    <ThemeScope
      theme={{ preset: 'Athletic', mode: 'light' }}
      className="vs-surface vs-sa-shell min-h-dvh bg-background text-foreground"
    >
      <ManagementLayout
        route={route}
        title="Super Admin / แพลตฟอร์ม"
        heading={heading}
        headingRef={headingRef}
        subtitle={subtitle}
        headingMeta={headingMeta}
        headerActions={headerActions}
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
        {children}
      </ManagementLayout>
    </ThemeScope>
  );
}
