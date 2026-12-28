'use client';

import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { EventData } from './contracts';
import { PublicMatchCard } from './public-competition/controls';
import { eventPath } from './routes';
import { Subscriptions } from './subscriptions';

export function FanMode({ data, eventId }: { data: EventData; eventId: string }) {
  const key = 'versport:fan:' + eventId;
  const [favorites, setFavorites] = useState<string[]>([]);
  const [sessionOnly, setSessionOnly] = useState(false);
  useEffect(() => {
    try {
      const ids: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
      if (Array.isArray(ids)) setFavorites(ids.filter((id) => typeof id === 'string'));
    } catch {
      setSessionOnly(true);
    }
  }, [key]);
  function toggle(id: string) {
    const next = favorites.includes(id)
      ? favorites.filter((item) => item !== id)
      : [...favorites, id];
    setFavorites(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      setSessionOnly(true);
    }
  }
  const selected = data.teams.filter((t) => favorites.includes(t.id));
  const start = (iso: string | null) => (iso ? Date.parse(iso) : Infinity);
  const upcoming = data.matches
    .filter((m) => !m.isBye && (m.matchStatus === 'live' || m.matchStatus === 'scheduled'))
    .sort(
      (a, b) =>
        Number(b.matchStatus === 'live') - Number(a.matchStatus === 'live') ||
        start(a.startsAt) - start(b.startsAt),
    );
  const pinned = new Set(
    selected.map((t) =>
      upcoming.find(
        (m) =>
          m.homeId === t.id || m.awayId === t.id || m.rankedEntries?.some((e) => e.teamId === t.id),
      ),
    ),
  );
  return (
    <Card className="grid min-w-0 gap-3 bg-card px-4 py-2 text-card-foreground sm:px-5">
      <details>
        <summary className="min-h-11 cursor-pointer py-3 font-bold">
          <Star className="mr-2 inline size-5 text-primary" aria-hidden="true" />
          ทีมโปรด ·{' '}
          {selected.length
            ? selected.map((team) => team.name).join(' · ')
            : 'เลือกทีมเพื่อปักหมุดแมตช์ถัดไป'}
        </summary>
        <p className="text-sm text-muted-foreground">
          ติดตามได้หลายทีมในงานนี้ แมตช์สดหรือแมตช์ถัดไปจะปักหมุดให้อัตโนมัติ
          {sessionOnly ? ' · อุปกรณ์นี้เก็บการตั้งค่าได้เฉพาะหน้านี้' : ' · จำเฉพาะในเบราว์เซอร์นี้'}
        </p>
        <div className="flex flex-wrap gap-x-5">
          {data.teams.map((team) => (
            <label key={team.id} className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={favorites.includes(team.id)}
                onChange={() => toggle(team.id)}
              />
              {team.name}
            </label>
          ))}
        </div>
        {!data.teams.length && <p>ยังไม่มีทีมให้เลือก</p>}
      </details>
      {selected.length > 0 && (
        <section className="grid gap-2" aria-label="ปักหมุดแมตช์ทีมโปรด">
          {Array.from(pinned).map(
            (m) =>
              m && (
                <PublicMatchCard
                  key={m.id}
                  match={m}
                  data={data}
                  showDate
                  href={eventPath(data.event.slug, '/matches/' + m.id)}
                />
              ),
          )}
          {!Array.from(pinned).some(Boolean) && (
            <p>
              {data.unavailableSections?.includes('matches')
                ? 'ยังโหลดแมตช์ไม่ได้'
                : 'ยังไม่มีแมตช์ถัดไปของทีมโปรด'}
            </p>
          )}
        </section>
      )}
      <Subscriptions data={data} eventId={eventId} />
    </Card>
  );
}
