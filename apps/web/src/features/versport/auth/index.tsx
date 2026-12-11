'use client';

import type { ScreenRoute } from '../routes';
import { AuthLayout } from '../layouts';
import { Skeleton } from '../primitives';
import { Account, SessionGate, WorkspaceScreen } from './account';
import { Login } from './login';
import { useAuth } from './provider';
import { Recovery } from './recovery';
import './screens.css';

export function AuthLoading() {
  return (
    <AuthLayout title="กำลังตรวจสอบเซสชัน">
      <Skeleton />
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
