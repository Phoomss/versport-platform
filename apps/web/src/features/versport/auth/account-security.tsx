'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Check, Clock, Copy, ShieldCheck, ShieldOff, Smartphone, UserPen } from 'lucide-react';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShadcnInput } from '@/components/ui/input';
import type { Session } from '../contracts';
import { StatusDotBadge } from '../control-ui';
import { AuthError, validTotp, type MfaSetup } from './contracts';
import {
  AuthAlert,
  AuthFeedback,
  AuthField,
  AuthSpinner,
  PasswordField,
  useSubmission,
} from './forms';
import { useAuth } from './provider';

export function ProfileNameEditor({ profile }: { profile: Session }) {
  const { adapter, session, invalidate } = useAuth();
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const submission = useSubmission();

  if (!adapter.updateProfile) return null;
  const updateProfile = adapter.updateProfile;

  return (
    <div className="border-t border-border pt-4" aria-label="ชื่อแสดงผล">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <UserPen size={16} aria-hidden="true" className="text-accent-foreground" />
          <div>
            <h3 className="text-sm font-bold text-foreground">ชื่อแสดงผล</h3>
            <p className="text-xs text-muted-foreground">
              ชื่อ-นามสกุลที่จะแสดงในหน้าจัดการและบันทึกประวัติการทำงาน
            </p>
          </div>
        </div>
        {!editing && (
          <ShadcnButton
            type="button"
            variant="outline"
            onClick={() => {
              setSaved(false);
              submission.clearError();
              setEditing(true);
            }}
          >
            แก้ไขชื่อแสดงผล
          </ShadcnButton>
        )}
      </div>

      {saved && (
        <div className="mt-3">
          <AuthAlert kind="success">บันทึกชื่อแสดงผลเรียบร้อย</AuthAlert>
        </div>
      )}

      {editing && (
        <form
          method="post"
          className="mt-3 grid content-start gap-3 rounded-xl border border-border bg-muted/20 p-4 [&_input]:min-h-12 [&_input]:rounded-xl [&_input]:border-input [&_input]:bg-card [&_input]:px-3.5 [&_input:disabled]:cursor-wait [&_input:disabled]:opacity-[0.65] motion-reduce:[&_input]:transition-none"
          onSubmit={(event) => {
            event.preventDefault();
            const fullName = nameRef.current?.value.trim() ?? '';
            void submission.run(async () => {
              if (!fullName || fullName.length > 255) throw new AuthError('INVALID_PROFILE');
              try {
                const updated = await updateProfile(fullName);
                session.updateProfile({ name: updated.name });
                setEditing(false);
                setSaved(true);
              } catch (error) {
                if (error instanceof AuthError && error.code === 'SESSION_EXPIRED') {
                  invalidate();
                  router.replace('/login');
                }
                throw error;
              }
            });
          }}
        >
          <AuthField label="ชื่อ-นามสกุล">
            <ShadcnInput
              ref={nameRef}
              defaultValue={profile.name}
              autoComplete="name"
              required
              maxLength={255}
            />
          </AuthField>
          <AuthFeedback error={submission.error} />
          <div className="flex flex-wrap items-center gap-2">
            <ShadcnButton variant="default" type="submit" disabled={submission.pending}>
              {submission.pending ? <AuthSpinner label="กำลังบันทึก…" /> : 'บันทึกชื่อ'}
            </ShadcnButton>
            <ShadcnButton
              type="button"
              variant="outline"
              disabled={submission.pending}
              onClick={() => {
                submission.clearError();
                setEditing(false);
              }}
            >
              ยกเลิก
            </ShadcnButton>
          </div>
        </form>
      )}
    </div>
  );
}

