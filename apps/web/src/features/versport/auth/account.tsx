'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { Session } from '../contracts';
import { AuthLayout } from '../layouts';
import { Button } from '../primitives';
import { Action, Empty, Notice, RecordLink } from '../ui';
import { AuthError, validPassword } from './contracts';
import { MfaManagementSection, ProfileNameEditor } from './account-security';
import {
  AuthFeedback,
  AuthSpinner,
  NewPasswords,
  PasswordField,
  readPassword,
  useSubmission,
} from './forms';
import { workspacePath } from './membership';
import { useAuth } from './provider';

function initials(name: string, email: string) {
  const source = (name || email).trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0]![0] ?? ''}${parts[1]![0] ?? ''}`.toUpperCase();
  return source.slice(0, 2).toUpperCase() || 'U';
}

export function SessionGate({ pathname, forbidden }: { pathname: string; forbidden?: boolean }) {
  const { state } = useAuth();
  const expired = state.status === 'expired';
  return (
    <AuthLayout title={forbidden ? 'ไม่สามารถเปิดพื้นที่นี้' : expired ? 'เซสชันหมดอายุ' : 'กรุณาเข้าสู่ระบบ'}>
      <section className="vs-card vs-stack vs-auth-card">
        <Notice kind="error">
          {forbidden
            ? 'คุณไม่มีสิทธิ์เปิดพื้นที่นี้'
            : expired
              ? 'กรุณาเข้าสู่ระบบใหม่เพื่อดำเนินการต่อ'
              : 'กรุณาเข้าสู่ระบบก่อนเปิดพื้นที่นี้'}
        </Notice>
        {forbidden ? (
          <Action href="/workspace" primary>
            เลือกพื้นที่ทำงาน
          </Action>
        ) : (
          <Action href={`/login?${new URLSearchParams({ returnTo: pathname })}`} primary>
            เข้าสู่ระบบ
          </Action>
        )}
        <Action href="/">กลับหน้าสาธารณะ</Action>
      </section>
    </AuthLayout>
  );
}

export function LogoutActions({ allDevices }: { allDevices?: boolean }) {
  const { logout } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState<'current' | 'all' | null>(null);

  function end(all: boolean) {
    if (pending) return;
    setPending(all ? 'all' : 'current');
    void logout(all).then(
      () => router.replace('/login'),
      () => router.replace('/login?logout=unconfirmed'),
    );
  }

  return (
    <>
      <Button disabled={pending !== null} onClick={() => end(false)}>
        {pending === 'current' ? <AuthSpinner label="กำลังออกจากระบบ…" /> : 'ออกจากระบบ'}
      </Button>
      {allDevices && (
        <Button disabled={pending !== null} onClick={() => end(true)}>
          {pending === 'all' ? (
            <AuthSpinner label="กำลังออกจากระบบทุกอุปกรณ์…" />
          ) : (
            'ออกจากระบบทุกอุปกรณ์'
          )}
        </Button>
      )}
    </>
  );
}

export function WorkspaceScreen({ profile }: { profile: Session }) {
  const roleTag = (audience: Session['workspaces'][number]['audience']) => {
    switch (audience) {
      case 'super-admin':
        return 'แพลตฟอร์มกลาง · Super Admin';
      case 'manage':
        return 'จัดการงานกีฬา · Event Admin';
      case 'scorekeeper':
        return 'บันทึกคะแนน · Scorekeeper';
      case 'team-manager':
        return 'พื้นที่ทีม · Team Manager';
    }
  };
  return (
    <AuthLayout title="เลือกพื้นที่ทำงาน" subtitle="เลือกพื้นที่ที่คุณต้องการเข้าใช้งาน">
      <section className="vs-card vs-auth-identity" aria-label="ผู้ใช้งานปัจจุบัน">
        <span className="vs-auth-avatar" aria-hidden="true">
          {initials(profile.name, profile.email)}
        </span>
        <div className="vs-auth-identity-meta">
          <strong>{profile.name}</strong>
          <span className="vs-auth-help">{profile.email}</span>
        </div>
      </section>
      <div className="vs-stack">
        {profile.workspaces.length ? (
          profile.workspaces.map((item) => (
            <RecordLink
              key={workspacePath(item)}
              href={workspacePath(item)}
              title={item.label}
              description={item.slug ? `${roleTag(item.audience)} · /e/${item.slug}` : roleTag(item.audience)}
            />
          ))
        ) : (
          <Empty>ยังไม่มีพื้นที่ทำงานที่ได้รับมอบหมาย</Empty>
        )}
      </div>
      <div className="vs-auth-actions">
        <Action href="/account">บัญชีของฉัน</Action>
        <LogoutActions />
      </div>
    </AuthLayout>
  );
}

export function Account({ profile }: { profile: Session }) {
  const params = useSearchParams();
  const change = profile.mustChangePassword || params.get('change') === '1';
  const submission = useSubmission();
  const router = useRouter();
  const auth = useAuth();
  if (!change) {
    return (
      <AuthLayout title="บัญชีของฉัน" subtitle="จัดการบัญชีตนเอง">
        <section className="vs-card vs-stack vs-auth-profile">
          <div className="vs-auth-identity">
            <span className="vs-auth-avatar" aria-hidden="true">
              {initials(profile.name, profile.email)}
            </span>
            <div className="vs-auth-identity-meta">
              <h2>{profile.email}</h2>
              <p>{profile.name}</p>
              {profile.username && <p className="vs-auth-help">ชื่อผู้ใช้ {profile.username}</p>}
            </div>
          </div>
          {(profile.isSuperAdmin || auth.adapter.setupMfa) && (
            <div className="vs-auth-badges">
              {profile.isSuperAdmin && <span className="vs-auth-badge">Super Admin</span>}
              {auth.adapter.setupMfa && (
                <span className="vs-auth-badge" data-tone={profile.mfaEnabled ? 'ok' : 'neutral'}>
                  {profile.mfaEnabled ? 'MFA เปิดใช้งาน' : 'MFA ยังไม่เปิด'}
                </span>
              )}
            </div>
          )}
        </section>
        <ProfileNameEditor profile={profile} />
        <MfaManagementSection profile={profile} />
        <div className="vs-auth-actions">
          <Action href="/account?change=1" primary>
            เปลี่ยนรหัสผ่าน
          </Action>
          <Action href="/workspace">เลือกพื้นที่ทำงาน</Action>
          <LogoutActions allDevices />
        </div>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title="เปลี่ยนรหัสผ่าน" subtitle="หลังเปลี่ยนรหัสผ่าน กรุณาเข้าสู่ระบบอีกครั้ง">
      {profile.mustChangePassword && <Notice kind="warning">เปลี่ยนรหัสผ่านก่อนเปิดพื้นที่ทำงาน</Notice>}
      <form
        method="post"
        className="vs-card vs-stack vs-auth-form vs-auth-card"
        aria-busy={submission.pending || undefined}
        onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const fields = new FormData(form);
          void submission.run(async () => {
            const password = readPassword(fields, validPassword);
            const current = String(fields.get('currentPassword') ?? '');
            if (password === current) throw new AuthError('PASSWORD_POLICY');
            try {
              await auth.adapter.changePassword(current, password);
            } catch (error) {
              if (error instanceof AuthError && error.code === 'SESSION_EXPIRED') {
                auth.invalidate();
                router.replace('/login');
              }
              throw error;
            }
            form.reset();
            auth.invalidate();
            router.replace('/login?changed=1');
          });
        }}
      >
        <PasswordField
          label="รหัสผ่านปัจจุบัน"
          name="currentPassword"
          autoComplete="current-password"
          placeholder="กรอกรหัสผ่านปัจจุบัน"
          disabled={submission.pending}
        />
        <NewPasswords disabled={submission.pending} />
        <AuthFeedback error={submission.error} />
        <Button primary type="submit" disabled={submission.pending}>
          {submission.pending ? <AuthSpinner label="กำลังบันทึก…" /> : 'บันทึก'}
        </Button>
      </form>
      {profile.mustChangePassword ? <LogoutActions /> : <Action href="/account">ยกเลิก</Action>}
    </AuthLayout>
  );
}
