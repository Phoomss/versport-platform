'use client';

import {
  cloneElement,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { AlertTriangle, Check, CheckCircle2, Eye, EyeOff, Info, Loader2 } from 'lucide-react';
import { ShadcnAlert } from '@/components/ui/alert';
import { ShadcnButton } from '@/components/ui/button';
import { ShadcnInput } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  INVALID_EMAIL: 'กรุณากรอกรูปแบบอีเมลให้ถูกต้อง',
  INVALID_PROFILE: 'กรุณากรอกชื่อ-นามสกุลให้ถูกต้อง (1–255 ตัวอักษร)',
  UNAVAILABLE: 'ไม่สามารถยืนยันผลการดำเนินการได้ กรุณาลองใหม่ภายหลัง',
};

export function AuthAlert({
  children,
  kind = 'neutral',
}: {
  children: ReactNode;
  kind?: 'neutral' | 'error' | 'warning' | 'success';
}) {
  return (
    <ShadcnAlert variant={kind} role={kind === 'error' ? 'alert' : 'status'}>
      {kind === 'error' || kind === 'warning' ? (
        <AlertTriangle size={18} aria-hidden="true" />
      ) : kind === 'success' ? (
        <CheckCircle2 size={18} aria-hidden="true" />
      ) : (
        <Info size={18} aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1">{children}</div>
    </ShadcnAlert>
  );
}

export function AuthField({
  label,
  labelIcon,
  children,
}: {
  label: string;
  labelIcon?: ReactNode;
  children: ReactElement<{ id?: string }>;
}) {
  const generated = useId();
  const id = children.props.id ?? generated;
  return (
    <div className="grid min-w-0 content-start gap-1.5">
      <Label htmlFor={id} className={labelIcon ? 'inline-flex items-center gap-1.5' : undefined}>
        {labelIcon}
        {label}
      </Label>
      {cloneElement(children, { id })}
    </div>
  );
}

export function AuthSpinner({ label }: { label?: string }) {
  return (
    <span className="inline-flex items-center justify-center gap-2">
      <Loader2
        size={18}
        className="shrink-0 animate-spin motion-reduce:animate-none"
        aria-hidden="true"
      />
      {label && <span>{label}</span>}
    </span>
  );
}

export function AuthFeedback({ error }: { error: AuthError | null }) {
  if (!error) return null;
  return (
    <AuthAlert kind="error">
      {messages[error.code]}
      {error.retryAfterSeconds && ` · ลองใหม่ใน ${error.retryAfterSeconds} วินาที`}
    </AuthAlert>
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
  labelIcon,
  name,
  inputRef,
  autoComplete,
  placeholder,
  disabled,
  invalid,
  onChange,
}: {
  label: string;
  labelIcon?: ReactNode;
  name?: string;
  inputRef?: Ref<HTMLInputElement>;
  autoComplete: ComponentPropsWithoutRef<'input'>['autoComplete'];
  placeholder?: string;
  disabled?: boolean;
  invalid?: boolean;
  onChange?: ComponentPropsWithoutRef<'input'>['onChange'];
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative [&_input]:pe-[3.25rem]">
      <AuthField label={label} labelIcon={labelIcon}>
        <ShadcnInput
          ref={inputRef}
          name={name}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder={placeholder}
          disabled={disabled}
          required
          maxLength={128}
          aria-invalid={invalid || undefined}
          onChange={onChange}
        />
      </AuthField>
      <ShadcnButton
        type="button"
        variant="ghost"
        size="icon"
        className="absolute bottom-px end-0.5 min-h-11 min-w-11 border-0 bg-transparent shadow-none hover:bg-muted/50"
        aria-label={visible ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
        aria-pressed={visible}
        disabled={disabled}
        onClick={() => setVisible(!visible)}
      >
        {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
      </ShadcnButton>
    </div>
  );
}

export function NewPasswords({ disabled }: { disabled?: boolean }) {
  const [passwordValue, setPasswordValue] = useState('');
  const [confirmValue, setConfirmValue] = useState('');
  const lengthOk = passwordValue.length <= 128 && passwordValue.trim().length >= 10;
  const matchOk = confirmValue.length > 0 && passwordValue === confirmValue;

  return (
    <>
      <PasswordField
        label="รหัสผ่านใหม่"
        name="password"
        autoComplete="new-password"
        placeholder="ตั้งรหัสผ่านอย่างน้อย 10 ตัวอักษร"
        disabled={disabled}
        onChange={(event) => setPasswordValue(event.currentTarget.value)}
      />
      <p className="text-xs leading-[1.125rem] text-muted-foreground">
        อย่างน้อย 10 และไม่เกิน 128 ตัวอักษร
      </p>
      <AuthField label="ยืนยันรหัสผ่านใหม่">
        <ShadcnInput
          name="confirmation"
          type="password"
          autoComplete="new-password"
          placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
          disabled={disabled}
          required
          maxLength={128}
          onChange={(event) => setConfirmValue(event.currentTarget.value)}
        />
      </AuthField>
      {(passwordValue.length > 0 || confirmValue.length > 0) && (
        <ul
          className="m-0 grid list-none gap-1 rounded-xl bg-muted px-3 py-2 text-xs [&>li]:flex [&>li]:items-center [&>li]:gap-2 [&>li]:text-muted-foreground [&>li[data-valid=true]]:font-medium [&>li[data-valid=true]]:text-[var(--color-status-live-fg)]"
          aria-live="polite"
        >
          <li data-valid={lengthOk ? 'true' : 'false'}>
            <Check size={14} aria-hidden="true" />
            <span>ความยาว 10–128 ตัวอักษร</span>
          </li>
          <li data-valid={matchOk ? 'true' : 'false'}>
            <Check size={14} aria-hidden="true" />
            <span>ยืนยันรหัสผ่านตรงกัน</span>
          </li>
        </ul>
      )}
    </>
  );
}

export function readPassword(fields: FormData, valid: (value: string) => boolean) {
  const value = String(fields.get('password') ?? '');
  if (!valid(value) || value !== fields.get('confirmation')) throw new AuthError('PASSWORD_POLICY');
  return value;
}
