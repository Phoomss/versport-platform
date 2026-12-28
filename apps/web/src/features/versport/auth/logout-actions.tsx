'use client';

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { ShadcnButton } from '@/components/ui/button';
import {
  ShadcnDialog,
  ShadcnDialogClose,
  ShadcnDialogContent,
  ShadcnDialogDescription,
  ShadcnDialogTitle,
} from '@/components/ui/dialog';
import { AuthSpinner } from './forms';
import { usePlatformAppearance } from './platform-layout';
import { useAuth } from './provider';

export function LogoutActions({
  allDevices,
  onRequestLogout,
}: {
  allDevices?: boolean;
  onRequestLogout?: (proceed: () => void, all: boolean, trigger: HTMLButtonElement) => void;
}) {
  const { logout } = useAuth();
  const router = useRouter();
  const [pending, setPending] = useState<'current' | 'all' | null>(null);

  function perform(all: boolean) {
    if (pending) return;
    setPending(all ? 'all' : 'current');
    void logout(all).then(
      () => router.replace('/login'),
      () => router.replace('/login?logout=unconfirmed'),
    );
  }
  function end(all: boolean, trigger: HTMLButtonElement) {
    if (onRequestLogout) onRequestLogout(() => perform(all), all, trigger);
    else perform(all);
  }

  return (
    <>
      <ShadcnButton
        type="button"
        variant="outline"
        disabled={pending !== null}
        onClick={(event) => end(false, event.currentTarget)}
      >
        <LogOut size={15} aria-hidden="true" />
        {pending === 'current' ? <AuthSpinner label="กำลังออกจากระบบ…" /> : 'ออกจากระบบ'}
      </ShadcnButton>
      {allDevices && (
        <ShadcnButton
          type="button"
          variant="outline"
          disabled={pending !== null}
          onClick={(event) => end(true, event.currentTarget)}
          className="border-[var(--danger-text)] text-[var(--danger-text)] hover:bg-[var(--danger-surface)]"
        >
          {pending === 'all' ? <AuthSpinner label="กำลังออกจากระบบทุกอุปกรณ์…" /> : 'ออกจากระบบทุกอุปกรณ์'}
        </ShadcnButton>
      )}
    </>
  );
}

export function ConfirmedLogoutActions({ allDevices }: { allDevices?: boolean }) {
  const appearance = usePlatformAppearance();
  const [confirmation, setConfirmation] = useState<{ proceed: () => void; all: boolean }>();
  const logoutTrigger = useRef<HTMLButtonElement | null>(null);

  return (
    <>
      <LogoutActions
        allDevices={allDevices}
        onRequestLogout={(proceed, all, trigger) => {
          logoutTrigger.current = trigger;
          setConfirmation({ proceed, all });
        }}
      />
      <ShadcnDialog
        open={Boolean(confirmation)}
        onOpenChange={(open) => {
          if (!open) setConfirmation(undefined);
        }}
      >
        <ShadcnDialogContent
          data-versport-theme={appearance === 'dark' ? 'Athletic / Dark' : 'Athletic / Light'}
          data-platform-appearance={appearance}
          className="bg-popover motion-reduce:animate-none"
          hideClose
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            logoutTrigger.current?.focus();
          }}
        >
          <ShadcnDialogTitle>
            {confirmation?.all ? 'ออกจากระบบทุกอุปกรณ์' : 'ออกจากระบบ'}
          </ShadcnDialogTitle>
          <ShadcnDialogDescription>
            {confirmation?.all
              ? 'เซสชันทั้งหมดของบัญชีนี้จะสิ้นสุด และคุณจะต้องเข้าสู่ระบบใหม่ในแต่ละอุปกรณ์'
              : 'คุณจะต้องเข้าสู่ระบบอีกครั้งเพื่อเปิดพื้นที่ทำงานบนอุปกรณ์นี้'}
          </ShadcnDialogDescription>
          <div className="flex flex-wrap justify-end gap-2">
            <ShadcnDialogClose asChild>
              <ShadcnButton type="button" variant="outline">
                ยกเลิก
              </ShadcnButton>
            </ShadcnDialogClose>
            <ShadcnButton
              type="button"
              variant="default"
              onClick={() => {
                confirmation?.proceed();
                setConfirmation(undefined);
              }}
            >
              ยืนยันการออกจากระบบ
            </ShadcnButton>
          </div>
        </ShadcnDialogContent>
      </ShadcnDialog>
    </>
  );
}
