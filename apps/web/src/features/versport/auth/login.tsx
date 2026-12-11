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
  const heading = useRef<HTMLHeadingElement>(null);
  const submission = useSubmission();
  const mfa = challenge && challenge.epoch === state.epoch ? challenge : null;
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
      <form
        className="vs-stack vs-auth-form"
        key={mfa ? 'mfa' : 'login'}
        onSubmit={(event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const fields = new FormData(form);
          const { epoch } = state;
          void submission.run(async () => {
            try {
              if (mfa) {
                const code = String(fields.get('code') ?? '');
                if (!validTotp(code)) throw new AuthError('INVALID_TOTP');
                open(await adapter.verifyMfa(mfa.token, code), mfa.epoch);
              } else {
                const result = await adapter.login(
                  String(fields.get('identifier') ?? ''),
                  String(fields.get('password') ?? ''),
                );
                if (session.getSnapshot().epoch !== epoch) throw new AuthError('SESSION_EXPIRED');
                if (result.kind === 'mfa') setChallenge({ token: result.mfaToken, epoch });
                else open(result.grant, epoch);
              }
            } finally {
              if (mfa) {
                const code = form.elements.namedItem('code') as HTMLInputElement | null;
                if (code) code.value = '';
              } else {
                const password = form.elements.namedItem('password') as HTMLInputElement | null;
                if (password) password.value = '';
              }
            }
          });
        }}
      >
        {mfa ? (
          <Field label="รหัส TOTP">
            <Input
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              aria-invalid={submission.error ? true : undefined}
              required
            />
          </Field>
        ) : (
          <>
            <Field label="บัญชีผู้ใช้">
              <Input name="identifier" autoComplete="username" required maxLength={255} />
            </Field>
            <p className="vs-auth-help">ใช้ชื่อผู้ใช้หรืออีเมล</p>
            <PasswordField label="รหัสผ่าน" name="password" autoComplete="current-password" />
          </>
        )}
        <AuthFeedback error={submission.error} />
        <Button primary type="submit" disabled={submission.pending}>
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
