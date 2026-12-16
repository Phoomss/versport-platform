'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { AuthLayout } from '../layouts';
import { Button, Input } from '../primitives';
import { Action, Field, Notice } from '../ui';
import { validPassword } from './contracts';
import { AuthFeedback, AuthSpinner, NewPasswords, readPassword, useSubmission } from './forms';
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
        <Notice kind="success">
          {forgot ? 'หากอีเมลนี้มีบัญชีอยู่ ระบบจะส่งขั้นตอนถัดไป' : 'ตั้งรหัสผ่านเรียบร้อย กรุณาเข้าสู่ระบบ'}
        </Notice>
      ) : (
        <Card className="vs-auth-card rounded-2xl border border-border bg-card p-0 border-border/90 shadow-md">
          <CardContent className="p-5 sm:p-6">
            <form
              method="post"
              className="vs-stack vs-auth-form [&_input]:min-h-12 [&_input]:rounded-xl [&_input]:border-input [&_input]:bg-card [&_input]:px-3.5 [&_input:disabled]:cursor-wait [&_input:disabled]:opacity-[0.65] motion-reduce:[&_input]:transition-none gap-4"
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
                  <Field label="อีเมลบัญชี">
                    <Input
                      type="email"
                      name="email"
                      autoComplete="email"
                      placeholder="name@example.com"
                      disabled={submission.pending}
                      required
                      maxLength={255}
                    />
                  </Field>
                  <p className="text-xs text-muted-foreground">ระบบจะไม่เปิดเผยว่ามีบัญชีหรือไม่</p>
                </div>
              ) : (
                <>
                  {!linkToken && (
                    <Field label="รหัสจากลิงก์">
                      <Input
                        name="token"
                        autoComplete="off"
                        placeholder="วางรหัสที่ได้รับจากอีเมล"
                        disabled={submission.pending}
                        required
                        maxLength={256}
                      />
                    </Field>
                  )}
                  <NewPasswords disabled={submission.pending} />
                </>
              )}
              <AuthFeedback error={submission.error} />
              {submission.error?.code === 'LINK_INVALID' && !activation && (
                <Action href="/forgot-password">ขอลิงก์ใหม่</Action>
              )}
              <Button primary type="submit" className="w-full" disabled={submission.pending}>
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
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
      <Action href="/login">กลับเข้าสู่ระบบ</Action>
    </AuthLayout>
  );
}
