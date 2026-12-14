'use client';

import { useRef, useState, type ComponentPropsWithoutRef, type Ref } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { IconButton, Input } from '../primitives';
import { Field, Notice } from '../ui';
import { AuthError } from './contracts';

const messages: Record<AuthError['code'], string> = {
  INVALID_CREDENTIALS: 'บัญชีผู้ใช้หรือรหัสผ่านไม่ถูกต้อง',
  RATE_LIMITED: 'มีคำขอมากเกินไป กรุณาลองใหม่ภายหลัง',
  LOCKED: 'ระงับการเข้าสู่ระบบชั่วคราว กรุณาลองใหม่ภายหลัง',
  SUSPENDED: 'บัญชีนี้ถูกระงับ กรุณาติดต่อผู้ดูแลระบบ',
  INVALID_TOTP: 'รหัสยืนยันไม่ถูกต้อง',
  LINK_INVALID: 'ลิงก์หมดอายุหรือถูกใช้งานแล้ว',
  SESSION_EXPIRED: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่',
  FORBIDDEN: 'คุณไม่มีสิทธิ์เปิดพื้นที่นี้',
  PASSWORD_POLICY: 'ตั้งรหัสผ่านใหม่ 10–128 ตัวอักษร และให้ต่างจากรหัสผ่านปัจจุบัน',
  MFA_ALREADY_ENABLED: 'บัญชีนี้เปิดใช้งาน MFA อยู่แล้ว',
  MFA_NOT_ENABLED: 'บัญชีนี้ยังไม่ได้เปิดใช้งาน MFA',
  MFA_SETUP_NOT_FOUND: 'เซสชันการตั้งค่า MFA หมดอายุ กรุณาเริ่มตั้งค่าใหม่',
  INVALID_PROFILE: 'กรุณากรอกชื่อ-นามสกุลให้ถูกต้อง (1–255 ตัวอักษร)',
  UNAVAILABLE: 'ไม่สามารถยืนยันผลการดำเนินการได้ กรุณาลองใหม่ภายหลัง',
};

export function AuthFeedback({ error }: { error: AuthError | null }) {
  if (!error) return null;
  return (
    <Notice kind="error">
      {messages[error.code]}
      {error.retryAfterSeconds && ` · ลองใหม่ใน ${error.retryAfterSeconds} วินาที`}
    </Notice>
  );
}

export function useSubmission() {
  const inFlight = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<AuthError | null>(null);
  async function run(action: () => Promise<void>) {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(cause instanceof AuthError ? cause : new AuthError('UNAVAILABLE'));
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }
  return { pending, error, run, clearError: () => setError(null) };
}

export function PasswordField({
  label,
  name,
  inputRef,
  autoComplete,
  invalid,
}: {
  label: string;
  name?: string;
  inputRef?: Ref<HTMLInputElement>;
  autoComplete: ComponentPropsWithoutRef<'input'>['autoComplete'];
  invalid?: boolean;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="vs-auth-password">
      <Field label={label}>
        <Input
          ref={inputRef}
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          required
          maxLength={128}
          aria-invalid={invalid || undefined}
        />
      </Field>
      <IconButton
        label={visible ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
      >
        {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
      </IconButton>
    </div>
  );
}

export function NewPasswords() {
  return (
    <>
      <PasswordField label="รหัสผ่านใหม่" name="password" autoComplete="new-password" />
      <p className="vs-auth-help">อย่างน้อย 10 และไม่เกิน 128 ตัวอักษร</p>
      <Field label="ยืนยันรหัสผ่านใหม่">
        <Input
          name="confirmation"
          type="password"
          autoComplete="new-password"
          required
          maxLength={128}
        />
      </Field>
    </>
  );
}

export function readPassword(fields: FormData, valid: (value: string) => boolean) {
  const value = String(fields.get('password') ?? '');
  if (!valid(value) || value !== fields.get('confirmation')) throw new AuthError('PASSWORD_POLICY');
  return value;
}
