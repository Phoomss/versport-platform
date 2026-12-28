'use client';

import { useEffect, useState } from 'react';
import { z } from 'zod';
import { liveSocket, matchEvents, updateSchema } from './live-score';

const overlay = updateSchema.extend({
  eventName: z.string(),
  sportName: z.string(),
  divisionName: z.string(),
  matchNumber: z.number(),
  entries: z.array(
    updateSchema.shape.entries.element.extend({
      teamName: z.string(),
      shortName: z.string().nullable(),
    }),
  ),
});
type Overlay = z.infer<typeof overlay>;

export function ObsOverlay({ token }: { token: string }) {
  const [data, setData] = useState<Overlay>();
  const [message, setMessage] = useState('กำลังเชื่อมต่อคะแนนสด…');
  useEffect(() => {
    const socket = liveSocket();
    let stopped = false;
    let snapshot: Overlay | undefined;
    let retry: ReturnType<typeof setTimeout> | undefined;
    function stop() {
      stopped = true;
      socket.disconnect();
      setData(undefined);
      setMessage('ลิงก์ OBS ไม่ถูกต้องหรือถูกยกเลิกแล้ว');
    }
    async function join() {
      try {
        const ack = await socket.timeout(7000).emitWithAck('join:obs', { token });
        if (stopped || !socket.connected) return;
        if (!ack?.ok) return stop();
        const state = overlay.parse(ack.resync);
        if (snapshot && snapshot.version > state.version) return;
        snapshot = state;
        setData(snapshot);
      } catch {
        if (!stopped && socket.connected) {
          setMessage('กำลังเชื่อมต่อใหม่…');
          clearTimeout(retry);
          retry = setTimeout(() => {
            if (!stopped && socket.connected) void join();
          }, 3000);
        }
      }
    }
    socket.on('connect', () => void join());
    socket.on('connect_error', () => setMessage('รอเชื่อมต่อคะแนนสด…'));
    socket.on('disconnect', () => {
      clearTimeout(retry);
      snapshot = undefined;
      setData(undefined);
      setMessage('ขาดการเชื่อมต่อคะแนนสด');
    });
    socket.on('obs:token_rotated', stop);
    function update(raw: unknown) {
      const parsed = updateSchema.safeParse(raw);
      if (!parsed.success) return;
      const patch = parsed.data;
      const current = snapshot;
      if (
        !current ||
        current.eventId !== patch.eventId ||
        current.matchId !== patch.matchId ||
        patch.version <= current.version
      )
        return;
      const entries = patch.entries.flatMap((e) => {
        const existing = current.entries.find((item) => item.entryId === e.entryId);
        return existing ? [{ ...existing, ...e }] : [];
      });
      if (entries.length !== patch.entries.length) {
        snapshot = undefined;
        setData(undefined);
        setMessage('กำลังอัปเดตผู้เข้าแข่งขัน…');
        void join();
        return;
      }
      snapshot = { ...current, ...patch, entries };
      setData(snapshot);
      if (patch.status !== current.status || patch.version > current.version + 1) void join();
    }
    for (const name of matchEvents) socket.on(name, update);
    socket.connect();
    return () => {
      stopped = true;
      clearTimeout(retry);
      socket.removeAllListeners().disconnect();
    };
  }, [token]);
  return (
    <main className="p-4" aria-live="polite">
      <style>{'html, body { background: transparent !important; }'}</style>
      <section className="w-fit max-w-full overflow-hidden rounded-2xl bg-foreground text-background shadow-lg">
        {data ? (
          <>
            <header className="px-5 py-3 font-semibold">
              {data.eventName} · {data.sportName} · {data.divisionName} · #{data.matchNumber}
            </header>
            {data.entries.map((entry) => (
              <div
                key={entry.entryId}
                className="flex items-center justify-between gap-8 border-t border-background/25 px-5 py-2 text-3xl font-bold"
              >
                <span>{entry.shortName || entry.teamName}</span>
                <span className="tabular-nums">
                  {entry.scoreDisplay || (entry.scoreNumeric ?? '–')}
                </span>
              </div>
            ))}
            <p className="bg-primary px-5 py-2 text-center font-bold text-primary-foreground">
              {data.resultStatus === 'official' ? 'ผลอย่างเป็นทางการ' : 'ผลชั่วคราว · PROVISIONAL'}
            </p>
          </>
        ) : (
          <p role="status" className="p-3">
            {message}
          </p>
        )}
      </section>
    </main>
  );
}
