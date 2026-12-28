'use client';

import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Check,
  Clock,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShadcnButton } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { Session } from '../contracts';
import { AuthLayout } from '../layouts';
import { AccountOverview } from './account-overview';
import { AuthError, validPassword } from './contracts';
import {
  AuthAlert,
  AuthFeedback,
  AuthSpinner,
  NewPasswords,
  PasswordField,
  readPassword,
  useSubmission,
} from './forms';
import { LogoutActions } from './logout-actions';
import { PlatformLayout } from './platform-layout';
import { useAuth } from './provider';

export { LogoutActions } from './logout-actions';
export { workspaceDisplayTitle } from './workspace-display';

export function SessionGate({ pathname, forbidden }: { pathname: string; forbidden?: boolean }) {
  const { state } = useAuth();
  const expired = state.status === 'expired';
  const GateIcon = forbidden ? ShieldAlert : expired ? Clock : Lock;
  return (
    <AuthLayout
      title={forbidden ? 'ไม่สามารถเปิดพื้นที่นี้' : expired ? 'เซสชันหมดอายุ' : 'กรุณาเข้าสู่ระบบ'}
      subtitle={
        forbidden
          ? 'บัญชีปัจจุบันไม่มีสิทธิ์เข้าถึงเส้นทางนี้ กรุณาเลือกพื้นที่ทำงานที่คุณได้รับมอบหมาย'
          : expired
            ? 'เพื่อความปลอดภัย ระบบยุติเซสชันที่หมดอายุแล้ว กรุณาเข้าสู่ระบบใหม่อีกครั้ง'
            : 'พื้นที่นี้สงวนสิทธิ์เฉพาะเจ้าหน้าที่และผู้จัดการแข่งขันที่เข้าสู่ระบบแล้ว'
      }
    >
      <Card className="rounded-2xl border-border/90 bg-card p-0 shadow-md">
        <CardContent className="grid gap-4 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                forbidden
                  ? 'bg-red-50 text-red-700'
                  : expired
                    ? 'bg-amber-50 text-amber-700'
                    : 'bg-accent text-accent-foreground'
              }`}
              aria-hidden="true"
            >
              <GateIcon size={20} />
            </span>
            <div className="min-w-0">
              <strong className="block text-sm font-bold text-foreground">
                {forbidden ? 'จำกัดสิทธิ์การเข้าถึง' : expired ? 'ต้องยืนยันตัวตนใหม่' : 'ต้องเข้าสู่ระบบก่อน'}
              </strong>
              <span className="block truncate font-mono text-xs text-muted-foreground">
                {pathname}
              </span>
            </div>
          </div>
          <AuthAlert kind="error">
            {forbidden
              ? 'คุณไม่มีสิทธิ์เปิดพื้นที่นี้'
              : expired
                ? 'กรุณาเข้าสู่ระบบใหม่เพื่อดำเนินการต่อ'
                : 'กรุณาเข้าสู่ระบบก่อนเปิดพื้นที่นี้'}
          </AuthAlert>
          <div className="grid gap-2.5">
            {forbidden ? (
              <ShadcnButton asChild variant="default" className="min-h-12">
                <Link href="/me/workspaces">
                  <ArrowLeftRight size={15} aria-hidden="true" />
                  พื้นที่ทำงานของฉัน
                </Link>
              </ShadcnButton>
            ) : (
              <ShadcnButton asChild variant="default" className="min-h-12">
                <Link href={`/login?${new URLSearchParams({ returnTo: pathname })}`}>
                  เข้าสู่ระบบ
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </ShadcnButton>
            )}
            <ShadcnButton asChild variant="outline" className="min-h-12">
              <Link href="/">กลับหน้าสาธารณะ</Link>
            </ShadcnButton>
          </div>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}

export function Account({ profile }: { profile: Session }) {
  const params = useSearchParams();
  const change = profile.mustChangePassword || params.get('change') === '1';
  const submission = useSubmission();
  const router = useRouter();
  const auth = useAuth();

  if (!change) return <AccountOverview profile={profile} />;

  const passwordForm = (
    <Card className="p-5 sm:p-6">
      <form
        method="post"
        className="grid content-start gap-4 [&_input]:min-h-12 [&_input]:rounded-xl [&_input]:border-input [&_input]:bg-card [&_input]:px-3.5 [&_input:disabled]:cursor-wait [&_input:disabled]:opacity-[0.65] motion-reduce:[&_input]:transition-none"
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
        <div className="flex flex-wrap items-center gap-2.5 border-t border-border pt-4">
          <ShadcnButton variant="default" type="submit" disabled={submission.pending}>
            {submission.pending ? <AuthSpinner label="กำลังบันทึก…" /> : 'บันทึก'}
          </ShadcnButton>
          {!profile.mustChangePassword && (
            <ShadcnButton asChild variant="outline">
              <Link href="/me/account">ยกเลิก</Link>
            </ShadcnButton>
          )}
        </div>
      </form>
    </Card>
  );

  if (profile.mustChangePassword) {
    return (
      <AuthLayout title="เปลี่ยนรหัสผ่าน" subtitle="หลังเปลี่ยนรหัสผ่าน กรุณาเข้าสู่ระบบอีกครั้ง">
        <AuthAlert kind="warning">เปลี่ยนรหัสผ่านก่อนเปิดพื้นที่ทำงาน</AuthAlert>
        {passwordForm}
        <LogoutActions />
      </AuthLayout>
    );
  }

  return (
    <PlatformLayout
      heading="เปลี่ยนรหัสผ่าน"
      sectionLabel="เปลี่ยนรหัสผ่าน"
      subtitle="หลังเปลี่ยนรหัสผ่าน ระบบจะออกจากระบบทุกอุปกรณ์เพื่อให้คุณเข้าสู่ระบบใหม่"
      breadcrumbs={[
        { label: 'ศูนย์รวมพื้นที่ทำงาน', href: '/me/workspaces' },
        { label: 'บัญชีและความปลอดภัย', href: '/me/account' },
        { label: 'เปลี่ยนรหัสผ่าน' },
      ]}
      actions={
        <ShadcnButton asChild variant="outline">
          <Link href="/me/account">
            <ArrowLeft size={15} aria-hidden="true" />
            กลับบัญชีและความปลอดภัย
          </Link>
        </ShadcnButton>
      }
    >
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_320px]">
        {passwordForm}
        <Card className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <ShieldCheck size={15} className="text-accent-foreground" aria-hidden="true" />
            <h2 className="text-sm font-bold text-foreground">ข้อกำหนดความปลอดภัย</h2>
          </div>
          <ul className="space-y-2.5 text-xs text-muted-foreground">
            <li className="flex items-start gap-2">
              <Check
                size={14}
                className="mt-0.5 shrink-0 text-accent-foreground"
                aria-hidden="true"
              />
              <span>ความยาวอย่างน้อย 10–128 ตัวอักษร (ไม่นับช่องว่างหัวท้าย)</span>
            </li>
            <li className="flex items-start gap-2">
              <Check
                size={14}
                className="mt-0.5 shrink-0 text-accent-foreground"
                aria-hidden="true"
              />
              <span>ต้องไม่ซ้ำกับรหัสผ่านปัจจุบันที่ใช้งานอยู่</span>
            </li>
            <li className="flex items-start gap-2">
              <Check
                size={14}
                className="mt-0.5 shrink-0 text-accent-foreground"
                aria-hidden="true"
              />
              <span>เมื่อบันทึกสำเร็จ เซสชันในทุกอุปกรณ์จะถูกเพิกถอนทันทีเพื่อความปลอดภัยสูงสุด</span>
            </li>
          </ul>
        </Card>
      </div>
    </PlatformLayout>
  );
}
