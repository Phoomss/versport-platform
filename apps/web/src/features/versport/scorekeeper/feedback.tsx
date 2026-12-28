'use client';

import { AlertCircle, ClipboardList, LockKeyhole } from 'lucide-react';
import Link from 'next/link';
import { ShadcnButton } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ShadcnSkeleton as Skeleton } from '@/components/ui/skeleton';
import { AdapterError } from '../contracts';
import { ThemeScope } from '../theme-scope';
import { Brand, ErrorNotice } from '../ui';

export function ScorekeeperFeedback({
  loading = false,
  error,
  retry,
  retrying = false,
  back,
  retryLabel = 'ลองอีกครั้ง',
}: {
  loading?: boolean;
  error?: unknown;
  retry?: () => void;
  retrying?: boolean;
  back?: string;
  retryLabel?: string;
}) {
  const denied =
    error instanceof AdapterError && ['FORBIDDEN', 'UNAUTHENTICATED'].includes(error.code);
  return (
    <ThemeScope
      theme={{ preset: 'Athletic', mode: 'light' }}
      className="min-h-dvh bg-background font-sans text-foreground"
    >
      <main
        id="main-content"
        className="mx-auto grid min-h-dvh w-full min-w-0 max-w-3xl content-start gap-6 p-4 [overflow-wrap:anywhere] sm:p-8 [&>*]:min-w-0"
      >
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Brand />
          <ShadcnButton asChild variant="outline">
            <Link href="/me/workspaces">ศูนย์รวมพื้นที่ทำงาน</Link>
          </ShadcnButton>
        </header>
        <Card
          className="grid min-w-0 justify-items-center gap-5 p-4 text-center sm:p-10 [&>*]:min-w-0"
          aria-busy={loading || retrying}
        >
          {loading ? (
            <ClipboardList className="size-12 text-muted-foreground" aria-hidden="true" />
          ) : denied ? (
            <LockKeyhole className="size-12 text-muted-foreground" aria-hidden="true" />
          ) : (
            <AlertCircle className="size-12 text-muted-foreground" aria-hidden="true" />
          )}
          <h1 className="text-2xl font-bold">
            {loading
              ? 'กำลังโหลดแมตช์ที่ได้รับมอบหมาย'
              : denied
                ? 'ตรวจสอบสิทธิ์บันทึกคะแนน'
                : 'ยังเปิดแมตช์ไม่ได้'}
          </h1>
          {loading ? (
            <div className="grid w-full max-w-md gap-3" role="status">
              <span className="sr-only">กำลังโหลดข้อมูลการแข่งขัน</span>
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : (
            <>
              <div className="w-full text-start">
                <ErrorNotice error={error} />
              </div>
              <div className="grid w-full gap-3 sm:grid-cols-2">
                {retry && (
                  <ShadcnButton type="button" variant="default" disabled={retrying} onClick={retry}>
                    {retrying ? 'กำลังตรวจสอบ…' : retryLabel}
                  </ShadcnButton>
                )}
                {error instanceof AdapterError && error.code === 'UNAUTHENTICATED' ? (
                  <ShadcnButton asChild variant="outline">
                    <Link href="/login">เข้าสู่ระบบ</Link>
                  </ShadcnButton>
                ) : back ? (
                  <ShadcnButton asChild variant="outline">
                    <Link href={back}>กลับแมตช์ที่ได้รับมอบหมาย</Link>
                  </ShadcnButton>
                ) : (
                  <ShadcnButton asChild variant="outline">
                    <Link href="/me/workspaces">กลับศูนย์รวมพื้นที่ทำงาน</Link>
                  </ShadcnButton>
                )}
              </div>
            </>
          )}
        </Card>
      </main>
    </ThemeScope>
  );
}
