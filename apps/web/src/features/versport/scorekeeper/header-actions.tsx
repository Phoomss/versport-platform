'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { ChevronDown, RefreshCw, UserRound } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { ShadcnButton } from '@/components/ui/button';
import { useAuth } from '../auth/provider';
import { useScorekeeperOnline } from '../scorekeeper-status';
import { Action } from '../ui';

export function ScorekeeperRefreshButton({
  onRefresh,
  refreshing = false,
}: {
  onRefresh: () => void;
  refreshing?: boolean;
}) {
  const online = useScorekeeperOnline();
  return (
    <ShadcnButton className="min-h-11 text-sm" disabled={refreshing || !online} onClick={onRefresh}>
      <RefreshCw
        size={16}
        className={refreshing ? 'animate-spin motion-reduce:animate-none' : ''}
        aria-hidden="true"
      />
      {refreshing ? 'กำลังรีเฟรช…' : 'รีเฟรชข้อมูล'}
    </ShadcnButton>
  );
}

export function ScorekeeperAccountMenu({ actions }: { actions: ReactNode }) {
  const { profile } = useAuth();
  const details = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (
        details.current &&
        event.target instanceof Node &&
        !details.current.contains(event.target)
      )
        details.current.open = false;
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);
  return (
    <details
      ref={details}
      className="group relative min-w-0 max-w-full"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && details.current?.open) {
          details.current.open = false;
          details.current.querySelector('summary')?.focus();
        }
      }}
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-xl border bg-card px-3 py-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-muted">
          <UserRound size={15} aria-hidden="true" />
        </span>
        <span className="min-w-0 max-w-48 truncate">
          {profile?.name ?? 'บัญชีของฉัน'} · ผู้บันทึกคะแนน
        </span>
        <ChevronDown
          size={14}
          className="shrink-0 transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <Card
        role="group"
        className="absolute right-0 top-full z-30 mt-2 grid w-64 max-w-[calc(100vw-2rem)] gap-2 p-3 shadow-lg"
        aria-label="เมนูบัญชีผู้บันทึกคะแนน"
      >
        <p className="break-words px-2 py-1 text-sm text-muted-foreground">
          {profile?.name ?? 'บัญชีของฉัน'}
        </p>
        <Action href="/me/account">บัญชีของฉัน</Action>
        {actions}
      </Card>
    </details>
  );
}
