'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ShadcnButton } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ShadcnInput } from '@/components/ui/input';
import { AuthLayout } from '../layouts';
import { validPassword } from './contracts';
import {
  AuthAlert,
  AuthFeedback,
  AuthField,
  AuthSpinner,
  NewPasswords,
  readPassword,
  useSubmission,
} from './forms';
import { useAuth } from './provider';

export function Recovery({ section, title }: { section: string; title: string }) {
  const auth = useAuth();
  const params = useSearchParams();
  const forgot = section === 'forgot-password';
  const activation = section === 'activate';
  const [linkToken, setLinkToken] = useState(() => params.get('token') ?? '');
  const [complete, setComplete] = useState(false);
  const submission = useSubmission();
  useEffect(() => {
    if (linkToken) window.history.replaceState(null, '', window.location.pathname);
  }, [linkToken]);

  return (
    <AuthLayout
      title={complete ? (forgot ? 'ส่งคำขอแล้ว' : 'ตั้งรหัสผ่านเรียบร้อย') : title}
      subtitle={complete ? undefined : forgot ? 'ขอลิงก์ตั้งรหัสผ่านใหม่' : 'กำหนดรหัสผ่านสำหรับบัญชีของคุณ'}
    >
      {complete ? (
        <AuthAlert kind="success">
          {forgot ? 'หากอีเมลนี้มีบัญชีอยู่ ระบบจะส่งขั้นตอนถัดไป' : 'ตั้งรหัสผ่านเรียบร้อย กรุณาเข้าสู่ระบบ'}
        </AuthAlert>
      ) : (
        <Card className="rounded-2xl border-border/90 bg-card p-0 shadow-md">
          <CardContent className="p-5 sm:p-6">
            <form
              method="post"
              className="grid content-start gap-4 [&_input]:min-h-12 [&_input]:rounded-xl [&_input]:border-input [&_input]:bg-card [&_input]:px-3.5 [&_input:disabled]:cursor-wait [&_input:disabled]:opacity-[0.65] motion-reduce:[&_input]:transition-none"
              aria-busy={submission.pending || undefined}
              onSubmit={(event) => {
                event.preventDefault();
                const form = event.currentTarget;
                const fields = new FormData(form);
                void submission.run(async () => {
                  if (forgot) await auth.adapter.forgotPassword(String(fields.get('email') ?? ''));
                  else {
                    const password = readPassword(fields, validPassword);
                    await auth.adapter.redeem(
                      activation ? 'activate' : 'reset',
                      linkToken || String(fields.get('token') ?? ''),
                      password,
                    );
                    setLinkToken('');
                    auth.invalidate();
                  }
                  form.reset();
                  setComplete(true);
                });
              }}
            >
              {forgot ? (
                <div className="grid gap-1.5">
                  <AuthField label="อีเมลบัญชี">
                    <ShadcnInput
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder="name@example.com"
                      disabled={submission.pending}
                      required
                      maxLength={255}
                    />
                  </AuthField>
                  <p className="text-xs text-muted-foreground">ระบบจะไม่เปิดเผยว่ามีบัญชีหรือไม่</p>
                </div>
              ) : (
                <>
                  {!linkToken && (
                    <AuthField label="รหัสจากลิงก์">
                      <ShadcnInput
                        name="token"
                        autoComplete="off"
                        placeholder="วางรหัสที่ได้รับจากอีเมล"
                        disabled={submission.pending}
                        required
                        maxLength={256}
                      />
                    </AuthField>
                  )}
                  <NewPasswords disabled={submission.pending} />
                </>
              )}
              <AuthFeedback error={submission.error} />
              {submission.error?.code === 'LINK_INVALID' && !activation && (
                <ShadcnButton asChild variant="outline" className="min-h-12 w-full">
                  <Link href="/forgot-password">ขอลิงก์ใหม่</Link>
                </ShadcnButton>
              )}
              <ShadcnButton
                variant="default"
                type="submit"
                className="min-h-12 w-full"
                disabled={submission.pending}
              >
                {submission.pending ? (
                  <AuthSpinner
                    label={
                      forgot ? 'กำลังส่งคำขอ…' : activation ? 'กำลังเปิดใช้งานบัญชี…' : 'กำลังตั้งรหัสผ่านใหม่…'
                    }
                  />
                ) : forgot ? (
                  'ส่งคำขอ'
                ) : activation ? (
                  'เปิดใช้งานบัญชี'
                ) : (
                  'ตั้งรหัสผ่านใหม่'
                )}
              </ShadcnButton>
            </form>
          </CardContent>
        </Card>
      )}
      <ShadcnButton asChild variant="outline" className="min-h-12">
        <Link href="/login">กลับเข้าสู่ระบบ</Link>
      </ShadcnButton>
    </AuthLayout>
  );
}
