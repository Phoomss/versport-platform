'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { Button } from '../primitives';
import { Notice } from '../ui';

export function QrCamera({ onScan }: { onScan: (value: string) => void }) {
  const id = 'reader-' + useId().replaceAll(':', '');
  const [active, setActive] = useState(false);
  const [error, setError] = useState('');
  const handler = useRef(onScan);
  useEffect(() => {
    handler.current = onScan;
  });
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    let detected = false;
    const hide = () => {
      if (document.hidden) setActive(false);
    };
    document.addEventListener('visibilitychange', hide);
    const start = async () => {
      const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import('html5-qrcode');
      if (cancelled) return;
      const scanner = new Html5Qrcode(id, {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        verbose: false,
      });
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 8 },
        (result) => {
          if (cancelled || detected) return;
          detected = true;
          setActive(false);
          const value = result.trim();
          if (value.length < 10 || value.length > 2048) setError('อ่านรหัส E-ID ไม่ได้ กรุณาสแกนอีกครั้ง');
          else handler.current(value);
        },
        () => {},
      );
      return scanner;
    };
    const started = start().catch(() => {
      if (!cancelled) {
        setActive(false);
        setError('เปิดกล้องไม่ได้ กรุณาใช้ HTTPS และอนุญาตกล้อง หรือวางรหัส E-ID ด้านล่าง');
      }
    });
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', hide);
      void started
        .then(async (scanner) => {
          if (scanner?.isScanning) await scanner.stop();
        })
        .catch(() => {});
    };
  }, [active, id]);
  return (
    <div className="grid gap-2">
      <Button
        className="min-h-11"
        onClick={() => {
          setError('');
          setActive(!active);
        }}
      >
        <Camera size={18} aria-hidden="true" />
        {active ? 'ปิดกล้อง' : 'เปิดกล้องสแกน QR'}
      </Button>
      {active && <p role="status">วาง QR บัตร E-ID ไว้กลางภาพ แล้วตรวจสอบชื่อก่อนยืนยัน</p>}
      <div id={id} hidden={!active} className="w-full overflow-hidden rounded-xl" />
      {error && <Notice kind="warning">{error}</Notice>}
    </div>
  );
}
