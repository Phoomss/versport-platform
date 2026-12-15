'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, Check, Laptop, Moon, Pipette, Smartphone, Sun } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuthMode } from '../auth/provider';
import {
  AdapterError,
  eventFonts,
  presets,
  type EventTheme,
  type SportEvent,
  type VersportAdapter,
} from '../contracts';
import { Button, FormField, Input, Select } from '../primitives';
import { eventPath, type ScreenRoute } from '../routes';
import { onBrandContrast, opaqueHex, presetColors } from '../theme';
import { ThemeScope } from '../theme-scope';
import { Action, ErrorNotice, Hero, Modal, Notice, PublicNav } from '../ui';
import { ImageField } from './assets';
import { invalidThemeDates, type ThemeDraft } from './contracts';
import { fromBangkok, toBangkok } from './dates';
import { EventAdminShell, isReadonly } from './shell';

const assets = [
  ['logo', 'โลโก้', 'โลโก้งาน'],
  ['banner', 'ภาพปก', 'แบนเนอร์หลัก'],
  ['favicon', 'Favicon', 'ไอคอนเว็บ'],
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
}: SportEvent): ThemeDraft => ({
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

function withAsset(
  draft: ThemeDraft,
  key: (typeof assets)[number][0],
  asset?: { name: string; src: string },
): ThemeDraft {
  const assets = { ...draft.theme.assets };
  if (asset) assets[key] = asset;
  else delete assets[key];
  return {
    ...draft,
    theme: { ...draft.theme, assets: Object.keys(assets).length ? assets : undefined },
  };
}

export function ThemeStudio({
  route,
  event,
  adapter,
  refresh,
}: {
  route: ScreenRoute;
  event: SportEvent;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
}) {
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
  const [showSaved, setShowSaved] = useState(false);
  const [device, setDevice] = useState<'phone' | 'web'>('phone');
  const [partialSave, setPartialSave] = useState(false);
  const preview = showSaved ? saved : draft;
  const effectiveColor = brand && !invalidBrand ? brand : presetColors[draft.theme.preset];
  const publicEvent =
    saved.visibility === 'public' && ['active', 'archived'].includes(event.status);
  const previewColor = preview.theme.brand?.trim().toUpperCase();
  const previewTheme =
    mode === 'real' && previewColor && opaqueHex.test(previewColor)
      ? {
          ...preview.theme,
          preset:
            presets.find((preset) => presetColors[preset] === previewColor) ??
            ('Athletic' as const),
          brand: previewColor,
        }
      : preview.theme;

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
      return adapter.saveTheme(event.slug, next, saved, (key, asset) => {
        setPartialSave(true);
        setSaved((current) => withAsset(current, key, asset));
        setDraft((current) => withAsset(current, key, asset));
      });
    },
    onSuccess: (updated) => {
      const next = fromEvent(updated);
      setPartialSave(false);
      void refresh();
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
    setShowSaved(false);
  }
  function updateTheme(patch: Partial<EventTheme>) {
    setDraft((current) => ({ ...current, theme: { ...current.theme, ...patch } }));
    setSuccess(false);
    setShowSaved(false);
  }
  function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (busy.current || readOnly || fileReads || (!dirty && !partialSave)) return;
    const next = {
      ...draft,
      title: draft.title.trim(),
      institution: draft.institution.trim(),
      teamLabel: draft.teamLabel.trim(),
      description: draft.description?.trim() || undefined,
      theme: { ...draft.theme, brand: brand?.toUpperCase() || undefined },
    };
    if (invalidBrand) {
      document.getElementById('theme-brand')?.focus();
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
    setPartialSave(false);
    setShowSaved(false);
    resetFiles((value) => value + 1);
    setConfirmation(undefined);
    if (confirmation?.href) router.push(confirmation.href);
  }

  function changeAsset(key: (typeof assets)[number][0], asset?: { name: string; src: string }) {
    setDraft((current) => withAsset(current, key, asset));
    setSuccess(false);
    setShowSaved(false);
  }

  return (
    <EventAdminShell
      route={route}
      event={event}
      subtitle="ตั้งค่าข้อมูลงาน โทนสี ฟอนต์ โลโก้ และแบนเนอร์สำหรับหน้าเว็บงานกีฬา"
      onNavigate={(href) => {
        if (!dirtyOrReading) return true;
        if (!save.isPending) setConfirmation({ href });
        return false;
      }}
    >
      <div className="vs-theme-studio vs-ea-studio">
        <form className="vs-theme-editor vs-card vs-stack" onSubmit={submit} noValidate>
          <a className="vs-theme-mobile-jump" href="#theme-preview">
            <Smartphone size={17} aria-hidden="true" /> ดูตัวอย่างธีม
          </a>
          {error && <ErrorNotice error={error} />}
          {save.isError && <ErrorNotice error={save.error} />}
          {save.isError && partialSave && (
            <Notice kind="warning">รูปที่อัปโหลดสำเร็จมีผลแล้ว การแก้ไขที่เหลือยังอยู่ในฉบับร่าง</Notice>
          )}
          {success && (
            <Notice kind="success">
              {mode === 'real' ? 'บันทึกอัตลักษณ์และธีมเรียบร้อยแล้ว' : 'บันทึกธีมในโหมดตัวอย่างแล้ว'}
            </Notice>
          )}
          <fieldset className="vs-ea-fieldset vs-stack" disabled={readOnly || save.isPending}>
            <section className="vs-stack vs-theme-section" id="theme-identity">
              <h2>ข้อมูลพื้นฐานและฟอนต์</h2>
              <div className="vs-form-grid vs-ea-form-grid">
                <FormField label="ชื่องาน">
                  <Input
                    required
                    maxLength={255}
                    value={draft.title}
                    onChange={(ev) => update({ title: ev.target.value })}
                  />
                </FormField>
                <div className="vs-theme-team-label">
                  <FormField label="คำเรียกทีม">
                    <Input
                      required
                      maxLength={100}
                      aria-describedby="theme-team-label-hint"
                      value={draft.teamLabel}
                      onChange={(ev) => update({ teamLabel: ev.target.value })}
                    />
                  </FormField>
                  <small id="theme-team-label-hint" className="vs-muted">
                    เช่น คณะสี, ทีม, สโมสร, โรงเรียน
                  </small>
                </div>
                <FormField label="ชื่อสถาบัน">
                  <Input
                    required
                    maxLength={255}
                    value={draft.institution}
                    onChange={(ev) => update({ institution: ev.target.value })}
                  />
                </FormField>
                <FormField label="ฟอนต์หลัก">
                  <Select
                    value={draft.theme.font ?? eventFonts[0]}
                    onChange={(ev) =>
                      updateTheme({ font: eventFonts.find((value) => value === ev.target.value) })
                    }
                  >
                    {(mode === 'real' ? eventFonts.slice(0, 3) : eventFonts).map((font) => (
                      <option key={font}>{font}</option>
                    ))}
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
                          update({
                            visibility: ev.target.value === 'public' ? 'public' : 'private',
                          })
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
            </section>
            <section className="vs-stack vs-theme-section" id="theme-design">
              <h2>สไตล์และโทนสี</h2>
              <p className="vs-theme-field-label" id="theme-presets-label">
                ธีมสไตล์
              </p>
              <div className="vs-theme-presets" role="group" aria-labelledby="theme-presets-label">
                {presets.map((preset) => (
                  <Button
                    key={preset}
                    aria-pressed={draft.theme.preset === preset && !brand}
                    onClick={() => updateTheme({ preset, brand: undefined })}
                  >
                    {preset}
                    {draft.theme.preset === preset && !brand && (
                      <Check size={15} aria-hidden="true" />
                    )}
                  </Button>
                ))}
              </div>
              <div className="vs-form-grid vs-ea-form-grid">
                <div className="vs-theme-color">
                  <FormField
                    label="สีหลัก"
                    error={invalidBrand ? 'สีต้องอยู่ในรูปแบบ #RRGGBB' : undefined}
                  >
                    <Input
                      id="theme-brand"
                      placeholder={presetColors[draft.theme.preset]}
                      maxLength={7}
                      spellCheck={false}
                      value={draft.theme.brand ?? ''}
                      onChange={(ev) => updateTheme({ brand: ev.target.value || undefined })}
                    />
                  </FormField>
                  <div className="vs-theme-picker">
                    <Input
                      type="color"
                      aria-label="จานสี"
                      id="theme-color-picker"
                      value={effectiveColor}
                      onChange={(ev) => updateTheme({ brand: ev.target.value })}
                    />
                    <label htmlFor="theme-color-picker">
                      <Pipette size={16} aria-hidden="true" />
                    </label>
                  </div>
                </div>
                <div className="vs-field vs-stack">
                  <p className="vs-theme-field-label" id="theme-mode-label">
                    โหมดสี
                  </p>
                  <div className="vs-theme-segment" role="group" aria-labelledby="theme-mode-label">
                    <Button
                      aria-pressed={draft.theme.mode === 'light'}
                      onClick={() => updateTheme({ mode: 'light' })}
                    >
                      <Sun size={16} aria-hidden="true" /> สว่าง
                    </Button>
                    <Button
                      aria-pressed={draft.theme.mode === 'dark'}
                      onClick={() => updateTheme({ mode: 'dark' })}
                    >
                      <Moon size={16} aria-hidden="true" /> มืด
                    </Button>
                  </div>
                </div>
              </div>
              {!invalidBrand && (
                <p className="vs-theme-contrast">
                  <Check size={16} aria-hidden="true" />
                  คอนทราสต์ข้อความบนปุ่มผ่าน WCAG AA · {onBrandContrast(effectiveColor).toFixed(2)}:1
                </p>
              )}
            </section>
            <section className="vs-stack vs-theme-section" id="theme-assets">
              <h2>ภาพและกราฟิกงาน</h2>
              <div className="vs-form-grid vs-ea-assets">
                {assets.map(([key, label, title]) => (
                  <ImageField
                    key={`${key}-${fileReset}`}
                    label={label}
                    compactTitle={title}
                    byteLimit={mode === 'real' ? 2 * 1024 * 1024 : undefined}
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
            </section>
          </fieldset>
          <div className="vs-theme-save">
            <div className="vs-actions">
              <Button
                primary
                type="submit"
                disabled={readOnly || (!dirty && !partialSave) || fileReads > 0 || save.isPending}
              >
                {save.isPending
                  ? 'กำลังบันทึก…'
                  : mode === 'real'
                    ? 'บันทึกการเปลี่ยนแปลง'
                    : 'บันทึกธีม (จำลอง)'}
              </Button>
              <Button
                disabled={readOnly || save.isPending || !dirty || fileReads > 0}
                onClick={() => setConfirmation({})}
              >
                ยกเลิกการแก้ไข
              </Button>
              <Action className="vs-theme-back" href={eventPath(event.slug, '/manage')}>
                <ArrowLeft size={16} aria-hidden="true" /> กลับสู่ภาพรวม
              </Action>
            </div>
            <span className="vs-muted" role="status">
              {save.isPending
                ? 'กำลังบันทึก…'
                : fileReads
                  ? 'กำลังอ่านรูปภาพ…'
                  : dirty
                    ? 'ยังไม่ได้บันทึก'
                    : ''}
            </span>
          </div>
        </form>
        <aside
          className="vs-preview vs-theme-preview vs-card vs-stack"
          id="theme-preview"
          tabIndex={-1}
          aria-label="ตัวอย่างธีม"
        >
          <h2>{device === 'phone' ? 'ตัวอย่างบนมือถือ' : 'ตัวอย่างบนเว็บไซต์'} (Live Preview)</h2>
          <div
            className="vs-theme-segment vs-theme-devices"
            role="group"
            aria-label="ขนาดหน้าตัวอย่าง"
          >
            <Button aria-pressed={device === 'phone'} onClick={() => setDevice('phone')}>
              <Smartphone size={16} aria-hidden="true" /> มือถือ
            </Button>
            <Button aria-pressed={device === 'web'} onClick={() => setDevice('web')}>
              <Laptop size={16} aria-hidden="true" /> เว็บไซต์
            </Button>
          </div>
          <div className="vs-theme-device" data-device={device}>
            <ThemeScope className="vs-theme-device-screen vs-surface" theme={previewTheme} preview>
              <div className="vs-theme-device-chrome" aria-hidden="true">
                {device === 'phone' ? (
                  <span className="vs-theme-phone-camera" />
                ) : (
                  <>
                    <span className="vs-theme-window-dots">
                      <i />
                      <i />
                      <i />
                    </span>
                    {preview.theme.assets?.favicon && (
                      <img src={preview.theme.assets.favicon.src} alt="" width={14} height={14} />
                    )}
                    <span>{eventPath(event.slug)}</span>
                  </>
                )}
              </div>
              <div className="vs-public-header">
                <span className="vs-brand">
                  <span className="vs-art vs-art-brand" aria-hidden="true" /> versport
                </span>
                {preview.theme.assets?.logo && (
                  <img src={preview.theme.assets.logo.src} alt="" width={30} height={30} />
                )}
              </div>
              <h3 className="vs-theme-device-title">{preview.title || 'ชื่องานกีฬา'}</h3>
              <Hero
                event={{
                  ...preview,
                  theme: {
                    ...preview.theme,
                    assets: {
                      ...preview.theme.assets,
                      banner: preview.theme.assets?.banner ?? {
                        name: 'ภาพสนามตัวอย่าง',
                        src: '/images/auth-stadium.jpg',
                      },
                    },
                  },
                }}
              />
              <div className="vs-theme-preview-content">
                <span className="vs-button vs-primary">
                  ดูตารางการแข่งขัน <ArrowRight size={16} aria-hidden="true" />
                </span>
                <div className="vs-theme-example-match">
                  <strong>ตัวอย่างการแข่งขัน</strong>
                  <div>
                    <span>
                      {preview.teamLabel || 'ทีม'}แดง – {preview.teamLabel || 'ทีม'}เขียว
                    </span>
                    <span className="vs-muted">14:00 น.</span>
                  </div>
                </div>
              </div>
              <PublicNav slug={event.slug} selected="schedule" preview />
            </ThemeScope>
          </div>
          <div className="vs-theme-preview-footer">
            <label>
              <span className="sr-only">เวอร์ชันตัวอย่าง</span>
              <Select
                value={showSaved ? 'saved' : 'draft'}
                onChange={(ev) => setShowSaved(ev.target.value === 'saved')}
              >
                <option value="draft">ฉบับร่าง</option>
                <option value="saved">ที่บันทึกแล้ว</option>
              </Select>
            </label>
            {publicEvent && <Action href={eventPath(event.slug)}>เปิดหน้าเว็บงานกีฬา</Action>}
          </div>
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
