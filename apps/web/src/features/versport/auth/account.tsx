'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import type { Session } from '../contracts';
import { AuthLayout } from '../layouts';
import { Button } from '../primitives';
import { Action, Empty, Notice, RecordLink } from '../ui';
import { AuthError, validPassword } from './contracts';
import { MfaManagementSection, ProfileNameEditor } from './account-security';
import { AuthFeedback, NewPasswords, PasswordField, readPassword, useSubmission } from './forms';
import { workspacePath } from './membership';
import { useAuth } from './provider';

export function SessionGate({ pathname, forbidden }: { pathname: string; forbidden?: boolean }) {
  const { state } = useAuth();
  const expired = state.status === 'expired';
  return (
    <AuthLayout title={forbidden ? 'ไม่สามารถเปิดพื้นที่นี้' : expired ? 'เซสชันหมดอายุ' : 'กรุณาเข้าสู่ระบบ'}>
      <Notice kind="error">
        {forbidden
          ? 'คุณไม่มีสิทธิ์เปิดพื้นที่นี้'
          : expired
            ? 'กรุณาเข้าสู่ระบบใหม่เพื่อดำเนินการต่อ'
            : 'กรุณาเข้าสู่ระบบก่อนเปิดพื้นที่นี้'}
      </Notice>
      {forbidden ? (
        <Action href="/workspace">เลือกพื้นที่ทำงาน</Action>
      ) : (
        <Action href={`/login?${new URLSearchParams({ returnTo: pathname })}`} primary>
          เข้าสู่ระบบ
        </Action>
      )}
      <Action href="/">กลับหน้าสาธารณะ</Action>
    </AuthLayout>
  );
}

export function LogoutActions({ allDevices }: { allDevices?: boolean }) {
  const { logout } = useAuth();
  const router = useRouter();
  function end(all: boolean) {
    void logout(all).then(
      () => router.replace('/login'),
      () => router.replace('/login?logout=unconfirmed'),
    );
  }
  return (
    <>
      <Button onClick={() => end(false)}>ออกจากระบบ</Button>
      {allDevices && <Button onClick={() => end(true)}>ออกจากระบบทุกอุปกรณ์</Button>}
    </>
  );
}

export function WorkspaceScreen({ profile }: { profile: Session }) {
  return (
    <AuthLayout title="เลือกพื้นที่ทำงาน" subtitle="เลือกจากพื้นที่ที่คุณได้รับมอบหมาย">
      {profile.workspaces.length ? (
        profile.workspaces.map((item) => (
          <RecordLink
            key={workspacePath(item)}
            href={workspacePath(item)}
            title={item.label}
            description={item.slug || 'Versport Platform'}
          />
        ))
      ) : (
        <Empty>ยังไม่มีพื้นที่ทำงานที่ได้รับมอบหมาย</Empty>
      )}
      <Action href="/account">บัญชีของฉัน</Action>
      <LogoutActions />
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
          <h2>{profile.email}</h2>
          <p>{profile.name}</p>
          {profile.username && <p className="vs-auth-help">ชื่อผู้ใช้ {profile.username}</p>}
        </section>
        <ProfileNameEditor profile={profile} />
        <MfaManagementSection profile={profile} />
        <Action href="/account?change=1" primary>
          เปลี่ยนรหัสผ่าน
        </Action>
        <Action href="/workspace">เลือกพื้นที่ทำงาน</Action>
        <LogoutActions allDevices />
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title="เปลี่ยนรหัสผ่าน" subtitle="หลังเปลี่ยนรหัสผ่าน กรุณาเข้าสู่ระบบอีกครั้ง">
      {profile.mustChangePassword && <Notice kind="warning">เปลี่ยนรหัสผ่านก่อนเปิดพื้นที่ทำงาน</Notice>}
      <form
        method="post"
        className="vs-stack vs-auth-form"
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
        <PasswordField label="รหัสผ่านปัจจุบัน" name="currentPassword" autoComplete="current-password" />
        <NewPasswords />
        <AuthFeedback error={submission.error} />
        <Button primary type="submit" disabled={submission.pending}>
          บันทึก
        </Button>
      </form>
      {profile.mustChangePassword ? <LogoutActions /> : <Action href="/account">ยกเลิก</Action>}
    </AuthLayout>
  );
}
