'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { AuthLayout } from '../layouts';
import { Button, Input } from '../primitives';
import { Action, Field, Notice } from '../ui';
import { AuthError, validTotp, type SessionGrant } from './contracts';
import { AuthFeedback, AuthSpinner, PasswordField, useSubmission } from './forms';
import { safeReturnPath } from './membership';
import { useAuth } from './provider';

export function Login() {
  const { adapter, session, state } = useAuth();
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
        <Notice kind="success">ตั้งรหัสผ่านเรียบร้อย กรุณาเข้าสู่ระบบใหม่</Notice>
      )}
      {params.get('logout') === 'unconfirmed' && (
        <Notice kind="warning">ล้างเซสชันบนอุปกรณ์นี้แล้ว แต่ยังยืนยันผลการออกจากระบบกับเซิร์ฟเวอร์ไม่ได้</Notice>
      )}
      <noscript>เปิดใช้งาน JavaScript เพื่อเข้าสู่ระบบ</noscript>
      <Card className="vs-auth-card border-border/90 shadow-md">
        <CardContent className="p-5 sm:p-6">
          <form
            method="post"
            className="vs-stack vs-auth-form gap-4"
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
                    if (session.getSnapshot().epoch !== epoch) throw new AuthError('SESSION_EXPIRED');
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
                <Field label="รหัส TOTP">
                  <Input
                    ref={secret}
                    className="vs-auth-totp-input text-center font-mono text-xl tracking-[0.35em]"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    placeholder="000000"
                    maxLength={6}
                    disabled={submission.pending}
                    aria-invalid={submission.error ? true : undefined}
                    required
                  />
                </Field>
                <p className="text-xs text-muted-foreground">กรอกตัวเลข 6 หลักจากแอป Authenticator</p>
              </>
            ) : (
              <>
                <div className="grid gap-1.5">
                  <Field label="บัญชีผู้ใช้">
                    <Input
                      ref={identifier}
                      autoComplete="username"
                      placeholder="ชื่อผู้ใช้หรืออีเมล เช่น superadmin"
                      disabled={submission.pending}
                      required
                      maxLength={255}
                    />
                  </Field>
                  <p className="text-xs text-muted-foreground">ใช้ชื่อผู้ใช้หรืออีเมลที่ลงทะเบียนไว้</p>
                </div>
                <PasswordField
                  label="รหัสผ่าน"
                  inputRef={secret}
                  autoComplete="current-password"
                  placeholder="กรอกรหัสผ่านของคุณ"
                  disabled={submission.pending}
                />
              </>
            )}
            <AuthFeedback error={submission.error} />
            <Button primary type="submit" className="w-full" disabled={!ready || submission.pending}>
              {submission.pending ? (
                <AuthSpinner label={mfa ? 'กำลังยืนยันรหัส…' : 'กำลังเข้าสู่ระบบ…'} />
              ) : mfa ? (
                'ยืนยันรหัส'
              ) : (
                'เข้าสู่ระบบ'
              )}
            </Button>
            {mfa ? (
              <Button
                className="w-full"
                disabled={submission.pending}
                onClick={() => {
                  adapter.cancelMfa();
                  submission.clearError();
                  setChallenge(null);
                }}
              >
                กลับเข้าสู่ระบบ
              </Button>
            ) : (
              <div className="grid gap-3 pt-1" aria-label="ตัวเลือกเพิ่มเติม">
                <div className="flex items-center gap-3 text-xs text-muted-foreground" aria-hidden="true">
                  <Separator className="flex-1" />
                  <span>หรือ</span>
                  <Separator className="flex-1" />
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <Action href="/forgot-password">ลืมรหัสผ่าน</Action>
                  <Action href="/activate">เปิดใช้งานบัญชี</Action>
                </div>
                <Action href="/">กลับหน้าสาธารณะ</Action>
              </div>
            )}
          </form>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
