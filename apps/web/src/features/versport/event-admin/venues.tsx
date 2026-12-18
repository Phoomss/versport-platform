'use client';

import { useMutation } from '@tanstack/react-query';
import { MapPin, Map, CalendarDays, Navigation, RefreshCw } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { ManagementData, SetupRecords, VersportAdapter } from '../contracts';
import { StatStrip } from '../control-ui';
import { Button, Dialog, FormField, Select } from '../primitives';
import { Action, ErrorNotice, Notice, Share } from '../ui';
import { eventPath } from '../routes';

type Venue = SetupRecords['venues'];
export function venueCoordinates(venue: Venue) {
  return (
    venue.latitude != null &&
    venue.longitude != null &&
    Number.isFinite(venue.latitude) &&
    Math.abs(venue.latitude) <= 90 &&
    Number.isFinite(venue.longitude) &&
    Math.abs(venue.longitude) <= 180
  );
}

export function VenueWorkspace({
  data,
  adapter,
  refresh,
  readOnly,
  real,
  renderEditor,
}: {
  data: ManagementData;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
  readOnly: boolean;
  real: boolean;
  renderEditor: (options: {
    rows: Venue[];
    onEditingChange: (value: boolean) => void;
    extra: (venue: Venue) => ReactNode;
    recordMeta: (venue: Venue) => ReactNode;
  }) => ReactNode;
}) {
  const [filter, setFilter] = useState('');
  const [editing, setEditing] = useState(false);
  const [rotate, setRotate] = useState<Venue>();
  const [feedback, setFeedback] = useState('');
  const base = eventPath(data.event.slug, '/manage');
  const refs = (venue: Venue) => ({
    sports: data.sports.filter((sport) => sport.venueId === venue.id).length,
    matches: data.matches.filter((match) => match.venueId === venue.id).length,
  });
  const ready = (venue: Venue) => venueCoordinates(venue) || Boolean(venue.mapUrl);
  const rows = data.venues.filter((venue) =>
    filter === 'missing'
      ? !ready(venue)
      : filter === 'used'
        ? Boolean(refs(venue).sports || refs(venue).matches)
        : true,
  );
  const rotation = useMutation({
    mutationFn: async (venue: Venue) => {
      if (readOnly || !adapter.rotateVenueQr) return;
      await adapter.rotateVenueQr(data.event.slug, venue.id);
    },
    retry: false,
    onSuccess: async () => {
      setRotate(undefined);
      setFeedback('เปลี่ยนรหัส QR ของระบบแล้ว ลิงก์แชร์หน้าสนามยังใช้ได้ตามเดิม');
      await refresh();
    },
  });
  return (
    <div className="grid min-w-0 gap-5">
      {!editing && (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <p className="max-w-2xl text-sm text-muted-foreground">
              เพิ่มสนาม ระบุตำแหน่งหรือภาพแผนที่ แล้วนำไปเลือกในชนิดกีฬาและตารางแข่งขัน เพื่อให้ทุกคนหาสนามได้ง่าย
            </p>
            <div className="flex flex-wrap gap-2">
              <Action href={`${base}/sports`}>จัดการชนิดกีฬา</Action>
              <Action href={`${base}/schedule`}>จัดตารางแข่งขัน</Action>
            </div>
          </div>
          <StatStrip
            label="ภาพรวมสนามแข่งขัน"
            items={[
              {
                key: 'total',
                label: 'สนามทั้งหมด',
                value: data.venues.length,
                icon: MapPin,
                caption: 'ภายในงานนี้',
              },
              {
                key: 'ready',
                label: 'มีข้อมูลนำทาง',
                value: data.venues.filter(ready).length,
                icon: Navigation,
                caption: 'มีพิกัดหรือภาพแผนที่',
                tone: 'live',
              },
              {
                key: 'missing',
                label: 'ยังไม่มีข้อมูลนำทาง',
                value: data.venues.filter((v) => !ready(v)).length,
                icon: Map,
                caption: 'เพิ่มพิกัดหรือภาพเพื่อช่วยค้นหาสนาม',
                tone: 'warning',
              },
            ]}
          />
          <Card className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_220px] sm:items-center sm:p-5">
            <div>
              <h2 className="text-base font-semibold">รายการสนามแข่งขัน</h2>
              <p className="text-sm text-muted-foreground">
                ตรวจตำแหน่ง แชร์แผนที่ และดูว่าสนามถูกใช้งานที่ใด
              </p>
            </div>
            <FormField label="กรองสนาม">
              <Select value={filter} onChange={(e) => setFilter(e.target.value)}>
                <option value="">สนามทั้งหมด</option>
                <option value="missing">ยังไม่มีข้อมูลนำทาง</option>
                <option value="used">ถูกใช้งานในกีฬาหรือแมตช์</option>
              </Select>
            </FormField>
          </Card>
        </>
      )}
      {feedback && <Notice kind="success">{feedback}</Notice>}
      {renderEditor({
        rows,
        onEditingChange: setEditing,
        recordMeta: (venue) => (
          <div className="mt-1 flex flex-wrap gap-2">
            <Badge variant={ready(venue) ? 'live' : 'warning'}>
              {ready(venue) ? 'มีข้อมูลนำทาง' : 'ยังไม่มีข้อมูลนำทาง'}
            </Badge>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <CalendarDays size={14} aria-hidden="true" />
              {refs(venue).sports} กีฬา · {refs(venue).matches} แมตช์
            </span>
          </div>
        ),
        extra: (venue) => (
          <>
            <Action href={eventPath(data.event.slug, `/venues/${encodeURIComponent(venue.id)}`)}>
              ดูหน้าสนาม
            </Action>
            <Share
              path={eventPath(data.event.slug, `/venues/${encodeURIComponent(venue.id)}`)}
              label="แชร์ลิงก์ / QR สนาม"
            />
            {venueCoordinates(venue) && (
              <a
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-semibold text-foreground hover:bg-accent"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venue.latitude},${venue.longitude}`)}`}
                target="_blank"
                rel="noreferrer"
              >
                <Navigation size={15} aria-hidden="true" />
                Google Maps<span className="sr-only"> (เปิดแท็บใหม่)</span>
              </a>
            )}
            {real && !readOnly && adapter.rotateVenueQr && (
              <Button
                disabled={rotation.isPending}
                onClick={() => {
                  rotation.reset();
                  setRotate(venue);
                }}
              >
                เปลี่ยนรหัส QR ของระบบ
              </Button>
            )}
          </>
        ),
      })}
      {rotate && !readOnly && (
        <Dialog
          title="ยืนยันเปลี่ยนรหัส QR ของระบบ"
          closeDisabled={rotation.isPending}
          onClose={() => setRotate(undefined)}
        >
          <div className="grid gap-4">
            <p>
              สนาม <strong>{rotate.name}</strong>
            </p>
            <Notice kind="warning">
              รหัส QR ที่ออกโดยระบบเดิมจะถูกยกเลิก การเปลี่ยนนี้ไม่เปลี่ยนลิงก์แชร์หน้าสนามหรือ QR ที่สร้างจากลิงก์แชร์
            </Notice>
            {rotation.error && <ErrorNotice error={rotation.error} />}
            <div className="flex flex-wrap gap-2">
              <Button
                primary
                disabled={rotation.isPending}
                onClick={() => {
                  if (!rotation.isPending) rotation.mutate(rotate);
                }}
              >
                <RefreshCw size={16} aria-hidden="true" />
                {rotation.isPending ? 'กำลังเปลี่ยนรหัส…' : 'ยืนยันเปลี่ยนรหัส'}
              </Button>
              <Button disabled={rotation.isPending} onClick={() => setRotate(undefined)}>
                ยกเลิก
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </div>
  );
}
