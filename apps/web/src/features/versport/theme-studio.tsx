'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  AdapterError,
  eventFonts,
  presets,
  type EventTheme,
  type SportEvent,
  type VersportAdapter,
} from './contracts';
import { contrastText, opaqueHex } from './theme';
import { ThemeScope } from './theme-scope';
import { Action, Brand, ErrorNotice, Field, Hero, Modal, Notice, PublicNav } from './ui';
import { eventPath } from './routes';

export async function readDemoFile(file: File, allowed: readonly string[]) {
  if (file.size === 0 || file.size > 2_000_000 || !allowed.includes(file.type))
    throw new AdapterError('VALIDATION', 'ชนิดไฟล์ไม่รองรับหรือขนาดเกิน 2 MB');
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const prefix = new TextDecoder('ascii').decode(bytes);
  const valid = {
    'application/pdf': prefix.startsWith('%PDF-'),
    'image/png': bytes[0] === 0x89 && prefix.slice(1, 4) === 'PNG',
    'image/jpeg': bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
    'image/webp': prefix.startsWith('RIFF') && prefix.slice(8, 12) === 'WEBP',
  };
  if (!valid[file.type as keyof typeof valid]) {
    throw new AdapterError('VALIDATION', 'เนื้อหาไฟล์ไม่ตรงกับชนิดที่เลือก');
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new AdapterError('VALIDATION', 'อ่านไฟล์ไม่สำเร็จ'));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

export function ThemeStudio({
  event,
  adapter,
  refresh,
}: {
  event: SportEvent;
  adapter: VersportAdapter;
  refresh: () => Promise<void>;
}) {
  const [draft, setDraft] = useState({
    title: event.title,
    teamLabel: event.teamLabel,
    theme: event.theme,
  });
  const [error, setError] = useState<unknown>();
  const [pendingFiles, setPendingFiles] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const readOnly = event.status === 'archived' || event.status === 'suspended';
  const dirty =
    JSON.stringify(draft) !==
    JSON.stringify({ title: event.title, teamLabel: event.teamLabel, theme: event.theme });
  const save = useMutation({
    mutationFn: async (next: typeof draft) => {
      await adapter.saveTheme(event.slug, next);
      await refresh();
    },
    retry: false,
  });
  function setTheme(patch: Partial<EventTheme>) {
    setDraft((current) => ({ ...current, theme: { ...current.theme, ...patch } }));
  }
  async function upload(key: 'logo' | 'banner' | 'favicon', e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(undefined);
    setPendingFiles((count) => count + 1);
    try {
      const src = await readDemoFile(file, ['image/png', 'image/jpeg', 'image/webp']);
      setDraft((current) => ({
        ...current,
        theme: {
          ...current.theme,
          assets: { ...current.theme.assets, [key]: { name: file.name, src } },
        },
      }));
    } catch (cause) {
      setError(cause);
      e.target.value = '';
    } finally {
      setPendingFiles((count) => count - 1);
    }
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const brand = draft.theme.brand?.trim();
    if (brand && !opaqueHex.test(brand)) {
      setError(new AdapterError('VALIDATION', 'สีต้องอยู่ในรูปแบบ #RRGGBB'));
      return;
    }
    setError(undefined);
    const next = {
      title: draft.title.trim(),
      teamLabel: draft.teamLabel.trim(),
      theme: { ...draft.theme, brand: brand?.toUpperCase() || undefined },
    };
    if (!next.title || !next.teamLabel) {
      setError(new AdapterError('VALIDATION', 'ระบุชื่องานและคำเรียกทีม'));
      return;
    }
    setDraft(next);
    save.mutate(next);
  }
  const brand = draft.theme.brand;
  return (
    <div className="vs-theme-studio">
      <form className="vs-card vs-stack" onSubmit={submit}>
        {readOnly && <Notice>งานนี้เปิดให้อ่านอย่างเดียว</Notice>}
        <fieldset className="vs-stack" disabled={readOnly || save.isPending}>
          <legend>อัตลักษณ์งาน</legend>
          <div className="vs-form-grid">
            <Field label="ชื่องาน">
              <input
                required
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </Field>
            <Field label="คำเรียกทีม">
              <input
                required
                value={draft.teamLabel}
                onChange={(e) => setDraft({ ...draft, teamLabel: e.target.value })}
              />
            </Field>
            <Field label="สีหลัก">
              <input
                placeholder="#C6F432"
                value={brand ?? ''}
                onChange={(e) => setTheme({ brand: e.target.value })}
              />
            </Field>
            <Field label="ฟอนต์">
              <select
                value={draft.theme.font ?? eventFonts[0]}
                onChange={(e) =>
                  setTheme({ font: eventFonts.find((font) => font === e.target.value) })
                }
              >
                {eventFonts.map((font) => (
                  <option key={font}>{font}</option>
                ))}
              </select>
            </Field>
          </div>
          <div className="vs-actions" aria-label="ชุดสี">
            {presets.map((preset) => (
              <button
                type="button"
                className={`vs-button ${draft.theme.preset === preset ? 'vs-primary' : ''}`}
                key={preset}
                aria-pressed={draft.theme.preset === preset}
                onClick={() => setTheme({ preset, brand: undefined })}
              >
                {preset}
              </button>
            ))}
          </div>
          <Field label="โหมด">
            <select
              value={draft.theme.mode}
              onChange={(e) => setTheme({ mode: e.target.value === 'dark' ? 'dark' : 'light' })}
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </Field>
          <div className="vs-form-grid">
            {(['logo', 'banner', 'favicon'] as const).map((key) => (
              <Field
                key={key}
                label={key === 'logo' ? 'โลโก้' : key === 'banner' ? 'Hero Banner' : 'Favicon'}
              >
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => void upload(key, e)}
                />
              </Field>
            ))}
          </div>
          <Notice kind="warning">
            {brand && opaqueHex.test(brand)
              ? `สีข้อความบนปุ่มหลัก ${contrastText(brand)}`
              : 'ระบบเลือกสีข้อความบนปุ่มหลักให้อ่านง่ายโดยอัตโนมัติ'}
          </Notice>
          {error !== undefined && <ErrorNotice error={error} />}
          {save.isError && <ErrorNotice error={save.error} />}
          {save.isSuccess && <Notice kind="success">บันทึกธีมในโหมดตัวอย่างแล้ว</Notice>}
          <div className="vs-actions">
            <button
              className="vs-button vs-primary"
              disabled={!dirty || pendingFiles > 0 || save.isPending}
            >
              บันทึกธีม (จำลอง)
            </button>
            <button
              className="vs-button"
              type="button"
              disabled={!dirty || pendingFiles > 0}
              onClick={() => setConfirm(true)}
            >
              ยกเลิกการแก้ไข
            </button>
          </div>
        </fieldset>
      </form>
      <aside className="vs-preview" aria-label="ตัวอย่างธีม">
        <p className="vs-muted">ตัวอย่างหน้ามือถือ</p>
        <ThemeScope className="vs-preview-phone vs-surface" theme={draft.theme} preview>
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
          <div className="vs-card">
            <strong>
              {draft.teamLabel}วิทยาศาสตร์ — {draft.teamLabel}ครุศาสตร์
            </strong>
            <p>14:00 · สนาม 01</p>
          </div>
          <PublicNav slug={event.slug} selected="schedule" />
        </ThemeScope>
        <p className="vs-muted">{dirty ? 'กำลังดูฉบับร่าง' : 'ธีมที่บันทึกแล้ว'}</p>
      </aside>
      {confirm && (
        <Modal title="ยกเลิกการแก้ไขธีม" onClose={() => setConfirm(false)}>
          <Notice>การเปลี่ยนแปลงในฉบับร่างจะหายไป</Notice>
          <button
            className="vs-button vs-primary"
            onClick={() => {
              setDraft({ title: event.title, teamLabel: event.teamLabel, theme: event.theme });
              setError(undefined);
              setConfirm(false);
            }}
          >
            ทิ้งฉบับร่าง
          </button>
        </Modal>
      )}
    </div>
  );
}
