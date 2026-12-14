'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Check, Copy, ShieldCheck, UserPen } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Session } from '../contracts';
import { Button, Input } from '../primitives';
import { Field, Notice } from '../ui';
import { AuthError, validTotp, type MfaSetup } from './contracts';
import { AuthFeedback, AuthSpinner, PasswordField, useSubmission } from './forms';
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
    <Card aria-label="ชื่อแสดงผล">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserPen size={18} aria-hidden="true" className="text-accent-foreground" />
          ชื่อแสดงผล
        </CardTitle>
        <CardDescription>ชื่อ-นามสกุลที่จะแสดงในหน้าจัดการและบันทึกประวัติการทำงาน</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {saved && <Notice kind="success">บันทึกชื่อแสดงผลเรียบร้อย</Notice>}
        {!editing ? (
          <Button
            onClick={() => {
              setSaved(false);
              submission.clearError();
              setEditing(true);
            }}
          >
            แก้ไขชื่อแสดงผล
          </Button>
        ) : (
          <form
            method="post"
            className="vs-stack vs-auth-form gap-3"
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
            <Field label="ชื่อ-นามสกุล">
              <Input
                ref={nameRef}
                defaultValue={profile.name}
                autoComplete="name"
                required
                maxLength={255}
              />
            </Field>
            <AuthFeedback error={submission.error} />
            <div className="flex flex-wrap items-center gap-2">
              <Button primary type="submit" disabled={submission.pending}>
                {submission.pending ? <AuthSpinner label="กำลังบันทึก…" /> : 'บันทึกชื่อ'}
              </Button>
              <Button
                disabled={submission.pending}
                onClick={() => {
                  submission.clearError();
                  setEditing(false);
                }}
              >
                ยกเลิก
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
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
    <Card aria-label="การยืนยันตัวตนสองชั้น">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck size={18} aria-hidden="true" className="text-accent-foreground" />
            การยืนยันตัวตนสองชั้น (MFA)
          </CardTitle>
          <Badge variant={enabled ? 'live' : 'neutral'}>
            {enabled ? 'เปิดใช้งานแล้ว' : 'ยังไม่เปิด'}
          </Badge>
        </div>
        <CardDescription>
          สถานะปัจจุบัน: {enabled ? 'เปิดใช้งานแล้ว (TOTP)' : 'ยังไม่เปิดใช้งาน'}
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {notice && <Notice kind="success">{notice}</Notice>}

      {!enabled && !setup && (
        <Button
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
        </Button>
      )}

      {!enabled && setup && (
        <form
          method="post"
          className="vs-stack vs-auth-form"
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
          <p className="vs-auth-help">
            สแกน QR Code ด้วยแอป Authenticator (เช่น Google Authenticator หรือ Authy) หรือป้อนรหัสลับด้านล่าง
          </p>
          {qrDataUrl && (
            <div className="vs-auth-qr">
              <img src={qrDataUrl} alt="QR Code สำหรับตั้งค่า MFA" width={200} height={200} />
            </div>
          )}
          <div className="vs-auth-secret">
            <span className="vs-auth-help">รหัสลับ (Manual Key)</span>
            <code>{setup.secret}</code>
            <Button
              onClick={() => {
                if (typeof navigator !== 'undefined' && navigator.clipboard) {
                  void navigator.clipboard.writeText(setup.secret).then(() => setCopied(true));
                }
              }}
            >
              <span className="vs-auth-spinner-wrap">
                {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
                <span>{copied ? 'คัดลอกรหัสลับแล้ว' : 'คัดลอกรหัสลับ'}</span>
              </span>
            </Button>
          </div>
          <Field label="รหัส TOTP 6 หลัก">
            <Input
              ref={codeRef}
              className="vs-auth-totp-input"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              disabled={submission.pending}
              maxLength={6}
              required
            />
          </Field>
          <AuthFeedback error={submission.error} />
          <div className="vs-auth-actions">
            <Button primary type="submit" disabled={submission.pending}>
              {submission.pending ? (
                <AuthSpinner label="กำลังยืนยัน…" />
              ) : (
                'ยืนยันเปิดใช้งาน MFA'
              )}
            </Button>
            <Button
              disabled={submission.pending}
              onClick={() => {
                submission.clearError();
                setCopied(false);
                setSetup(null);
              }}
            >
              ยกเลิก
            </Button>
          </div>
        </form>
      )}

      {enabled && !disabling && (
        <Button
          onClick={() => {
            setNotice(null);
            submission.clearError();
            setDisabling(true);
          }}
        >
          ปิดใช้งาน MFA
        </Button>
      )}

      {enabled && disabling && (
        <form
          method="post"
          className="vs-stack vs-auth-form"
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
          <PasswordField
            label="รหัสผ่านปัจจุบัน"
            inputRef={passwordRef}
            autoComplete="current-password"
          />
          <Field label="รหัส TOTP 6 หลัก">
            <Input
              ref={codeRef}
              className="vs-auth-totp-input"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              disabled={submission.pending}
              maxLength={6}
              required
            />
          </Field>
          <AuthFeedback error={submission.error} />
          <div className="vs-auth-actions">
            <Button primary type="submit" disabled={submission.pending}>
              {submission.pending ? (
                <AuthSpinner label="กำลังดำเนินการ…" />
              ) : (
                'ยืนยันปิดใช้งาน MFA'
              )}
            </Button>
            <Button
              disabled={submission.pending}
              onClick={() => {
                submission.clearError();
                setDisabling(false);
              }}
            >
              ยกเลิก
            </Button>
          </div>
        </form>
      )}

      {!setup && !disabling && <AuthFeedback error={submission.error} />}
      </CardContent>
    </Card>
  );
}
