'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import type { Session, VersportAdapter, Workspace } from './contracts';
import { AuthLayout } from './layouts';
import { Input } from './primitives';
import { eventPath, type ScreenRoute } from './routes';
import { Action, Empty, ErrorNotice, Field, Notice, RecordLink } from './ui';

interface AuthFields {
  email: string;
  password: string;
  currentPassword: string;
  token: string;
}
function workspacePath(workspace: Workspace) {
  return workspace.audience === 'super-admin'
    ? '/super-admin/events'
    : eventPath(workspace.slug, `/${workspace.audience}`);
}

export function AuthScreen({
  route,
  adapter,
  session,
  refresh,
}: {
  route: ScreenRoute;
  adapter: VersportAdapter;
  session?: Session | null;
  refresh: () => Promise<void>;
}) {
  const { section } = route;
  const router = useRouter();
  const params = useSearchParams();
  const { register, handleSubmit, reset } = useForm<AuthFields>({
    defaultValues: { token: params.get('token') ?? '' },
  });
  const signIn = section === 'login';
  const forgot = section === 'forgot-password';
  const account = section === 'account';
  const workspace = section === 'workspace';
  const change = account && !!session;
  const submission = useMutation({
    mutationFn: async (fields: AuthFields) => {
      if (signIn) {
        await adapter.signIn(fields.email, fields.password);
        await refresh();
        router.push('/workspace');
      } else {
        const action = change
          ? 'change-password'
          : forgot
            ? 'forgot-password'
            : section === 'activate'
              ? 'activate'
              : 'reset-password';
        await adapter.recover(action, fields);
        await refresh();
        reset();
        if (change) router.push('/login');
      }
    },
    retry: false,
  });
  const logout = useMutation({
    mutationFn: async () => {
      await adapter.signOut();
      await refresh();
      router.push('/login');
    },
  });
  return (
    <AuthLayout title={route.title}>
      {(account || workspace) && !session ? (
        <div className="vs-stack">
          <Notice kind="warning">กรุณาเข้าสู่ระบบก่อนเปิดพื้นที่นี้</Notice>
          <Action href="/login" primary>
            เข้าสู่ระบบ
          </Action>
        </div>
      ) : null}
      {workspace && session && (
        <div className="vs-stack">
          {session.workspaces.length ? (
            session.workspaces.map((item) => (
              <RecordLink
                key={workspacePath(item)}
                href={workspacePath(item)}
                title={item.label}
                description={item.slug}
              />
            ))
          ) : (
            <Empty>ยังไม่มีพื้นที่ทำงานที่ได้รับมอบหมาย</Empty>
          )}
          <Action href="/account">บัญชีของฉัน</Action>
        </div>
      )}
      {change && (
        <section className="vs-card vs-stack">
          <h2>{session.name}</h2>
          <p>{session.email}</p>
          <Action href="/workspace">เลือกพื้นที่ทำงาน</Action>
          <button className="vs-button" onClick={() => logout.mutate()} disabled={logout.isPending}>
            ออกจากระบบ
          </button>
          {logout.isError && <ErrorNotice error={logout.error} />}
        </section>
      )}
      {((!account && !workspace) || change) && (
        <form
          className="vs-card vs-stack"
          onSubmit={handleSubmit((fields) => submission.mutate(fields))}
        >
          {change && <h2>เปลี่ยนรหัสผ่าน</h2>}
          {signIn && (
            <Notice>
              บัญชีตัวอย่าง <code>demo@example.test</code> · รหัสผ่าน <code>versport-demo</code>
            </Notice>
          )}
          {(signIn || forgot) && (
            <Field label="อีเมล">
              <Input type="email" autoComplete="email" required {...register('email')} />
            </Field>
          )}
          {change && (
            <Field label="รหัสผ่านปัจจุบัน">
              <Input
                type="password"
                autoComplete="current-password"
                required
                {...register('currentPassword')}
              />
            </Field>
          )}
          {!signIn && !forgot && !change && (
            <Field label="รหัสจากลิงก์ (ตัวอย่าง demo-token)">
              <Input required {...register('token')} />
            </Field>
          )}
          {!forgot && <PasswordField signIn={signIn} input={register('password')} />}
          {submission.isError && <ErrorNotice error={submission.error} />}
          {submission.isSuccess && !signIn && (
            <Notice kind="success">
              {forgot ? 'หากอีเมลนี้มีบัญชีอยู่ ระบบจะส่งขั้นตอนถัดไป' : 'บันทึกในโหมดตัวอย่างแล้ว'}
            </Notice>
          )}
          <button className="vs-button vs-primary" disabled={submission.isPending}>
            {submission.isPending
              ? 'กำลังดำเนินการ…'
              : signIn
                ? 'เข้าสู่ระบบ'
                : forgot
                  ? 'ขอลิงก์ตั้งรหัสใหม่'
                  : 'บันทึก'}
          </button>
          {signIn ? (
            <div className="vs-actions">
              <Action href="/forgot-password">ลืมรหัสผ่าน</Action>
              <Action href="/activate">เปิดใช้งานบัญชี</Action>
            </div>
          ) : (
            !change && <Action href="/login">กลับหน้าเข้าสู่ระบบ</Action>
          )}
        </form>
      )}
    </AuthLayout>
  );
}

function PasswordField({
  signIn,
  input,
}: {
  signIn: boolean;
  input: ReturnType<ReturnType<typeof useForm<AuthFields>>['register']>;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="vs-stack">
      <Field label={signIn ? 'รหัสผ่าน' : 'รหัสผ่านใหม่ (อย่างน้อย 10 ตัวอักษร)'}>
        <Input
          type={show ? 'text' : 'password'}
          autoComplete={signIn ? 'current-password' : 'new-password'}
          minLength={signIn ? undefined : 10}
          required
          {...input}
        />
      </Field>
      <button
        className="vs-button"
        type="button"
        aria-pressed={show}
        onClick={() => setShow(!show)}
      >
        {show ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
      </button>
    </div>
  );
}
