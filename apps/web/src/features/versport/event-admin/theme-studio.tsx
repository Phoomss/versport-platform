'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useAuthMode } from '../auth/provider';
import {
  AdapterError,
  eventFonts,
  presets,
  type EventTheme,
  type ManagementData,
  type VersportAdapter,
} from '../contracts';
import { Button, FormField, Input, Select } from '../primitives';
import { eventPath, type ScreenRoute } from '../routes';
import { contrastText, onBrandContrast, opaqueHex, resolveTheme } from '../theme';
import { ThemeScope } from '../theme-scope';
import { Action, Brand, ErrorNotice, Hero, MatchCard, Modal, Notice, PublicNav } from '../ui';
import { ImageField } from './assets';
import { invalidThemeDates, type ThemeDraft } from './contracts';
import { fromBangkok, toBangkok } from './dates';
import { EventAdminShell, isReadonly } from './shell';

const assets = [
  ['logo', 'โลโก้'],
  ['banner', 'Hero Banner'],
  ['favicon', 'Favicon'],
] as const;
const fromEvent = ({
  title,
  institution,
  description,
  teamLabel,
  theme,
  visibility,
  startsAt,
  endsAt,
  registrationOpenAt,
  registrationCloseAt,
}: ManagementData['event']): ThemeDraft => ({
  title,
  institution,
  description,
  teamLabel,
  theme,
  visibility,
  startsAt,
  endsAt,
  registrationOpenAt,
  registrationCloseAt,
});

