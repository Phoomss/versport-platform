'use client';

import { Card } from '@/components/ui/card';
import { ShadcnSkeleton } from '@/components/ui/skeleton';
import { useSearchParams } from 'next/navigation';
import type { ScreenRoute } from '../routes';
import { personalPaths } from '../routes';
import { AuthLayout } from '../layouts';
import { Account, SessionGate } from './account';
import { AuthSpinner } from './forms';
import { Login } from './login';
import { useAuth } from './provider';
import { Recovery } from './recovery';
import { PlatformLayout } from './platform-layout';
import { WorkspaceScreen } from './workspace';

export function AuthLoading() {
  return (
    <AuthLayout title="กำลังตรวจสอบเซสชัน" subtitle="กรุณารอสักครู่ ระบบกำลังเตรียมพื้นที่ทำงานของคุณ">
      <Card
        className="grid content-start gap-3 rounded-2xl p-[clamp(20px,4vw,28px)]"
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <div className="flex items-center font-medium text-foreground">
          <AuthSpinner label="กำลังยืนยันสิทธิ์การเข้าใช้งาน…" />
        </div>
        <div className="grid gap-3">
          <ShadcnSkeleton className="h-36 w-full rounded-2xl" aria-hidden="true" />
          <ShadcnSkeleton className="h-24 w-full rounded-2xl" aria-hidden="true" />
        </div>
        <div className="grid gap-3">
          <ShadcnSkeleton className="h-36 w-full rounded-2xl" aria-hidden="true" />
          <ShadcnSkeleton className="h-24 w-full rounded-2xl" aria-hidden="true" />
        </div>
      </Card>
    </AuthLayout>
  );
}

export function AuthScreen({ route }: { route: ScreenRoute }) {
  const { profile, state } = useAuth();
  const params = useSearchParams();
  if (route.section === 'login') return <Login />;
  if (route.section === 'workspace' || route.section === 'account') {
    if (state.status === 'recovering') {
      return (
        <PlatformLayout heading="กำลังตรวจสอบเซสชัน">
          <Card role="status" className="grid gap-4 rounded-2xl p-5">
            <AuthSpinner label="กำลังยืนยันสิทธิ์การเข้าใช้งาน…" />
            <div className="grid gap-3">
              <ShadcnSkeleton className="h-36 w-full rounded-2xl" aria-hidden="true" />
              <ShadcnSkeleton className="h-24 w-full rounded-2xl" aria-hidden="true" />
            </div>
          </Card>
        </PlatformLayout>
      );
    }
    if (!profile) {
      const pathname = personalPaths[route.section];
      return (
        <SessionGate
          pathname={
            route.section === 'account' && params.get('change') === '1'
              ? `${pathname}?change=1`
              : pathname
          }
        />
      );
    }
    return route.section === 'account' || profile.mustChangePassword ? (
      <Account profile={profile} />
    ) : (
      <WorkspaceScreen profile={profile} />
    );
  }
  return <Recovery section={route.section} title={route.title} />;
}
