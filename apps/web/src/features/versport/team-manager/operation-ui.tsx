'use client';

import type { ReactNode } from 'react';
import type { QueryKey } from '@tanstack/react-query';
import { ApiError } from '../../../lib/api-http';
import type { AuthorizedRequestFn } from '../auth/real-adapter';
import { Button, Dialog } from '../primitives';
import { ErrorNotice, Notice } from '../ui';

export type TeamScope = {
  slug: string;
  eventId: string;
  teamId: string;
  key: QueryKey;
  request: AuthorizedRequestFn;
  readOnly: boolean;
  registrationClosed: boolean;
};
export const dialogClass =
  'max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] !animate-none [overflow-wrap:anywhere] [&>*]:min-w-0 [&>div:first-child]:pr-12';
export const formActions = 'grid min-w-0 gap-2 sm:flex sm:flex-wrap';

export function TeamError({ error }: { error: Error }) {
  if (error instanceof ApiError) {
    const code = error.failure.backend?.code;
    if (code === 'DISPUTE_WINDOW_EXPIRED') return <Notice kind="error">หมดเวลายื่นคัดค้านผลแล้ว</Notice>;
    if (error.status === 403 && error.failure.backend) {
      return <Notice kind="error">{error.failure.backend.message}</Notice>;
    }
    if (error.failure.uncertainMutation) {
      return (
        <Notice kind="error">
          ยังยืนยันผลการบันทึกไม่ได้ กรุณาปิดฟอร์มและอัปเดตรายการเพื่อตรวจสอบก่อนส่งอีกครั้ง
        </Notice>
      );
    }
  }
  return <ErrorNotice error={error} />;
}

export function ReadState({
  query,
  children,
}: {
  query: { isPending: boolean; error: Error | null; refetch(): Promise<unknown> };
  children: ReactNode;
}) {
  if (query.isPending) return <Notice>กำลังโหลดข้อมูล…</Notice>;
  if (query.error)
    return (
      <div className="grid gap-2">
        <TeamError error={query.error} />
        <Button className="justify-self-start" onClick={() => void query.refetch()}>
          ลองอีกครั้ง
        </Button>
      </div>
    );
  return <>{children}</>;
}

export function TeamDialog({
  title,
  pending = false,
  close,
  children,
}: {
  title: string;
  pending?: boolean;
  close(): void;
  children: ReactNode;
}) {
  return (
    <Dialog title={title} closeDisabled={pending} onClose={close} className={dialogClass}>
      {children}
    </Dialog>
  );
}

export function privateDownloadUrl(raw: string) {
  try {
    const url = new URL(raw);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}