export function ThemeStudio({
  route,
  data,
  adapter,
  refresh,
}: {
  route: ScreenRoute;
  data: ManagementData;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
}) {
  const event = data.event;
  const mode = useAuthMode();
  const router = useRouter();
  const [draft, setDraft] = useState(() => fromEvent(event));
  const [saved, setSaved] = useState(() => fromEvent(event));
  const [error, setError] = useState<AdapterError>();
  const [fileReads, setFileReads] = useState(0);
  const [fileReset, resetFiles] = useState(0);
  const [confirmation, setConfirmation] = useState<{ href?: string }>();
  const [success, setSuccess] = useState(false);
  const busy = useRef(false);
  const readOnly = isReadonly(event);
  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const dirtyOrReading = dirty || fileReads > 0;
  const brand = draft.theme.brand?.trim();
  const invalidBrand = Boolean(brand && !opaqueHex.test(brand));
  const sampleMatch = data.matches.find((match) => match.matchStatus === 'scheduled');

  useEffect(() => {
    if (!dirtyOrReading) return;
    const beforeUnload = (ev: BeforeUnloadEvent) => {
      ev.preventDefault();
      ev.returnValue = '';
    };
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [dirtyOrReading]);

  const save = useMutation({
    mutationFn: async (next: ThemeDraft) => {
      await adapter.saveTheme(event.slug, next);
      await refresh();
      return next;
    },
    onSuccess: (next) => {
      setSaved(next);
      setDraft(next);
      setSuccess(true);
    },
    onSettled: () => {
      busy.current = false;
    },
    retry: false,
  });

  function update(patch: Partial<ThemeDraft>) {
    setDraft((current) => ({ ...current, ...patch }));
    setSuccess(false);
  }
  function updateTheme(patch: Partial<EventTheme>) {
    setDraft((current) => ({ ...current, theme: { ...current.theme, ...patch } }));
    setSuccess(false);
  }
  function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (busy.current || readOnly || fileReads || !dirty) return;
    const next = {
      ...draft,
      title: draft.title.trim(),
      institution: draft.institution.trim(),
      teamLabel: draft.teamLabel.trim(),
      description: draft.description?.trim() || undefined,
      theme: { ...draft.theme, brand: brand?.toUpperCase() || undefined },
    };
    if (invalidBrand) {
      setError(new AdapterError('VALIDATION', 'สีต้องอยู่ในรูปแบบ #RRGGBB', ['brand']));
      return;
    }
    if (next.title.length < 2 || next.institution.length < 2 || !next.teamLabel) {
      setError(new AdapterError('VALIDATION', 'ตรวจสอบชื่องาน ชื่อสถาบัน และคำเรียกทีม'));
      return;
    }
    const dateError = invalidThemeDates(next);
    if (dateError) {
      setError(new AdapterError('VALIDATION', dateError));
      return;
    }
    setError(undefined);
    busy.current = true;
    save.mutate(next);
  }
  function discard() {
    setDraft(saved);
    setError(undefined);
    save.reset();
    resetFiles((value) => value + 1);
    setConfirmation(undefined);
    if (confirmation?.href) router.push(confirmation.href);
  }

  function changeAsset(key: (typeof assets)[number][0], asset?: { name: string; src: string }) {
    setDraft((current) => {
      const nextAssets = { ...current.theme.assets };
      if (asset) nextAssets[key] = asset;
      else delete nextAssets[key];
      return {
        ...current,
        theme: {
          ...current.theme,
          assets: Object.keys(nextAssets).length ? nextAssets : undefined,
        },
      };
    });
    setSuccess(false);
  }

  return (
    <EventAdminShell
      route={route}
      event={event}
      subtitle={`${resolveTheme(draft.theme).modeName} · ${dirty ? 'ฉบับร่าง' : 'ธีมที่บันทึกแล้ว'}`}
      onNavigate={(href) => {
        if (!dirtyOrReading) return true;
        if (!save.isPending) setConfirmation({ href });
        return false;
      }}
    >
      <div className="vs-theme-studio vs-ea-studio">
        <form className="vs-card vs-stack" onSubmit={submit} noValidate>
          <h2>อัตลักษณ์งาน</h2>
          {error && <ErrorNotice error={error} />}
          {save.isError && <ErrorNotice error={save.error} />}
          {success && (
            <Notice kind="success">
              {mode === 'real' ? 'บันทึกอัตลักษณ์และธีมเรียบร้อยแล้ว' : 'บันทึกธีมในโหมดตัวอย่างแล้ว'}
            </Notice>
          )}
          <fieldset className="vs-ea-fieldset vs-stack" disabled={readOnly || save.isPending}>
            <div className="vs-form-grid vs-ea-form-grid">
              <FormField label="ชื่องาน">
                <Input
                  required
                  maxLength={255}
                  value={draft.title}
                  onChange={(ev) => update({ title: ev.target.value })}
                />
              </FormField>
              <FormField label="คำเรียกทีม">
                <Input
                  required
                  maxLength={100}
                  value={draft.teamLabel}
                  onChange={(ev) => update({ teamLabel: ev.target.value })}
                />
              </FormField>
              <FormField label="ชื่อสถาบัน">
                <Input
                  required
                  maxLength={255}
                  value={draft.institution}
                  onChange={(ev) => update({ institution: ev.target.value })}
                />
              </FormField>
              <FormField label="ฟอนต์">
                <Select
                  value={draft.theme.font ?? eventFonts[0]}
                  onChange={(ev) =>
                    updateTheme({ font: eventFonts.find((value) => value === ev.target.value) })
                  }
                >
                  {eventFonts.map((font) => (
                    <option key={font}>{font}</option>
                  ))}
                </Select>
              </FormField>
              <FormField label="สีหลัก" error={invalidBrand ? 'สีต้องอยู่ในรูปแบบ #RRGGBB' : undefined}>
                <Input
                  placeholder="#C6F432"
                  maxLength={7}
                  spellCheck={false}
                  value={draft.theme.brand ?? ''}
                  onChange={(ev) => updateTheme({ brand: ev.target.value || undefined })}
                />
              </FormField>
              <FormField label="โหมด">
                <Select
                  value={draft.theme.mode}
                  onChange={(ev) =>
                    updateTheme({ mode: ev.target.value === 'dark' ? 'dark' : 'light' })
                  }
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </Select>
              </FormField>
            </div>
            <details className="vs-ea-event-metadata">
              <summary>รายละเอียดและช่วงเวลาของงาน</summary>
              <div className="vs-stack">
                <FormField label="รายละเอียดงาน">
                  <textarea
                    rows={2}
                    maxLength={5000}
                    value={draft.description ?? ''}
                    onChange={(ev) => update({ description: ev.target.value || undefined })}
                  />
                </FormField>
                <div className="vs-form-grid vs-ea-form-grid">
                  <FormField label="การมองเห็น">
                    <Select
                      value={draft.visibility}
                      onChange={(ev) =>
                        update({ visibility: ev.target.value === 'public' ? 'public' : 'private' })
                      }
                    >
                      <option value="public">สาธารณะ</option>
                      <option value="private">ภายใน</option>
                    </Select>
                  </FormField>
                  <FormField label="วันเริ่มงาน">
                    <Input
                      type="date"
                      value={draft.startsAt?.slice(0, 10) ?? ''}
                      onChange={(ev) => update({ startsAt: ev.target.value || undefined })}
                    />
                  </FormField>
                  <FormField label="วันสิ้นสุดงาน">
                    <Input
                      type="date"
                      value={draft.endsAt?.slice(0, 10) ?? ''}
                      onChange={(ev) => update({ endsAt: ev.target.value || undefined })}
                    />
                  </FormField>
                  <FormField label="เปิดรับสมัคร (กรุงเทพฯ)">
                    <Input
                      type="datetime-local"
                      value={toBangkok(draft.registrationOpenAt)}
                      onChange={(ev) =>
                        update({ registrationOpenAt: fromBangkok(ev.target.value) ?? undefined })
                      }
                    />
                  </FormField>
                  <FormField label="ปิดรับสมัคร (กรุงเทพฯ)">
                    <Input
                      type="datetime-local"
                      value={toBangkok(draft.registrationCloseAt)}
                      onChange={(ev) =>
                        update({ registrationCloseAt: fromBangkok(ev.target.value) ?? undefined })
                      }
                    />
                  </FormField>
                </div>
              </div>
            </details>
            <div className="vs-actions vs-ea-presets" role="group" aria-label="ชุดสี">
              {presets.map((preset) => (
                <Button
                  key={preset}
                  primary={draft.theme.preset === preset}
                  aria-pressed={draft.theme.preset === preset}
                  onClick={() => updateTheme({ preset, brand: undefined })}
                >
                  {preset}
                </Button>
              ))}
            </div>
            <div className="vs-form-grid vs-ea-assets">
              {assets.map(([key, label]) => (
                <ImageField
                  key={`${key}-${fileReset}`}
                  label={label}
                  asset={draft.theme.assets?.[key]}
                  disabled={readOnly}
                  onChange={(asset) => changeAsset(key, asset)}
                  onReading={(change) => setFileReads((count) => count + change)}
                />
              ))}
            </div>
            <p className="vs-muted">
              {mode === 'real'
                ? 'PNG, JPEG หรือ WebP สูงสุด 2 MB · อัปโหลดไปยังพื้นที่เก็บไฟล์ของระบบเมื่อบันทึก'
                : 'PNG, JPEG หรือ WebP สูงสุด 2 MB · ดูภาพตัวอย่างในเครื่อง'}
            </p>
            <Notice kind="warning">
              {brand && !invalidBrand
                ? `Auto-Contrast · ${contrastText(brand)} บน ${brand.toUpperCase()} · ${onBrandContrast(brand).toFixed(2)}:1`
                : 'Auto-Contrast · ระบบเลือกสีข้อความบนปุ่มหลักโดยอัตโนมัติ'}
            </Notice>
            <div className="vs-actions vs-ea-actions">
              <Button primary type="submit" disabled={!dirty || fileReads > 0 || save.isPending}>
                {save.isPending
                  ? 'กำลังบันทึก…'
                  : mode === 'real'
                    ? 'บันทึกธีม'
                    : 'บันทึกธีม (จำลอง)'}
              </Button>
              <Button disabled={!dirty || fileReads > 0} onClick={() => setConfirmation({})}>
                ยกเลิกการแก้ไข
              </Button>
              <Action href={eventPath(event.slug, '/manage')}>กลับภาพรวม</Action>
              <Action href="#theme-preview">ดูตัวอย่างธีม</Action>
            </div>
          </fieldset>
        </form>
        <aside className="vs-preview" id="theme-preview" tabIndex={-1} aria-label="ตัวอย่างธีม">
          <p className="vs-muted">ตัวอย่างหน้ามือถือ</p>
          <ThemeScope className="vs-preview-phone vs-surface vs-stack" theme={draft.theme} preview>
            <div className="vs-public-header">
              <Brand />
              {draft.theme.assets?.logo && (
                <img src={draft.theme.assets.logo.src} alt="" width={32} height={32} />
              )}
            </div>
            <Hero event={{ ...event, ...draft }}>
              <Action href={eventPath(event.slug, '/schedule')} primary>
                ดูตารางการแข่งขัน
              </Action>
            </Hero>
            {sampleMatch && (
              <MatchCard match={sampleMatch} data={data} />
            )}
            <PublicNav slug={event.slug} selected="schedule" />
          </ThemeScope>
          <p className="vs-muted">{dirty ? 'กำลังดูฉบับร่าง' : 'ธีมที่บันทึกแล้ว'}</p>
        </aside>
      </div>
      {confirmation && (
        <Modal
          title={confirmation.href ? 'ยังไม่ได้บันทึกธีม' : 'ยกเลิกการแก้ไขธีม'}
          onClose={() => setConfirmation(undefined)}
        >
          <Notice kind="warning">การเปลี่ยนแปลงในฉบับร่างจะหายไป</Notice>
          <div className="vs-actions">
            <Button primary onClick={discard}>
              {confirmation.href ? 'ออกโดยไม่บันทึก' : 'ทิ้งฉบับร่าง'}
            </Button>
            <Button onClick={() => setConfirmation(undefined)}>แก้ไขต่อ</Button>
          </div>
        </Modal>
      )}
    </EventAdminShell>
  );
}