export function MfaManagementSection({ profile }: { profile: Session }) {
  const { adapter, session, invalidate } = useAuth();
  const router = useRouter();
  const [setup, setSetup] = useState<MfaSetup | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [disabling, setDisabling] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const submission = useSubmission();

  useEffect(() => {
    let active = true;
    if (!setup) {
      setQrDataUrl(null);
      return;
    }
    void import('qrcode')
      .then((QRCode) => QRCode.toDataURL(setup.otpauthUrl, { width: 200, margin: 2 }))
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl(null);
      });
    return () => {
      active = false;
    };
  }, [setup]);

  if (!adapter.setupMfa || !adapter.enableMfa || !adapter.disableMfa) return null;
  const { setupMfa, enableMfa, disableMfa } = adapter;
  const enabled = Boolean(profile.mfaEnabled);

  function handleExpiry(error: unknown) {
    if (error instanceof AuthError && error.code === 'SESSION_EXPIRED') {
      invalidate();
      router.replace('/login');
    }
  }

  return (
    <Card className="p-5">
      <div className="grid content-start gap-3" aria-label="การยืนยันตัวตนสองชั้น">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-start gap-2.5">
            <span
              className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                enabled
                  ? 'bg-[var(--success-surface)] text-[var(--success-text)]'
                  : 'bg-accent text-accent-foreground'
              }`}
              aria-hidden="true"
            >
              <ShieldCheck size={18} />
            </span>
            <div>
              <h2 className="text-base font-bold text-foreground">การยืนยันตัวตนสองชั้น (MFA)</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                เพิ่มชั้นความปลอดภัยด้วยรหัส OTP 6 หลักจากแอป Authenticator ทุกครั้งที่เข้าสู่ระบบ
              </p>
            </div>
          </div>
          <StatusDotBadge status={enabled ? 'live' : 'warning'}>
            {enabled ? 'เปิดใช้งานแล้ว' : 'ยังไม่เปิดใช้งาน'}
          </StatusDotBadge>
        </div>

        {notice && <AuthAlert kind="success">{notice}</AuthAlert>}

        {!enabled && !setup && (
          <div className="rounded-xl border border-border bg-muted/20 p-4">
            <div className="flex items-start gap-2.5 text-xs text-muted-foreground">
              <Smartphone
                size={16}
                className="mt-0.5 shrink-0 text-accent-foreground"
                aria-hidden="true"
              />
              <p>
                แนะนำให้เปิดใช้งาน MFA เพื่อปกป้องสิทธิ์ผู้ดูแลระบบ รองรับ Google Authenticator, Microsoft
                Authenticator และ Authy
              </p>
            </div>
            <div className="mt-3">
              <ShadcnButton
                type="button"
                variant="default"
                disabled={submission.pending}
                onClick={() => {
                  setNotice(null);
                  void submission.run(async () => {
                    try {
                      setSetup(await setupMfa());
                    } catch (error) {
                      handleExpiry(error);
                      throw error;
                    }
                  });
                }}
              >
                {submission.pending ? <AuthSpinner label="กำลังสร้างรหัส…" /> : 'ตั้งค่า MFA'}
              </ShadcnButton>
            </div>
          </div>
        )}

        {!enabled && setup && (
          <form
            method="post"
            className="grid content-start gap-3 rounded-xl border border-primary bg-accent/20 p-4 [&_input]:min-h-12 [&_input]:rounded-xl [&_input]:border-input [&_input]:bg-card [&_input]:px-3.5 [&_input:disabled]:cursor-wait [&_input:disabled]:opacity-[0.65] motion-reduce:[&_input]:transition-none"
            aria-busy={submission.pending || undefined}
            onSubmit={(event) => {
              event.preventDefault();
              const input = codeRef.current;
              if (!input) return;
              const code = input.value.trim();
              void submission.run(async () => {
                try {
                  if (!validTotp(code)) throw new AuthError('INVALID_TOTP');
                  await enableMfa(code);
                  session.updateProfile({ mfaEnabled: true });
                  setSetup(null);
                  setCopied(false);
                  setNotice('เปิดใช้งาน MFA เรียบร้อย');
                } catch (error) {
                  handleExpiry(error);
                  throw error;
                } finally {
                  input.value = '';
                }
              });
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <strong className="text-foreground">ขั้นตอนตั้งค่า MFA (3 ขั้นตอน)</strong>
              <span className="inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-0.5 font-medium text-muted-foreground">
                <Clock size={12} aria-hidden="true" />
                หมดอายุใน {Math.max(1, Math.round(setup.expiresIn / 60))} นาที
              </span>
            </div>

            <ol className="space-y-1.5 text-xs text-muted-foreground">
              <li>1. สแกน QR Code ด้านล่างด้วยแอป Authenticator ({setup.issuer})</li>
              <li>2. หรือคัดลอกรหัสลับ (Manual Key) เพื่อป้อนด้วยตนเอง</li>
              <li>3. กรอกรหัส 6 หลักที่ปรากฏในแอปเพื่อยืนยันการเปิดใช้งาน</li>
            </ol>

            {qrDataUrl && (
              <div className="mx-auto flex justify-center rounded-2xl border border-border bg-white p-3 shadow-xs">
                <img src={qrDataUrl} alt="QR Code สำหรับตั้งค่า MFA" width={200} height={200} />
              </div>
            )}

            <div className="rounded-xl border border-border bg-card p-3">
              <span className="block text-[0.72rem] font-semibold text-muted-foreground">
                รหัสลับ (Manual Key)
              </span>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                <code className="break-all font-mono text-xs font-bold text-foreground">
                  {setup.secret}
                </code>
                <ShadcnButton
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (typeof navigator !== 'undefined' && navigator.clipboard) {
                      void navigator.clipboard.writeText(setup.secret).then(() => setCopied(true));
                    }
                  }}
                >
                  <span className="inline-flex items-center justify-center gap-2">
                    {copied ? (
                      <Check size={15} aria-hidden="true" />
                    ) : (
                      <Copy size={15} aria-hidden="true" />
                    )}
                    <span>{copied ? 'คัดลอกรหัสลับแล้ว' : 'คัดลอกรหัสลับ'}</span>
                  </span>
                </ShadcnButton>
              </div>
            </div>

            <AuthField label="รหัส TOTP 6 หลัก">
              <ShadcnInput
                ref={codeRef}
                className="text-center font-mono text-xl font-semibold tabular-nums tracking-[0.35em]"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                disabled={submission.pending}
                maxLength={6}
                required
              />
            </AuthField>
            <AuthFeedback error={submission.error} />
            <div className="flex flex-wrap items-center gap-2">
              <ShadcnButton variant="default" type="submit" disabled={submission.pending}>
                {submission.pending ? <AuthSpinner label="กำลังยืนยัน…" /> : 'ยืนยันเปิดใช้งาน MFA'}
              </ShadcnButton>
              <ShadcnButton
                type="button"
                variant="outline"
                disabled={submission.pending}
                onClick={() => {
                  submission.clearError();
                  setCopied(false);
                  setSetup(null);
                }}
              >
                ยกเลิก
              </ShadcnButton>
            </div>
          </form>
        )}

        {enabled && !disabling && (
          <div className="rounded-xl border border-[var(--success-text)]/25 bg-[var(--success-surface)]/50 p-4">
            <p className="text-xs text-[var(--success-text)]">
              บัญชีของคุณได้รับการปกป้องด้วยการยืนยันตัวตนสองชั้น (TOTP) เรียบร้อยแล้ว
            </p>
            <div className="mt-3">
              <ShadcnButton
                type="button"
                variant="outline"
                onClick={() => {
                  setNotice(null);
                  submission.clearError();
                  setDisabling(true);
                }}
                className="border-[var(--danger-text)]/40 text-[var(--danger-text)] hover:bg-[var(--danger-surface)]"
              >
                <ShieldOff size={15} aria-hidden="true" />
                ปิดใช้งาน MFA
              </ShadcnButton>
            </div>
          </div>
        )}

        {enabled && disabling && (
          <form
            method="post"
            className="grid content-start gap-3 rounded-xl border border-[var(--danger-text)]/30 bg-[var(--danger-surface)]/35 p-4 [&_input]:min-h-12 [&_input]:rounded-xl [&_input]:border-input [&_input]:bg-card [&_input]:px-3.5 [&_input:disabled]:cursor-wait [&_input:disabled]:opacity-[0.65] motion-reduce:[&_input]:transition-none"
            onSubmit={(event) => {
              event.preventDefault();
              const passwordInput = passwordRef.current;
              const codeInput = codeRef.current;
              if (!passwordInput || !codeInput) return;
              const currentPassword = passwordInput.value;
              const code = codeInput.value.trim();
              void submission.run(async () => {
                try {
                  if (!validTotp(code)) throw new AuthError('INVALID_TOTP');
                  await disableMfa(currentPassword, code);
                  session.updateProfile({ mfaEnabled: false });
                  setDisabling(false);
                  setNotice('ปิดใช้งาน MFA เรียบร้อย');
                } catch (error) {
                  handleExpiry(error);
                  throw error;
                } finally {
                  passwordInput.value = '';
                  codeInput.value = '';
                }
              });
            }}
          >
            <AuthAlert kind="warning">
              กรุณายืนยันรหัสผ่านปัจจุบันและรหัส TOTP 6 หลักเพื่อปิดการยืนยันตัวตนสองชั้น
            </AuthAlert>
            <PasswordField
              label="รหัสผ่านปัจจุบัน"
              inputRef={passwordRef}
              autoComplete="current-password"
            />
            <AuthField label="รหัส TOTP 6 หลัก">
              <ShadcnInput
                ref={codeRef}
                className="text-center font-mono text-xl font-semibold tabular-nums tracking-[0.35em]"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                disabled={submission.pending}
                maxLength={6}
                required
              />
            </AuthField>
            <AuthFeedback error={submission.error} />
            <div className="flex flex-wrap items-center gap-2">
              <ShadcnButton variant="default" type="submit" disabled={submission.pending}>
                {submission.pending ? <AuthSpinner label="กำลังดำเนินการ…" /> : 'ยืนยันปิดใช้งาน MFA'}
              </ShadcnButton>
              <ShadcnButton
                type="button"
                variant="outline"
                disabled={submission.pending}
                onClick={() => {
                  submission.clearError();
                  setDisabling(false);
                }}
              >
                ยกเลิก
              </ShadcnButton>
            </div>
          </form>
        )}

        {!setup && !disabling && <AuthFeedback error={submission.error} />}
      </div>
    </Card>
  );
}
