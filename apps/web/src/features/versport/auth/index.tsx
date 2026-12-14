'use client';

import type { ScreenRoute } from '../routes';
import { AuthLayout } from '../layouts';
import { Skeleton } from '../primitives';
import { Account, SessionGate, WorkspaceScreen } from './account';
import { AuthSpinner } from './forms';
import { Login } from './login';
import { useAuth } from './provider';
import { Recovery } from './recovery';
import './screens.css';

export function AuthLoading() {
  return (
    <AuthLayout title="กำลังตรวจสอบเซสชัน" subtitle="กรุณารอสักครู่ ระบบกำลังเตรียมพื้นที่ทำงานของคุณ">
      <div className="vs-card vs-stack vs-auth-loading" role="status" aria-live="polite" aria-busy="true">
        <div className="vs-auth-loading-row">
          <AuthSpinner label="กำลังยืนยันสิทธิ์การเข้าใช้งาน…" />
        </div>
        <Skeleton />
        <Skeleton />
      </div>
    </AuthLayout>
  );
}

export function AuthScreen({ route }: { route: ScreenRoute }) {
  const { profile, state } = useAuth();
  if (route.section === 'login') return <Login />;
  if (route.section === 'workspace' || route.section === 'account') {
    if (state.status === 'recovering') return <AuthLoading />;
    if (!profile) return <SessionGate pathname={`/${route.section}`} />;
    return route.section === 'account' || profile.mustChangePassword ? (
      <Account profile={profile} />
    ) : (
      <WorkspaceScreen profile={profile} />
    );
  }
  return <Recovery section={route.section} title={route.title} />;
}
