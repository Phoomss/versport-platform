'use client';

import type { QueryKey } from '@tanstack/react-query';
import { AlertTriangle, CheckCircle2, Info, RefreshCw } from 'lucide-react';
import { cloneElement, useId, useRef, type ReactElement, type ReactNode } from 'react';
import { ShadcnAlert } from '@/components/ui/alert';
import { ShadcnButton } from '@/components/ui/button';
import {
  ShadcnDialog,
  ShadcnDialogContent,
  ShadcnDialogHeader,
  ShadcnDialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ShadcnSkeleton } from '@/components/ui/skeleton';
import { ApiError } from '../../../lib/api-http';
import type { AuthorizedRequestFn } from '../auth/real-adapter';

export type TeamOperationTab = 'athletes' | 'rosters' | 'disputes' | 'certificates';

export type TeamOperationalSummary = {
  athletesTotal: number;
  athletesVerified: number;
  athletesNeedsFix: number;
  athletesPending: number;
  athletesActiveEid: number;
  disputesOpen: number;
  disputesTotal: number;
  certificatesReady: number;
  certificatesTotal: number;
  loading: boolean;
};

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
  'max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-xl !animate-none p-4 [overflow-wrap:anywhere] sm:p-6 [&>*]:min-w-0 [&>div:first-child]:pr-12';
export const formActions = 'grid min-w-0 gap-2 pt-1 sm:flex sm:flex-wrap';
export const checkboxClass =
  'h-5 w-5 shrink-0 cursor-pointer rounded border border-input accent-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

export function TeamAlert({
  children,
  variant = 'neutral',
}: {
  children: ReactNode;
  variant?: 'neutral' | 'error' | 'warning' | 'success';
}) {
  return (
    <ShadcnAlert variant={variant} role={variant === 'error' ? 'alert' : 'status'}>
      {variant === 'error' || variant === 'warning' ? (
        <AlertTriangle size={18} aria-hidden="true" />
      ) : variant === 'success' ? (
        <CheckCircle2 size={18} aria-hidden="true" />
      ) : (
        <Info size={18} aria-hidden="true" />
      )}
      <div className="min-w-0 flex-1">{children}</div>
    </ShadcnAlert>
  );
}

export function TeamField({
  label,
  children,
  error,
}: {
  label: string;
  children: ReactElement<{ id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }>;
  error?: string;
}) {
  const generated = useId();
  const id = children.props.id ?? generated;
  const errorId = `${id}-error`;
  return (
    <div className="grid min-w-0 content-start gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {cloneElement(
        children,
        error
          ? {
              id,
              'aria-invalid': true,
              'aria-describedby': [children.props['aria-describedby'], errorId]
                .filter(Boolean)
                .join(' '),
            }
          : { id },
      )}
      {error && (
        <small id={errorId} className="text-xs font-medium text-destructive-foreground">
          {error}
        </small>
      )}
    </div>
  );
}

export function TeamError({ error }: { error: unknown }) {
  if (error instanceof ApiError) {
    const code = error.failure.backend?.code;
    if (code === 'DISPUTE_WINDOW_EXPIRED') {
      return (
        <TeamAlert variant="error">
          หมดเวลายื่นคัดค้านผลแล้ว (ต้องยื่นภายใน 30 นาทีหลังรับรองผล)
        </TeamAlert>
      );
    }
    if (error.status === 403 && error.failure.backend) {
      return <TeamAlert variant="error">{error.failure.backend.message}</TeamAlert>;
    }
    if (error.failure.uncertainMutation) {
      return (
        <TeamAlert variant="error">
          ยังยืนยันผลการบันทึกไม่ได้ กรุณาปิดฟอร์มและอัปเดตรายการเพื่อตรวจสอบก่อนส่งอีกครั้ง
        </TeamAlert>
      );
    }
  }
  return (
    <TeamAlert variant="error">
      {error instanceof Error ? error.message : 'เกิดข้อผิดพลาด กรุณาลองอีกครั้ง'}
    </TeamAlert>
  );
}

export function TeamSkeleton({ label = 'กำลังโหลดข้อมูล…' }: { label?: string }) {
  return (
    <div
      role="status"
      className="grid gap-3 rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground"
    >
      <ShadcnSkeleton className="h-5 w-44 rounded-md" aria-hidden="true" />
      <ShadcnSkeleton className="h-14 w-full rounded-xl" aria-hidden="true" />
      <ShadcnSkeleton className="h-14 w-full rounded-xl" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function ReadState({
  query,
  children,
}: {
  query: { isPending: boolean; error: Error | null; refetch(): Promise<unknown> };
  children: ReactNode;
}) {
  if (query.isPending) return <TeamSkeleton />;
  if (query.error)
    return (
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-5">
        <TeamError error={query.error} />
        <ShadcnButton
          type="button"
          variant="outline"
          className="justify-self-start"
          onClick={() => void query.refetch()}
        >
          <RefreshCw size={15} aria-hidden="true" />
          ลองอีกครั้ง
        </ShadcnButton>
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
  const returnFocus = useRef<HTMLElement | null>(null);
  return (
    <ShadcnDialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) close();
      }}
    >
      <ShadcnDialogContent
        className={dialogClass}
        closeDisabled={pending}
        closeLabel="ปิด"
        aria-describedby={undefined}
        onOpenAutoFocus={() => {
          returnFocus.current =
            document.activeElement instanceof HTMLElement ? document.activeElement : null;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (returnFocus.current?.isConnected) {
            returnFocus.current.focus();
          }
        }}
        onEscapeKeyDown={(event) => {
          if (pending) event.preventDefault();
        }}
        onPointerDownOutside={(event) => {
          if (pending) event.preventDefault();
        }}
      >
        <ShadcnDialogHeader>
          <ShadcnDialogTitle>{title}</ShadcnDialogTitle>
        </ShadcnDialogHeader>
        <div className="grid gap-3">{children}</div>
      </ShadcnDialogContent>
    </ShadcnDialog>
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
