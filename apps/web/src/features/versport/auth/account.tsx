'use client';

import { ChevronRight, ClipboardCheck, KeyRound, ShieldCheck, Trophy, Users } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Session } from '../contracts';
import { AccountControlLayout, AuthLayout } from '../layouts';
import { Button } from '../primitives';
import { Action, Empty, Notice } from '../ui';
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
      <Card className="vs-auth-card border-border/90 shadow-md">
        <CardContent className="grid gap-3 p-5 sm:p-6">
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
        </CardContent>
      </Card>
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

function SidebarLogoutButton() {
  const { logout } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (pending) return;
        setPending(true);
        void logout(false).then(
          () => router.replace('/login'),
          () => router.replace('/login?logout=unconfirmed'),
        );
      }}
    >
      {pending ? 'กำลังออกจากระบบ…' : 'ออกจากระบบ'}
    </button>
  );
}

export function WorkspaceScreen({ profile }: { profile: Session }) {
  const roleMeta = (audience: Session['workspaces'][number]['audience']) => {
    switch (audience) {
      case 'super-admin':
        return { label: 'Super Admin', desc: 'แพลตฟอร์มกลาง', Icon: ShieldCheck, variant: 'finished' as const };
      case 'manage':
        return { label: 'Event Admin', desc: 'จัดการงานกีฬา', Icon: Trophy, variant: 'live' as const };
      case 'scorekeeper':
        return { label: 'Scorekeeper', desc: 'บันทึกคะแนน', Icon: ClipboardCheck, variant: 'verified' as const };
      case 'team-manager':
        return { label: 'Team Manager', desc: 'พื้นที่ทีม', Icon: Users, variant: 'warning' as const };
    }
  };
  return (
    <AccountControlLayout
      profile={profile}
      section="workspace"
      heading="เลือกพื้นที่ทำงาน"
      subtitle="เลือกพื้นที่ที่คุณต้องการเข้าใช้งาน"
      navigationAction={<SidebarLogoutButton />}
    >
      <Card aria-label="ผู้ใช้งานปัจจุบัน">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex min-w-0 items-center gap-3.5">
            <span
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background shadow-sm"
              aria-hidden="true"
            >
              {initials(profile.name, profile.email)}
            </span>
            <div className="grid min-w-0 gap-0.5">
              <strong className="truncate text-base font-bold text-foreground">{profile.name}</strong>
              <span className="truncate text-sm text-muted-foreground">
                {profile.email}
                {profile.username ? ` · ${profile.username}` : ''}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {profile.isSuperAdmin && <Badge variant="finished">Super Admin</Badge>}
            <Badge variant="outline">{profile.workspaces.length} พื้นที่ทำงาน</Badge>
          </div>
        </CardContent>
      </Card>

      <Card aria-label="รายการพื้นที่ทำงาน">
        <CardHeader>
          <CardTitle>พื้นที่ทำงานของคุณ</CardTitle>
          <CardDescription>
            {profile.workspaces.length
              ? `เลือกเข้าสู่ระบบจัดการได้ ${profile.workspaces.length} พื้นที่`
              : 'ยังไม่มีสิทธิ์ในงานกีฬาใด'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {profile.workspaces.length ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {profile.workspaces.map((item) => {
                const { label, desc, Icon, variant } = roleMeta(item.audience);
                const href = workspacePath(item);
                return (
                  <Link
                    key={href}
                    href={href}
                    className="group flex min-h-[76px] items-center justify-between gap-3 rounded-xl border border-border bg-background/70 p-4 transition-all duration-150 hover:-translate-y-[1px] hover:border-accent-foreground/40 hover:bg-card hover:shadow-sm"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-accent-foreground shadow-xs">
                        <Icon size={19} aria-hidden="true" />
                      </span>
                      <div className="grid min-w-0 gap-1">
                        <strong className="truncate text-[0.96rem] font-bold text-foreground">
                          {item.label}
                        </strong>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                          <Badge variant={variant}>{label}</Badge>
                          <span>{item.slug ? `${desc} · /e/${item.slug}` : desc}</span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight
                      size={18}
                      aria-hidden="true"
                      className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                    />
                  </Link>
                );
              })}
            </div>
          ) : (
            <Empty>ยังไม่มีพื้นที่ทำงานที่ได้รับมอบหมาย</Empty>
          )}
        </CardContent>
      </Card>
    </AccountControlLayout>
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
      <AccountControlLayout
        profile={profile}
        section="account"
        heading="บัญชีของฉัน"
        subtitle="จัดการข้อมูลส่วนตัว การยืนยันตัวตนสองชั้น (MFA) และความปลอดภัยบัญชี"
        navigationAction={<SidebarLogoutButton />}
      >
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
            <div className="flex min-w-0 items-center gap-3.5">
              <span
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background shadow-sm"
                aria-hidden="true"
              >
                {initials(profile.name, profile.email)}
              </span>
              <div className="grid min-w-0 gap-0.5">
                <h2 className="truncate text-lg font-bold text-foreground">{profile.email}</h2>
                <p className="truncate text-sm text-foreground/90">{profile.name}</p>
                {profile.username && (
                  <p className="text-xs text-muted-foreground">ชื่อผู้ใช้ {profile.username}</p>
                )}
              </div>
            </div>
            {(profile.isSuperAdmin || auth.adapter.setupMfa) && (
              <div className="flex flex-wrap items-center gap-2">
                {profile.isSuperAdmin && <Badge variant="finished">Super Admin</Badge>}
                {auth.adapter.setupMfa && (
                  <Badge variant={profile.mfaEnabled ? 'live' : 'neutral'}>
                    {profile.mfaEnabled ? 'MFA เปิดใช้งาน' : 'MFA ยังไม่เปิด'}
                  </Badge>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {(auth.adapter.updateProfile || auth.adapter.setupMfa) && (
          <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
            <ProfileNameEditor profile={profile} />
            <MfaManagementSection profile={profile} />
          </div>
        )}

        <Card aria-label="รหัสผ่านและเซสชัน">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <KeyRound size={18} aria-hidden="true" className="text-accent-foreground" />
              รหัสผ่านและเซสชัน
            </CardTitle>
            <CardDescription>
              เปลี่ยนรหัสผ่านหรือออกจากระบบในอุปกรณ์อื่นที่ยังค้างอยู่
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-2.5">
              <Action href="/account?change=1" primary>
                เปลี่ยนรหัสผ่าน
              </Action>
              <LogoutActions allDevices />
            </div>
          </CardContent>
        </Card>
      </AccountControlLayout>
    );
  }

  const passwordForm = (
    <Card className="max-w-xl border-border/90 shadow-sm">
      <CardContent className="p-5 sm:p-6">
        <form
          method="post"
          className="vs-stack vs-auth-form gap-4"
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
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Button primary type="submit" disabled={submission.pending}>
              {submission.pending ? <AuthSpinner label="กำลังบันทึก…" /> : 'บันทึก'}
            </Button>
            {!profile.mustChangePassword && <Action href="/account">ยกเลิก</Action>}
          </div>
        </form>
      </CardContent>
    </Card>
  );

  if (profile.mustChangePassword) {
    return (
      <AuthLayout title="เปลี่ยนรหัสผ่าน" subtitle="หลังเปลี่ยนรหัสผ่าน กรุณาเข้าสู่ระบบอีกครั้ง">
        <Notice kind="warning">เปลี่ยนรหัสผ่านก่อนเปิดพื้นที่ทำงาน</Notice>
        {passwordForm}
        <LogoutActions />
      </AuthLayout>
    );
  }

  return (
    <AccountControlLayout
      profile={profile}
      section="account"
      heading="เปลี่ยนรหัสผ่าน"
      subtitle="หลังเปลี่ยนรหัสผ่าน ระบบจะออกจากระบบเพื่อให้คุณเข้าสู่ระบบใหม่"
      breadcrumbs={[{ label: 'บัญชีของฉัน', href: '/account' }, { label: 'เปลี่ยนรหัสผ่าน' }]}
      navigationAction={<SidebarLogoutButton />}
    >
      {passwordForm}
    </AccountControlLayout>
  );
}
