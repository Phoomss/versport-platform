'use client';

import { useEffect, useState } from 'react';
import { Wifi } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Notice } from './ui';

export function useScorekeeperOnline() {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    update();
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    return () => {
      window.removeEventListener('online', update);
      window.removeEventListener('offline', update);
    };
  }, []);
  return online;
}

export function ScorekeeperConnection({
  online,
  hasDraft = false,
}: {
  online: boolean;
  hasDraft?: boolean;
}) {
  return online ? (
    <p className="flex items-center gap-2 text-sm text-muted-foreground">
      <Wifi size={16} aria-hidden="true" /> เชื่อมต่ออินเทอร์เน็ต
    </p>
  ) : (
    <Notice kind="warning">
      {hasDraft
        ? 'ออฟไลน์ · ร่างยังอยู่ในหน้านี้ กรุณาเชื่อมต่อก่อนบันทึกหรือส่งผล อย่าปิดหน้านี้'
        : 'ออฟไลน์ · ดูข้อมูลที่โหลดแล้วได้ กรุณาเชื่อมต่อก่อนรีเฟรชหรือบันทึกคะแนน'}
    </Notice>
  );
}

export function ScorekeeperNetworkBadge() {
  const online = useScorekeeperOnline();
  return (
    <Badge variant={online ? 'live' : 'warning'} className="gap-1.5 py-1">
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {online ? 'ออนไลน์ (เชื่อมต่ออินเทอร์เน็ต)' : 'ออฟไลน์'}
    </Badge>
  );
}
