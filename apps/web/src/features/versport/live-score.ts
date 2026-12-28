'use client';

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import { z } from 'zod';
import { matchItemSchema } from '@/lib/api-event-admin';
import { reconstructScore } from './event-admin/real-adapter';
import type { loadPublicEventData } from './public-event-api';

type Snapshot = Awaited<ReturnType<typeof loadPublicEventData>>;
const entry = matchItemSchema.shape.entries.element.pick({
  entryId: true,
  slot: true,
  scoreNumeric: true,
  scoreDisplay: true,
  scoreDetail: true,
  outcome: true,
  rankPosition: true,
});
export const updateSchema = matchItemSchema
  .pick({
    eventId: true,
    status: true,
    resultStatus: true,
    version: true,
  })
  .extend({ matchId: z.string().uuid(), entries: z.array(entry) });
export const matchEvents = ['match:score_updated', 'match:status_changed', 'match:result_verified'];
export const liveSocket = () =>
  io('/live', { transports: ['websocket'], forceNew: true, autoConnect: false });

export function useLiveScores(
  slug: string,
  eventId: string | undefined,
  setJoined: (id: string | undefined) => void,
) {
  const client = useQueryClient();
  useEffect(() => {
    if (!eventId) return;
    const socket = liveSocket();
    const queryKey = ['versport', 'public', 'event-data', slug];
    let timer: ReturnType<typeof setTimeout> | undefined;
    let disposed = false;
    function refresh() {
      if (timer || disposed) return;
      timer = setTimeout(() => {
        timer = undefined;
        void client.invalidateQueries({ queryKey });
      }, 150);
    }
    socket.on('connect', () => {
      socket
        .timeout(5000)
        .emit(
          'join:event',
          { slug },
          (error: Error | null, ack?: { ok: boolean; eventId: string }) => {
            if (disposed || !socket.connected) return;
            if (error || !ack?.ok || ack.eventId !== eventId) {
              socket.disconnect();
            } else setJoined(eventId);
            refresh();
          },
        );
    });
    socket.on('disconnect', () => {
      setJoined(undefined);
      refresh();
    });
    function update(raw: unknown) {
      const parsed = updateSchema.safeParse(raw);
      if (!parsed.success) return refresh();
      const patch = parsed.data;
      if (patch.eventId !== eventId) return;
      const data = client.getQueryData<Snapshot>(queryKey);
      const match = data?.matches.find((m) => m.id === patch.matchId);
      if (
        !data ||
        !match ||
        match.entries?.length !== patch.entries.length ||
        !patch.entries.every((e) =>
          match.entries?.some((m) => m.slot === e.slot && m.entryId === e.entryId),
        )
      )
        return refresh();
      if (patch.version <= match.version) return;
      const type = data.divisions.find((d) => d.id === match.divisionId)?.scoreType;
      const rankedEntries = match.rankedEntries?.map((e) => ({
        ...e,
        ...patch.entries.find((p) => p.entryId === e.entryId),
      }));
      const filled = rankedEntries?.filter((e) => e.scoreNumeric !== null).length;
      const scores = rankedEntries
        ? { score: null, scoreDisplay: filled ? `บันทึกคะแนนแล้ว ${filled} รายการ` : null }
        : reconstructScore(patch.entries, type ?? 'points');
      const home = patch.entries.find((e) => e.slot === 1)?.scoreNumeric;
      const away = patch.entries.find((e) => e.slot === 2)?.scoreNumeric;
      const scoreSummary: [number, number] | undefined =
        !rankedEntries && home != null && away != null ? [home, away] : undefined;
      const next = {
        ...match,
        ...scores,
        rankedEntries,
        scoreSummary,
        matchStatus: patch.status,
        resultStatus: patch.resultStatus,
        version: patch.version,
        winnerEntryId: patch.entries.find(
          (e) => e.outcome === 'win' || e.outcome === 'walkover' || e.outcome === 'bye',
        )?.entryId,
        loserEntryId: patch.entries.find((e) => e.outcome === 'loss' || e.outcome === 'dq')
          ?.entryId,
      };
      client.setQueryData<Snapshot>(queryKey, {
        ...data,
        matches: data.matches.map((m) => (m === match ? next : m)),
      });
      if (
        patch.status !== match.matchStatus ||
        patch.resultStatus !== match.resultStatus ||
        patch.version > match.version + 1
      )
        refresh();
    }
    for (const name of matchEvents) socket.on(name, update);
    socket.on('medal:updated', refresh).on('ticker:updated', refresh).connect();
    return () => {
      disposed = true;
      clearTimeout(timer);
      socket.removeAllListeners().disconnect();
      setJoined(undefined);
    };
  }, [slug, eventId, client, setJoined]);
}
