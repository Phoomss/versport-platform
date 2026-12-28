'use client';

import { useState } from 'react';
import { z } from 'zod';
import { slugSchema } from '@versport/shared';
import { ApiError, sendApiRequest } from '@/lib/api-http';
import type { EventData } from './contracts';
import { Button, FormField, Input, Select } from './primitives';

const topics = [
  ['match_reminder_15m', 'เตือนก่อนแข่งขัน 15 นาที'],
  ['match_postponed', 'เปลี่ยนเวลาแข่งขัน'],
  ['result_official', 'ประกาศผลอย่างเป็นทางการ'],
] as const;

async function pushIdentity(remove: boolean) {
  if (
    !window.isSecureContext ||
    !('serviceWorker' in navigator) ||
    !('PushManager' in window) ||
    !('Notification' in window)
  )
    throw new Error('unsupported');
  if (!remove && (await Notification.requestPermission()) !== 'granted')
    throw new Error('permission');
  const registration = await navigator.serviceWorker.getRegistration('/');
  if (!registration?.active) throw new Error('worker');
  let subscription = await registration.pushManager.getSubscription();
  if (remove) {
    if (!subscription) throw new Error('missing');
    return { webPushEndpoint: subscription.endpoint };
  }
  if (!subscription) {
    const response = await fetch('/web-push-key', { credentials: 'omit', cache: 'no-store' });
    if (!response.ok) throw new Error('key');
    const { publicKey } = await response.json();
    const applicationServerKey = Uint8Array.from(
      atob(publicKey.replace(/-/g, '+').replace(/_/g, '/')),
      (c) => c.charCodeAt(0),
    );
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey,
    });
  }
  const { keys } = subscription.toJSON();
  if (!keys?.auth || !keys.p256dh) throw new Error('key');
  return { webPushEndpoint: subscription.endpoint, p256dh: keys.p256dh, auth: keys.auth };
}

export function Subscriptions({ data, eventId }: { data: EventData; eventId: string }) {
  const [team, setTeam] = useState('');
  const [channel, setChannel] = useState<'web_push' | 'line'>('web_push');
  const [line, setLine] = useState('');
  const [types, setTypes] = useState<string[]>(topics.map(([value]) => value));
  const [feedback, setFeedback] = useState('');
  const [pending, setPending] = useState(false);
  const invalid = channel === 'line' && (line.trim().length < 5 || line.trim().length > 128);
  async function change(remove: boolean) {
    if (pending || invalid) return;
    setPending(true);
    setFeedback('');
    try {
      const path = `/api/v1/public/e/${slugSchema.parse(data.event.slug)}/subscriptions`;
      const identity =
        channel === 'web_push' ? await pushIdentity(remove) : { lineUserId: line.trim() };
      const body = remove
        ? identity
        : { ...identity, channel, teamId: team || null, notificationTypes: types };
      const changed = await sendApiRequest((init) => fetch(path, init), {
        method: remove ? 'DELETE' : 'POST',
        json: { value: body, encode: (value) => value },
        decode: (raw) =>
          remove
            ? z.object({ unsubscribed: z.boolean() }).parse(raw).unsubscribed
            : z
                .object({
                  eventId: z.literal(eventId),
                  channel: z.literal(channel),
                  isActive: z.literal(true),
                })
                .parse(raw).isActive,
      });
      setFeedback(
        remove
          ? changed
            ? 'ยกเลิกการแจ้งเตือนของงานนี้แล้ว'
            : 'ไม่พบการสมัครของงานนี้'
          : 'สมัครรับการแจ้งเตือนแล้ว',
      );
      setLine('');
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      setFeedback(
        error instanceof ApiError
          ? error.status === 403
            ? 'ช่องทางนี้ยังไม่เปิดสำหรับงานนี้'
            : 'บันทึกการแจ้งเตือนไม่สำเร็จ กรุณาลองใหม่'
          : message === 'permission'
            ? 'กรุณาอนุญาตการแจ้งเตือนในเบราว์เซอร์'
            : message === 'missing'
              ? 'อุปกรณ์นี้ยังไม่ได้สมัคร'
              : message === 'key'
                ? 'ระบบยังไม่ได้ตั้งค่า Web Push'
                : 'Web Push ยังไม่พร้อม กรุณาใช้เบราว์เซอร์ที่รองรับผ่าน HTTPS หรือลองอีกครั้ง',
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <details className="min-w-0 border-t">
      <summary className="flex min-h-11 cursor-pointer items-center font-bold">
        สมัครหรือยกเลิกการแจ้งเตือน · Web Push / LINE
      </summary>
      <fieldset disabled={pending} className="grid min-w-0 gap-3 pb-3">
        <FormField label="ช่องทางแจ้งเตือน">
          <Select
            value={channel}
            onChange={(e) => {
              setChannel(e.target.value === 'line' ? 'line' : 'web_push');
              setFeedback('');
              setLine('');
            }}
          >
            <option value="web_push">Web Push บนอุปกรณ์นี้</option>
            <option value="line">LINE OA</option>
          </Select>
        </FormField>
        {channel === 'line' && (
          <>
            <FormField label="LINE User ID ของคุณจาก LINE OA">
              <Input
                value={line}
                autoComplete="off"
                maxLength={128}
                onChange={(e) => setLine(e.target.value)}
              />
            </FormField>
            <p className="text-sm text-muted-foreground">
              เพิ่มเพื่อน LINE OA ของผู้จัดก่อน ใช้รหัสผู้ใช้ที่ได้จากช่องทางนี้ ซึ่งต่างจากชื่อที่ใช้ค้นหาเพื่อน
            </p>
          </>
        )}
        <FormField label="ขอบเขตการแจ้งเตือน">
          <Select value={team} onChange={(e) => setTeam(e.target.value)}>
            <option value="">ทุกทีมในงาน</option>
            {data.teams.map((t) => (
              <option value={t.id} key={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        </FormField>
        <div className="flex flex-wrap gap-x-4">
          {topics.map(([value, label]) => (
            <label key={value} className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={types.includes(value)}
                onChange={(e) =>
                  setTypes(e.target.checked ? [...types, value] : types.filter((t) => t !== value))
                }
              />
              {label}
            </label>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          สมัครซ้ำเพื่อเปลี่ยนทีมและหัวข้อ การยกเลิกมีผลทั้งงานสำหรับช่องทางที่เลือก
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            primary
            disabled={invalid || types.length === 0}
            onClick={() => void change(false)}
          >
            สมัครรับการแจ้งเตือน
          </Button>
          <Button disabled={invalid} onClick={() => void change(true)}>
            ยกเลิกการแจ้งเตือน
          </Button>
        </div>
      </fieldset>
      <p role="status">{pending ? 'กำลังดำเนินการ…' : feedback}</p>
    </details>
  );
}
