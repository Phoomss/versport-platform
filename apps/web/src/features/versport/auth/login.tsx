'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { AuthLayout } from '../layouts';
import { Button, Input } from '../primitives';
import { Action, Field, Notice } from '../ui';
import { AuthError, validTotp, type SessionGrant } from './contracts';
import { AuthFeedback, PasswordField, useSubmission } from './forms';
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
      <form
        method="post"
        className="vs-stack vs-auth-form"
        key={mfa ? 'mfa' : 'login'}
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
          <Field label="รหัส TOTP">
            <Input
              ref={secret}
              inputMode="numeric"
              autoComplete="one-time-code"
              aria-invalid={submission.error ? true : undefined}
              required
            />
          </Field>
        ) : (
          <>
            <Field label="บัญชีผู้ใช้">
              <Input ref={identifier} autoComplete="username" required maxLength={255} />
            </Field>
            <p className="vs-auth-help">ใช้ชื่อผู้ใช้หรืออีเมล</p>
            <PasswordField label="รหัสผ่าน" inputRef={secret} autoComplete="current-password" />
          </>
        )}
        <AuthFeedback error={submission.error} />
        <Button primary type="submit" disabled={!ready || submission.pending}>
          {submission.pending ? 'กำลังดำเนินการ…' : mfa ? 'ยืนยันรหัส' : 'เข้าสู่ระบบ'}
        </Button>
        {mfa ? (
          <Button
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
          <>
            <Action href="/forgot-password">ลืมรหัสผ่าน</Action>
            <Action href="/">กลับหน้าสาธารณะ</Action>
            <Action href="/activate">เปิดใช้งานบัญชี</Action>
          </>
        )}
      </form>
    </AuthLayout>
  );
}
