'use client';

import { ArrowLeft, ArrowRight, Lock, ShieldCheck, Sparkles, User } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ShadcnButton } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShadcnInput } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { AuthLayout } from '../layouts';
import { AuthError, validTotp, type SessionGrant } from './contracts';
import {
  AuthAlert,
  AuthFeedback,
  AuthField,
  AuthSpinner,
  PasswordField,
  useSubmission,
} from './forms';
import { safeReturnPath } from './membership';
import { useAuth } from './provider';

export function Login() {
  const { adapter, session, state, profile } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [challenge, setChallenge] = useState<{ token: string; epoch: number } | null>(null);
  const [ready, setReady] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const identifier = useRef<HTMLInputElement>(null);
  const secret = useRef<HTMLInputElement>(null);
  const submission = useSubmission();
  const mfa = challenge && challenge.epoch === state.epoch ? challenge : null;
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (mfa) heading.current?.focus();
  }, [mfa]);

  function open(grant: SessionGrant, epoch: number) {
    session.accept(grant, epoch);
    setChallenge(null);
    router.replace(safeReturnPath(params.get('returnTo'), grant.profile));
  }

  return (
    <AuthLayout
      title={mfa ? 'ยืนยันตัวตนเพิ่มเติม' : 'เข้าสู่ระบบ'}
      subtitle={mfa ? 'ป้อนรหัสจากแอปยืนยันตัวตน' : 'สำหรับเจ้าหน้าที่และผู้จัดการแข่งขัน'}
      headingRef={heading}
    >
      {params.get('changed') === '1' && (
        <AuthAlert kind="success">ตั้งรหัสผ่านเรียบร้อย กรุณาเข้าสู่ระบบใหม่</AuthAlert>
      )}
      {params.get('logout') === 'unconfirmed' && (
        <AuthAlert kind="warning">
          ล้างเซสชันบนอุปกรณ์นี้แล้ว แต่ยังยืนยันผลการออกจากระบบกับเซิร์ฟเวอร์ไม่ได้
        </AuthAlert>
      )}
      {profile && !mfa && (
        <AuthAlert kind="success">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              เข้าสู่ระบบอยู่แล้วในชื่อ <strong>{profile.name.trim() || profile.email}</strong>
            </span>
            <ShadcnButton asChild variant="default" size="sm" className="text-xs">
              <Link href={safeReturnPath(params.get('returnTo'), profile)}>
                ไปศูนย์รวมพื้นที่ทำงาน
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </ShadcnButton>
          </div>
        </AuthAlert>
      )}
      <noscript>เปิดใช้งาน JavaScript เพื่อเข้าสู่ระบบ</noscript>
      <Card className="rounded-2xl border-border/80 bg-card p-0 shadow-[0_14px_38px_rgba(17,23,16,0.08)]">
        <CardContent className="p-5 sm:p-6">
          <form
            method="post"
            className="grid content-start gap-4 [&_input]:min-h-12 [&_input]:rounded-xl [&_input]:border-input [&_input]:bg-card [&_input]:px-3.5 [&_input:disabled]:cursor-wait [&_input:disabled]:opacity-[0.65] motion-reduce:[&_input]:transition-none"
            key={mfa ? 'mfa' : 'login'}
            aria-busy={submission.pending || undefined}
            onSubmit={(event) => {
              event.preventDefault();
              const input = secret.current;
              if (!ready || !input) return;
              // Credentials stay outside native form serialization even before hydration.
              const { epoch } = state;
              void submission.run(async () => {
                try {
                  if (mfa) {
                    const code = input.value;
                    if (!validTotp(code)) throw new AuthError('INVALID_TOTP');
                    open(await adapter.verifyMfa(mfa.token, code), mfa.epoch);
                  } else {
                    const result = await adapter.login(
                      identifier.current?.value ?? '',
                      input.value,
                    );
                    if (session.getSnapshot().epoch !== epoch)
                      throw new AuthError('SESSION_EXPIRED');
                    if (result.kind === 'mfa') setChallenge({ token: result.mfaToken, epoch });
                    else open(result.grant, epoch);
                  }
                } finally {
                  input.value = '';
                }
              });
            }}
          >
            {mfa ? (
              <>
                <AuthField
                  label="รหัส TOTP"
                  labelIcon={
                    <ShieldCheck size={15} className="text-muted-foreground" aria-hidden="true" />
                  }
                >
                  <ShadcnInput
                    ref={secret}
                    className="text-center font-mono text-xl font-semibold tabular-nums tracking-[0.35em]"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="000000"
                    maxLength={6}
                    disabled={submission.pending}
                    aria-invalid={submission.error ? true : undefined}
                    required
                  />
                </AuthField>
                <p className="text-xs text-muted-foreground">กรอกตัวเลข 6 หลักจากแอป Authenticator</p>
              </>
            ) : (
              <>
                <div className="grid gap-1.5">
                  <AuthField
                    label="บัญชีผู้ใช้"
                    labelIcon={
                      <User size={15} className="text-muted-foreground" aria-hidden="true" />
                    }
                  >
                    <ShadcnInput
                      ref={identifier}
                      autoComplete="username"
                      placeholder="ชื่อผู้ใช้ หรือ อีเมล เช่น superadmin"
                      disabled={submission.pending}
                      required
                      maxLength={255}
                    />
                  </AuthField>
                  <p className="text-xs text-muted-foreground">ใช้ชื่อผู้ใช้หรืออีเมลที่ลงทะเบียนไว้</p>
                </div>
                <PasswordField
                  label="รหัสผ่าน"
                  labelIcon={
                    <Lock size={15} className="text-muted-foreground" aria-hidden="true" />
                  }
                  inputRef={secret}
                  autoComplete="current-password"
                  placeholder="กรอกรหัสผ่านของคุณ"
                  disabled={submission.pending}
                />
                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ShieldCheck size={14} className="text-accent-foreground" aria-hidden="true" />
                    เซสชันปลอดภัย (HttpOnly)
                  </span>
                  <Link
                    href="/forgot-password"
                    className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-sm font-semibold text-foreground underline underline-offset-4 transition-colors hover:text-accent-foreground"
                  >
                    ลืมรหัสผ่าน?
                  </Link>
                </div>
              </>
            )}
            <AuthFeedback error={submission.error} />
            <ShadcnButton
              variant="default"
              type="submit"
              className="min-h-12 w-full"
              disabled={!ready || submission.pending}
            >
              {submission.pending ? (
                <AuthSpinner label={mfa ? 'กำลังยืนยันรหัส…' : 'กำลังเข้าสู่ระบบ…'} />
              ) : mfa ? (
                'ยืนยันรหัส'
              ) : (
                <>
                  เข้าสู่ระบบ
                  <ArrowRight size={17} aria-hidden="true" />
                </>
              )}
            </ShadcnButton>
            {mfa ? (
              <ShadcnButton
                type="button"
                variant="outline"
                className="min-h-12 w-full"
                disabled={submission.pending}
                onClick={() => {
                  adapter.cancelMfa();
                  submission.clearError();
                  setChallenge(null);
                }}
              >
                กลับเข้าสู่ระบบ
              </ShadcnButton>
            ) : (
              <div className="grid gap-2.5 pt-1" aria-label="ตัวเลือกเพิ่มเติม">
                <div
                  className="flex items-center gap-3 text-xs text-muted-foreground"
                  aria-hidden="true"
                >
                  <Separator className="flex-1" />
                  <span>หรือ</span>
                  <Separator className="flex-1" />
                </div>
                <ShadcnButton asChild variant="outline" className="min-h-12 w-full">
                  <Link href="/activate">
                    <Sparkles size={16} className="text-accent-foreground" aria-hidden="true" />
                    เปิดใช้งานบัญชี
                  </Link>
                </ShadcnButton>
                <Link
                  href="/"
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-foreground/85 transition-colors hover:bg-muted/70 hover:text-foreground"
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  กลับหน้าสาธารณะ
                </Link>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
