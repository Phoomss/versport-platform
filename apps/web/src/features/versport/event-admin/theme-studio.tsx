'use client';

import { Card } from '@/components/ui/card';

import { ShadcnTextarea as Textarea } from '@/components/ui/textarea';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Laptop,
  Moon,
  Pipette,
  RotateCcw,
  Share2,
  Smartphone,
  Sun,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuthMode } from '../auth/provider';
import {
  AdapterError,
  eventFonts,
  presets,
  type EventSocialCardSettings,
  type EventTheme,
  type SportEvent,
  type VersportAdapter,
} from '../contracts';
import { Button, FormField, Input, Select } from '../primitives';
import { eventPath, type ScreenRoute } from '../routes';
import {
  contrastText,
  defaultSocialCardSettings,
  onBrandContrast,
  opaqueHex,
  presetColors,
} from '../theme';
import { ThemeScope } from '../theme-scope';
import { Action, ErrorNotice, EventIdentity, Hero, Modal, Notice, PublicNav } from '../ui';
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

type AssetKey = keyof NonNullable<EventTheme['assets']>;

function withAsset(
  draft: ThemeDraft,
  key: AssetKey,
  asset?: { name: string; src: string },
): ThemeDraft {
  const nextAssets = { ...draft.theme.assets };
  if (asset) nextAssets[key] = asset;
  else delete nextAssets[key];
  return {
    ...draft,
    theme: { ...draft.theme, assets: Object.keys(nextAssets).length ? nextAssets : undefined },
  };
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
}

function SocialCardLivePreview({
  preview,
  effectiveColor,
  statusMode = 'finished',
}: {
  preview: ThemeDraft;
  effectiveColor: string;
  statusMode?: 'finished' | 'live' | 'scheduled';
}) {
  const sc = preview.theme.socialCard ?? defaultSocialCardSettings;
  const bgUrl =
    sc.backgroundMode === 'solid'
      ? undefined
      : sc.backgroundMode === 'hero_banner'
        ? preview.theme.assets?.banner?.src
        : sc.backgroundMode === 'custom'
          ? preview.theme.assets?.socialCardBg?.src
          : (preview.theme.assets?.socialCardBg?.src ?? preview.theme.assets?.banner?.src);
  const logoUrl = sc.showEventLogo
    ? (preview.theme.assets?.socialCardLogo?.src ?? preview.theme.assets?.logo?.src)
    : undefined;
  const accent =
    sc.accentColor && opaqueHex.test(sc.accentColor.trim())
      ? sc.accentColor.trim().toUpperCase()
      : effectiveColor;
  const baseBg =
    sc.backgroundColor && opaqueHex.test(sc.backgroundColor.trim())
      ? sc.backgroundColor.trim().toUpperCase()
      : '#0B0E0B';
  const scrimAlpha = Math.min(0.9, Math.max(0, sc.overlayOpacity / 100));
  const title = sc.headerTitle?.trim() || preview.title || 'ชื่องานกีฬา';
  const subtitle = sc.headerSubtitle?.trim() || preview.institution || 'สถาบันเจ้าภาพ';
  const statusPreset =
    statusMode === 'live'
      ? {
          headline: 'LIVE NOW',
          bannerDefault: 'LIVE MATCH',
          score: '2 : 1',
          pill: 'LIVE',
          pillBg: '#EF4444',
          pillFg: '#FFFFFF',
        }
      : statusMode === 'scheduled'
        ? {
            headline: 'MATCH DAY',
            bannerDefault: 'MATCH SCHEDULE',
            score: 'VS',
            pill: 'UPCOMING',
            pillBg: '#334155',
            pillFg: '#F8FAFC',
          }
        : {
            headline: 'FULL TIME',
            bannerDefault: 'MATCH RESULT',
            score: '3 : 2',
            pill: 'FINAL RESULT',
            pillBg: accent,
            pillFg: contrastText(accent),
          };
  const bannerLabel = sc.bannerLabel?.trim() || statusPreset.bannerDefault;
  const tagline = sc.footerTagline?.trim() || 'EVERY SPORT. EVERY SCALE.';

  return (
    <div
      className="relative aspect-square w-full overflow-hidden rounded-xl border border-border text-white select-none"
      style={{ backgroundColor: baseBg }}
    >
      {bgUrl && (
        <img
          src={bgUrl}
          alt=""
          className="absolute inset-0 h-full w-full scale-105 object-cover"
          style={{ filter: `blur(${Math.max(0, Math.round(sc.backgroundBlur / 2))}px)` }}
        />
      )}
      <div
        className="absolute inset-0"
        style={{
          background: bgUrl
            ? `linear-gradient(180deg, ${hexToRgba(baseBg, Math.min(0.95, scrimAlpha + 0.1))} 0%, ${hexToRgba(baseBg, scrimAlpha)} 50%, ${hexToRgba(baseBg, Math.min(0.95, scrimAlpha + 0.14))} 100%)`
            : `radial-gradient(circle at 50% 45%, ${accent}33 0%, transparent 65%)`,
        }}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <g stroke={accent} strokeOpacity="0.16" strokeWidth="0.35" fill="none">
          <path d="M 0 17 L 50 2 L 100 17" />
          <path d="M 0 22 L 50 5 L 100 22" />
          <path d="M 0 24 L 100 24" />
        </g>
        <g stroke={accent} strokeOpacity="0.09" strokeWidth="0.3">
          <line x1="-10" y1="100" x2="25" y2="24" />
          <line x1="15" y1="100" x2="50" y2="24" />
          <line x1="40" y1="100" x2="75" y2="24" />
          <line x1="65" y1="100" x2="100" y2="24" />
        </g>
      </svg>
      <div className="relative flex h-full flex-col justify-between p-3.5 text-[11px]">
        <div className="flex items-center gap-2.5">
          {sc.showEventLogo &&
            (logoUrl ? (
              <div className="flex h-10 max-w-[92px] shrink-0 items-center rounded-lg border border-white/25 bg-white/15 px-2 py-1">
                <img src={logoUrl} alt="" className="max-h-full max-w-full object-contain" />
              </div>
            ) : (
              <div
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sm font-black"
                style={{ backgroundColor: accent, color: contrastText(accent) }}
              >
                V
              </div>
            ))}
          <div className="min-w-0 leading-tight">
            <div className="truncate text-[10px] text-white/80">{title}</div>
            <div className="truncate text-[11px] font-bold text-white">{subtitle}</div>
          </div>
        </div>

        <div
          className="mx-auto w-full rounded-full border bg-black/70 px-3 py-1 text-center text-[10px] font-medium tracking-wider"
          style={{ borderColor: `${accent}55` }}
        >
          {bannerLabel} • 2026
        </div>

        <div className="text-center leading-tight">
          <div className="text-2xl font-black tracking-tight">{statusPreset.headline}</div>
          <div className="text-[11px] font-bold" style={{ color: accent }}>
            ฟุตบอล • ชาย
          </div>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-center">
          <div className="relative flex flex-col items-center gap-1">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-3 h-20 w-20 rounded-full blur-xl"
              style={{
                background: 'radial-gradient(circle, rgba(219,39,119,0.58) 0%, transparent 72%)',
              }}
            />
            {sc.showTeamLogos ? (
              <div className="relative grid h-12 w-12 place-items-center rounded-full border-2 border-pink-500 bg-white/95 text-[10px] font-black text-slate-900">
                LOGO A
              </div>
            ) : (
              <div className="relative grid h-12 w-10 place-items-center rounded-b-xl rounded-t-md border-2 border-white/85 bg-pink-600 text-[10px] font-extrabold text-white">
                ทีม A
              </div>
            )}
            <span className="relative truncate text-[10px] font-bold">ทีมเหย้า</span>
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <div className="text-2xl font-black tabular-nums">{statusPreset.score}</div>
            <span
              className="rounded-full px-2.5 py-0.5 text-[9px] font-extrabold"
              style={{ backgroundColor: statusPreset.pillBg, color: statusPreset.pillFg }}
            >
              {statusPreset.pill}
            </span>
          </div>
          <div className="relative flex flex-col items-center gap-1">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-3 h-20 w-20 rounded-full blur-xl"
              style={{
                background: 'radial-gradient(circle, rgba(217,119,6,0.58) 0%, transparent 72%)',
              }}
            />
            {sc.showTeamLogos ? (
              <div className="relative grid h-12 w-12 place-items-center rounded-full border-2 border-amber-500 bg-white/95 text-[10px] font-black text-slate-900">
                LOGO B
              </div>
            ) : (
              <div className="relative grid h-12 w-10 place-items-center rounded-b-xl rounded-t-md border-2 border-white/85 bg-amber-600 text-[10px] font-extrabold text-white">
                ทีม B
              </div>
            )}
            <span className="relative truncate text-[10px] font-bold">ทีมเยือน</span>
          </div>
        </div>

        {sc.showVenue && (
          <div className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1.5 text-center leading-snug">
            <div className="truncate text-[10px] font-bold">ฟุตบอล ชาย • รอบ 2 • แมตช์ 2</div>
            <div className="truncate text-[9px] text-white/80">24 ธันวาคม 2569 • สนามกีฬาหลัก</div>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-white/15 pt-1.5 text-[9px] text-white/70">
          <span className="truncate">{tagline}</span>
          {sc.showVersportBadge && (
            <span className="flex items-center gap-1 font-bold text-white">
              <span className="font-black" style={{ color: accent }}>
                V
              </span>
              versport
            </span>
          )}
        </div>
      </div>
    </div>
  );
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
  const socialCard = draft.theme.socialCard ?? defaultSocialCardSettings;
  const socialAccent = socialCard.accentColor?.trim();
  const socialBg = socialCard.backgroundColor?.trim();
  const invalidSocialAccent = Boolean(socialAccent && !opaqueHex.test(socialAccent));
  const invalidSocialBg = Boolean(socialBg && !opaqueHex.test(socialBg));
  const [showSaved, setShowSaved] = useState(false);
  const [device, setDevice] = useState<'phone' | 'web' | 'social'>('phone');
  const [socialPreviewStatus, setSocialPreviewStatus] = useState<'finished' | 'live' | 'scheduled'>(
    'finished',
  );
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
  function updateSocialCard(patch: Partial<EventSocialCardSettings>) {
    setDraft((current) => ({
      ...current,
      theme: {
        ...current.theme,
        socialCard: {
          ...(current.theme.socialCard ?? defaultSocialCardSettings),
          ...patch,
        },
      },
    }));
    setSuccess(false);
    setShowSaved(false);
  }
  function resetSocialCard() {
    setDraft((current) => {
      const nextAssets = { ...current.theme.assets };
      delete nextAssets.socialCardLogo;
      delete nextAssets.socialCardBg;
      return {
        ...current,
        theme: {
          ...current.theme,
          assets: Object.keys(nextAssets).length ? nextAssets : undefined,
          socialCard: { ...defaultSocialCardSettings },
        },
      };
    });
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
      theme: {
        ...draft.theme,
        brand: brand?.toUpperCase() || undefined,
        ...(draft.theme.socialCard
          ? {
              socialCard: {
                ...draft.theme.socialCard,
                accentColor: socialAccent?.toUpperCase() || undefined,
                backgroundColor: socialBg?.toUpperCase() || undefined,
              },
            }
          : {}),
      },
    };
    if (invalidBrand) {
      document.getElementById('theme-brand')?.focus();
      setError(new AdapterError('VALIDATION', 'สีต้องอยู่ในรูปแบบ #RRGGBB', ['brand']));
      return;
    }
    if (invalidSocialAccent) {
      document.getElementById('social-card-accent')?.focus();
      setError(new AdapterError('VALIDATION', 'สีเน้นบนการ์ดต้องอยู่ในรูปแบบ #RRGGBB'));
      return;
    }
    if (invalidSocialBg) {
      document.getElementById('social-card-bg')?.focus();
      setError(new AdapterError('VALIDATION', 'สีพื้นหลังบนการ์ดต้องอยู่ในรูปแบบ #RRGGBB'));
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

  function changeAsset(key: AssetKey, asset?: { name: string; src: string }) {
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
      <div className="grid grid-cols-1 items-stretch gap-[clamp(1rem,1.6vw,1.75rem)] min-[1001px]:grid-cols-[minmax(0,1.52fr)_minmax(300px,1fr)]">
        <Card asChild>
          <form
            className="grid min-w-0 content-start gap-3 rounded-[0.9rem] bg-card p-[clamp(1rem,1.65vw,1.85rem)] [overflow-wrap:anywhere] [&_input:not([type=checkbox]):not([type=color]):not([type=range])]:rounded-[0.55rem] [&_input:not([type=checkbox]):not([type=color]):not([type=range])]:border-border [&_select]:rounded-[0.55rem] [&_select]:border-border"
            onSubmit={submit}
            noValidate
          >
            <a
              className="inline-flex min-h-11 items-center justify-self-start gap-[0.4rem] text-foreground underline min-[1001px]:hidden"
              href="#theme-preview"
            >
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
            <fieldset
              className="grid min-w-0 content-start gap-3 border-0 p-0"
              disabled={readOnly || save.isPending}
            >
              <section
                className="grid min-w-0 content-start gap-[0.85rem] [&+section]:border-t [&+section]:border-border [&+section]:pt-[1.15rem]"
                id="theme-identity"
              >
                <h2 className="text-[clamp(1.125rem,1.35vw,1.45rem)] font-[750] leading-[1.35]">
                  ข้อมูลพื้นฐานและฟอนต์
                </h2>
                <div className="grid grid-cols-1 gap-x-[1.15rem] gap-y-[0.8rem] min-[601px]:grid-cols-2">
                  <FormField label="ชื่องาน">
                    <Input
                      required
                      maxLength={255}
                      value={draft.title}
                      onChange={(ev) => update({ title: ev.target.value })}
                    />
                  </FormField>
                  <div className="grid content-start gap-1">
                    <FormField label="คำเรียกทีม">
                      <Input
                        required
                        maxLength={100}
                        aria-describedby="theme-team-label-hint"
                        value={draft.teamLabel}
                        onChange={(ev) => update({ teamLabel: ev.target.value })}
                      />
                    </FormField>
                    <small id="theme-team-label-hint" className="text-sm text-muted-foreground">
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
                <details>
                  <summary className="min-h-11 cursor-pointer py-[0.6rem] text-[0.825rem] font-[650] text-muted-foreground">
                    รายละเอียดและช่วงเวลาของงาน
                  </summary>
                  <div className="grid content-start gap-3">
                    <FormField label="รายละเอียดงาน">
                      <Textarea
                        rows={2}
                        maxLength={5000}
                        value={draft.description ?? ''}
                        onChange={(ev) => update({ description: ev.target.value || undefined })}
                      />
                    </FormField>
                    <div className="grid grid-cols-1 gap-x-[1.15rem] gap-y-[0.8rem] min-[601px]:grid-cols-2">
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
                            update({
                              registrationOpenAt: fromBangkok(ev.target.value) ?? undefined,
                            })
                          }
                        />
                      </FormField>
                      <FormField label="ปิดรับสมัคร (กรุงเทพฯ)">
                        <Input
                          type="datetime-local"
                          value={toBangkok(draft.registrationCloseAt)}
                          onChange={(ev) =>
                            update({
                              registrationCloseAt: fromBangkok(ev.target.value) ?? undefined,
                            })
                          }
                        />
                      </FormField>
                    </div>
                  </div>
                </details>
              </section>
              <section
                className="grid min-w-0 content-start gap-[0.85rem] [&+section]:border-t [&+section]:border-border [&+section]:pt-[1.15rem]"
                id="theme-design"
              >
                <h2 className="text-[clamp(1.125rem,1.35vw,1.45rem)] font-[750] leading-[1.35]">
                  สไตล์และโทนสี
                </h2>
                <p className="text-[0.9rem] font-[650]" id="theme-presets-label">
                  ธีมสไตล์
                </p>
                <div
                  className="-mt-[0.45rem] grid grid-cols-[repeat(auto-fit,minmax(76px,1fr))] gap-[0.42rem] min-[1181px]:grid-cols-5 [&>button]:px-[0.45rem] [&>button]:text-[0.82rem] [&>button[aria-pressed=true]]:border-primary [&>button[aria-pressed=true]]:bg-[color-mix(in_srgb,var(--primary)_60%,var(--card))] [&>button[aria-pressed=true]]:text-primary-foreground"
                  role="group"
                  aria-labelledby="theme-presets-label"
                >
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
                <div className="grid grid-cols-1 gap-x-[1.15rem] gap-y-[0.8rem] min-[601px]:grid-cols-2">
                  <div className="relative min-w-0 [&_input[type=text]]:pe-20">
                    <FormField
                      label="สีหลัก"
                      error={invalidBrand ? 'สีต้องอยู่ในรูปแบบ #RRGGBB' : undefined}
                    >
                      <Input
                        id="theme-brand"
                        className="pe-20 placeholder:text-muted-foreground placeholder:opacity-100"
                        placeholder={presetColors[draft.theme.preset]}
                        maxLength={7}
                        spellCheck={false}
                        value={draft.theme.brand ?? ''}
                        onChange={(ev) => updateTheme({ brand: ev.target.value || undefined })}
                      />
                    </FormField>
                    <div className="absolute end-[0.45rem] top-[1.62rem] flex h-11 items-center gap-[0.3rem] [&>input]:min-h-11 [&>input]:w-11 [&>input]:cursor-pointer [&>input]:border-0 [&>input]:bg-transparent [&>input]:p-[0.45rem] [&>input]:shadow-none [&>label]:grid [&>label]:min-h-11 [&>label]:min-w-6 [&>label]:cursor-pointer [&>label]:place-items-center">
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
                  <div className="grid min-w-0 content-start gap-3 text-sm font-[650]">
                    <p className="text-[0.9rem] font-[650]" id="theme-mode-label">
                      โหมดสี
                    </p>
                    <div
                      className="flex gap-[3px] rounded-[0.65rem] bg-muted p-[3px] [&>button]:flex-1 [&>button]:whitespace-nowrap [&>button]:break-normal [&>button]:border-transparent [&>button]:bg-transparent [&>button]:px-[0.65rem] [&>button]:text-[0.85rem] [&>button]:shadow-none [&>button[aria-pressed=true]]:bg-card [&>button[aria-pressed=true]]:shadow-sm"
                      role="group"
                      aria-labelledby="theme-mode-label"
                    >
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
                  <p className="inline-flex items-center justify-self-start gap-[0.4rem] rounded-[0.45rem] bg-[var(--success-surface)] px-[0.55rem] py-[0.28rem] text-[0.8rem] text-[var(--success-text)]">
                    <Check size={16} aria-hidden="true" />
                    คอนทราสต์ข้อความบนปุ่มผ่าน WCAG AA · {onBrandContrast(effectiveColor).toFixed(2)}:1
                  </p>
                )}
              </section>
              <section
                className="grid min-w-0 content-start gap-[0.85rem] [&+section]:border-t [&+section]:border-border [&+section]:pt-[1.15rem]"
                id="theme-assets"
              >
                <h2 className="text-[clamp(1.125rem,1.35vw,1.45rem)] font-[750] leading-[1.35]">
                  ภาพและกราฟิกงาน
                </h2>
                <div className="grid grid-cols-1 gap-[0.8rem] min-[521px]:grid-cols-3">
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
                <p className="text-sm text-muted-foreground">
                  {mode === 'real'
                    ? 'PNG, JPEG หรือ WebP สูงสุด 2 MB · อัปโหลดไปยังพื้นที่เก็บไฟล์ของระบบเมื่อบันทึก'
                    : 'PNG, JPEG หรือ WebP สูงสุด 2 MB · ดูภาพตัวอย่างในเครื่อง'}
                </p>
              </section>
              <section
                className="grid min-w-0 content-start gap-[0.85rem] [&+section]:border-t [&+section]:border-border [&+section]:pt-[1.15rem]"
                id="theme-social-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-[clamp(1.125rem,1.35vw,1.45rem)] font-[750] leading-[1.35]">
                      การ์ดแชร์ผลแข่งขัน (Social Card)
                    </h2>
                    <p className="text-[0.82rem] text-muted-foreground">
                      กำหนดโลโก้ พื้นหลัง โทนสี และข้อความเฉพาะของการ์ดแชร์ผลแข่งขัน 1080×1080
                    </p>
                  </div>
                  <Button type="button" onClick={resetSocialCard}>
                    <RotateCcw size={15} aria-hidden="true" /> รีเซ็ตค่าการ์ดเริ่มต้น
                  </Button>
                </div>

                <div className="grid grid-cols-1 items-start gap-4 min-[760px]:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
                  <div className="grid gap-2.5 rounded-xl border border-border/80 bg-muted/30 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[0.82rem] font-semibold text-foreground">
                        พรีวิวการ์ดแชร์ผลแข่งขัน
                      </span>
                      <div
                        className="inline-flex gap-1 rounded-lg bg-muted p-0.5"
                        role="group"
                        aria-label="สถานะตัวอย่างการ์ด"
                      >
                        {(
                          [
                            ['finished', 'จบแข่ง'],
                            ['live', 'สด'],
                            ['scheduled', 'รอแข่ง'],
                          ] as const
                        ).map(([key, label]) => (
                          <button
                            key={key}
                            type="button"
                            aria-pressed={socialPreviewStatus === key}
                            onClick={() => setSocialPreviewStatus(key)}
                            className="min-h-7 cursor-pointer rounded-md px-2 text-[0.72rem] font-semibold transition-colors aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-xs text-muted-foreground hover:text-foreground"
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <SocialCardLivePreview
                      preview={draft}
                      effectiveColor={effectiveColor}
                      statusMode={socialPreviewStatus}
                    />
                    <p className="text-center text-[0.75rem] text-muted-foreground">
                      ขนาดจริง 1080×1080 px · อัปเดตอัตโนมัติตามค่าที่ตั้ง
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-[0.8rem]">
                    <ImageField
                      key={`socialCardLogo-${fileReset}`}
                      label="โลโก้การ์ดผลแข่ง"
                      compactTitle="โลโก้การ์ด (ถ้าไม่ใส่จะใช้โลโก้งาน)"
                      byteLimit={mode === 'real' ? 2 * 1024 * 1024 : undefined}
                      asset={draft.theme.assets?.socialCardLogo}
                      disabled={readOnly}
                      onChange={(asset) => changeAsset('socialCardLogo', asset)}
                      onReading={(change) => setFileReads((count) => count + change)}
                    />
                    <ImageField
                      key={`socialCardBg-${fileReset}`}
                      label="พื้นหลังการ์ดผลแข่ง"
                      compactTitle="ภาพพื้นหลังการ์ด (ถ้าไม่ใส่จะใช้แบนเนอร์หลัก)"
                      byteLimit={mode === 'real' ? 2 * 1024 * 1024 : undefined}
                      asset={draft.theme.assets?.socialCardBg}
                      disabled={readOnly}
                      onChange={(asset) => changeAsset('socialCardBg', asset)}
                      onReading={(change) => setFileReads((count) => count + change)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-x-[1.15rem] gap-y-[0.8rem] min-[601px]:grid-cols-2">
                  <FormField label="รูปแบบพื้นหลังการ์ด">
                    <Select
                      value={socialCard.backgroundMode}
                      onChange={(ev) =>
                        updateSocialCard({
                          backgroundMode: ev.target
                            .value as EventSocialCardSettings['backgroundMode'],
                        })
                      }
                    >
                      <option value="auto">อัตโนมัติ (ภาพการ์ด → แบนเนอร์งาน → สีพื้น)</option>
                      <option value="custom">ใช้ภาพพื้นหลังการ์ดที่อัปโหลดเท่านั้น</option>
                      <option value="hero_banner">ใช้แบนเนอร์หลักของงาน</option>
                      <option value="solid">พื้นหลังสีทึบ (ไม่ใช้ภาพ)</option>
                    </Select>
                  </FormField>

                  <div className="grid grid-cols-2 gap-3">
                    <FormField label={`ความเบลอพื้นหลัง (${socialCard.backgroundBlur} px)`}>
                      <Input
                        type="range"
                        min={0}
                        max={24}
                        value={socialCard.backgroundBlur}
                        onChange={(ev) =>
                          updateSocialCard({ backgroundBlur: Number(ev.target.value) })
                        }
                      />
                    </FormField>
                    <FormField label={`ความเข้มพื้นหลัง (${socialCard.overlayOpacity}%)`}>
                      <Input
                        type="range"
                        min={0}
                        max={90}
                        value={socialCard.overlayOpacity}
                        onChange={(ev) =>
                          updateSocialCard({ overlayOpacity: Number(ev.target.value) })
                        }
                      />
                    </FormField>
                  </div>

                  <div className="relative min-w-0 [&_input[type=text]]:pe-20">
                    <FormField
                      label="สีเน้นบนการ์ด (เว้นว่างใช้สีหลักงาน)"
                      error={invalidSocialAccent ? 'สีต้องอยู่ในรูปแบบ #RRGGBB' : undefined}
                    >
                      <Input
                        id="social-card-accent"
                        className="pe-20 placeholder:text-muted-foreground placeholder:opacity-100"
                        placeholder={effectiveColor}
                        maxLength={7}
                        spellCheck={false}
                        value={socialCard.accentColor ?? ''}
                        onChange={(ev) =>
                          updateSocialCard({ accentColor: ev.target.value || undefined })
                        }
                      />
                    </FormField>
                    <div className="absolute end-[0.45rem] top-[1.62rem] flex h-11 items-center gap-[0.3rem] [&>input]:min-h-11 [&>input]:w-11 [&>input]:cursor-pointer [&>input]:border-0 [&>input]:bg-transparent [&>input]:p-[0.45rem] [&>input]:shadow-none [&>label]:grid [&>label]:min-h-11 [&>label]:min-w-6 [&>label]:cursor-pointer [&>label]:place-items-center">
                      <Input
                        type="color"
                        aria-label="จานสีเน้นบนการ์ด"
                        id="social-card-accent-picker"
                        value={
                          socialAccent && opaqueHex.test(socialAccent)
                            ? socialAccent
                            : effectiveColor
                        }
                        onChange={(ev) => updateSocialCard({ accentColor: ev.target.value })}
                      />
                      <label htmlFor="social-card-accent-picker">
                        <Pipette size={16} aria-hidden="true" />
                      </label>
                    </div>
                  </div>

                  <div className="relative min-w-0 [&_input[type=text]]:pe-20">
                    <FormField
                      label="สีพื้นหลังหลัก (เว้นว่างใช้สีเข้มมาตรฐาน)"
                      error={invalidSocialBg ? 'สีต้องอยู่ในรูปแบบ #RRGGBB' : undefined}
                    >
                      <Input
                        id="social-card-bg"
                        className="pe-20 placeholder:text-muted-foreground placeholder:opacity-100"
                        placeholder="#0B0E0B"
                        maxLength={7}
                        spellCheck={false}
                        value={socialCard.backgroundColor ?? ''}
                        onChange={(ev) =>
                          updateSocialCard({ backgroundColor: ev.target.value || undefined })
                        }
                      />
                    </FormField>
                    <div className="absolute end-[0.45rem] top-[1.62rem] flex h-11 items-center gap-[0.3rem] [&>input]:min-h-11 [&>input]:w-11 [&>input]:cursor-pointer [&>input]:border-0 [&>input]:bg-transparent [&>input]:p-[0.45rem] [&>input]:shadow-none [&>label]:grid [&>label]:min-h-11 [&>label]:min-w-6 [&>label]:cursor-pointer [&>label]:place-items-center">
                      <Input
                        type="color"
                        aria-label="จานสีพื้นหลังการ์ด"
                        id="social-card-bg-picker"
                        value={socialBg && opaqueHex.test(socialBg) ? socialBg : '#0B0E0B'}
                        onChange={(ev) => updateSocialCard({ backgroundColor: ev.target.value })}
                      />
                      <label htmlFor="social-card-bg-picker">
                        <Pipette size={16} aria-hidden="true" />
                      </label>
                    </div>
                  </div>

                  <FormField label="หัวเรื่องบนการ์ด (เว้นว่างใช้ชื่องาน)">
                    <Input
                      maxLength={120}
                      placeholder={draft.title}
                      value={socialCard.headerTitle ?? ''}
                      onChange={(ev) =>
                        updateSocialCard({ headerTitle: ev.target.value || undefined })
                      }
                    />
                  </FormField>
                  <FormField label="ข้อความรองบนการ์ด (เว้นว่างใช้ชื่อสถาบัน)">
                    <Input
                      maxLength={120}
                      placeholder={draft.institution}
                      value={socialCard.headerSubtitle ?? ''}
                      onChange={(ev) =>
                        updateSocialCard({ headerSubtitle: ev.target.value || undefined })
                      }
                    />
                  </FormField>
                  <FormField label="ข้อความแถบด้านบน (เว้นว่างใช้อัตโนมัติ)">
                    <Input
                      maxLength={80}
                      placeholder="MATCH RESULT"
                      value={socialCard.bannerLabel ?? ''}
                      onChange={(ev) =>
                        updateSocialCard({ bannerLabel: ev.target.value || undefined })
                      }
                    />
                  </FormField>
                  <FormField label="ข้อความท้ายการ์ด (เว้นว่างใช้ค่าเริ่มต้น)">
                    <Input
                      maxLength={120}
                      placeholder="EVERY SPORT. EVERY SCALE."
                      value={socialCard.footerTagline ?? ''}
                      onChange={(ev) =>
                        updateSocialCard({ footerTagline: ev.target.value || undefined })
                      }
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 gap-2 min-[521px]:grid-cols-2">
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[0.9rem]">
                    <Input
                      type="checkbox"
                      checked={socialCard.showEventLogo}
                      onChange={(ev) => updateSocialCard({ showEventLogo: ev.target.checked })}
                    />
                    แสดงโลโก้งานบนการ์ด
                  </label>
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[0.9rem]">
                    <Input
                      type="checkbox"
                      checked={socialCard.showTeamLogos}
                      onChange={(ev) => updateSocialCard({ showTeamLogos: ev.target.checked })}
                    />
                    แสดงโลโก้ทีม
                  </label>
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[0.9rem]">
                    <Input
                      type="checkbox"
                      checked={socialCard.showVenue}
                      onChange={(ev) => updateSocialCard({ showVenue: ev.target.checked })}
                    />
                    แสดงแถบข้อมูลรอบและสนาม
                  </label>
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-[0.9rem]">
                    <Input
                      type="checkbox"
                      checked={socialCard.showVersportBadge}
                      onChange={(ev) => updateSocialCard({ showVersportBadge: ev.target.checked })}
                    />
                    แสดงโลโก้ Versport ท้ายการ์ด
                  </label>
                </div>
              </section>
            </fieldset>
            <div className="flex flex-wrap items-center justify-between gap-[0.6rem] border-t border-border pt-[1.15rem]">
              <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
                <Button
                  primary
                  type="submit"
                  className="border-foreground bg-foreground text-background hover:bg-foreground/90"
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
                <Action
                  className="border-transparent bg-transparent shadow-none"
                  href={eventPath(event.slug, '/manage')}
                >
                  <ArrowLeft size={16} aria-hidden="true" /> กลับสู่ภาพรวม
                </Action>
              </div>
              <span className="text-sm text-muted-foreground" role="status">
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
        </Card>
        <Card asChild>
          <aside
            className="grid min-w-0 content-start gap-4 rounded-[0.9rem] bg-card p-[clamp(1rem,1.65vw,1.85rem)] [overflow-wrap:anywhere] max-md:max-w-[385px] min-[1001px]:sticky min-[1001px]:top-20 min-[1001px]:self-start"
            id="theme-preview"
            tabIndex={-1}
            aria-label="ตัวอย่างธีม"
          >
            <h2 className="text-[clamp(1.125rem,1.35vw,1.45rem)] font-[750] leading-[1.35]">
              {device === 'phone'
                ? 'ตัวอย่างบนมือถือ'
                : device === 'web'
                  ? 'ตัวอย่างบนเว็บไซต์'
                  : 'ตัวอย่างการ์ดแชร์ผลแข่งขัน'}{' '}
              (Live Preview)
            </h2>
            <div
              className="flex flex-wrap justify-self-center gap-[3px] rounded-[0.65rem] bg-muted p-[3px] [&>button]:flex-1 [&>button]:whitespace-nowrap [&>button]:break-normal [&>button]:border-transparent [&>button]:bg-transparent [&>button]:px-[0.65rem] [&>button]:text-[0.85rem] [&>button]:shadow-none [&>button[aria-pressed=true]]:bg-card [&>button[aria-pressed=true]]:shadow-sm"
              role="group"
              aria-label="ขนาดหน้าตัวอย่าง"
            >
              <Button aria-pressed={device === 'phone'} onClick={() => setDevice('phone')}>
                <Smartphone size={16} aria-hidden="true" /> มือถือ
              </Button>
              <Button aria-pressed={device === 'web'} onClick={() => setDevice('web')}>
                <Laptop size={16} aria-hidden="true" /> เว็บไซต์
              </Button>
              <Button aria-pressed={device === 'social'} onClick={() => setDevice('social')}>
                <Share2 size={16} aria-hidden="true" /> การ์ดแชร์ผล
              </Button>
            </div>
            {device === 'social' ? (
              <SocialCardLivePreview
                preview={preview}
                effectiveColor={effectiveColor}
                statusMode={socialPreviewStatus}
              />
            ) : (
              <div
                className="group min-w-0 w-full max-w-[310px] justify-self-center rounded-[2.55rem] border border-foreground/80 bg-foreground p-1.5 shadow-[0_0_0_2px_var(--border)] data-[device=web]:max-w-none data-[device=web]:rounded-xl data-[device=web]:border-border data-[device=web]:bg-muted data-[device=web]:p-0 data-[device=web]:shadow-none"
                data-device={device}
              >
                <ThemeScope
                  className={
                    device === 'phone'
                      ? 'min-h-0 min-w-0 overflow-hidden rounded-[2.12rem] bg-background font-sans text-foreground'
                      : 'min-h-0 min-w-0 overflow-hidden rounded-[inherit] bg-background font-sans text-foreground'
                  }
                  theme={previewTheme}
                  preview
                >
                  <div
                    className="flex min-h-[29px] items-center justify-center gap-[0.45rem] px-[0.7rem] py-[0.35rem] text-[0.72rem] text-muted-foreground group-data-[device=web]:justify-start group-data-[device=web]:bg-muted group-data-[device=web]:[overflow-wrap:anywhere]"
                    aria-hidden="true"
                  >
                    {device === 'phone' ? (
                      <span className="h-4 w-[28%] rounded-[18px] bg-black" />
                    ) : (
                      <>
                        <span className="inline-flex gap-[3px] [&>i]:size-1.5 [&>i]:rounded-full [&>i]:bg-muted-foreground">
                          <i />
                          <i />
                          <i />
                        </span>
                        {preview.theme.assets?.favicon && (
                          <img
                            src={preview.theme.assets.favicon.src}
                            alt=""
                            width={14}
                            height={14}
                          />
                        )}
                        <span>{eventPath(event.slug)}</span>
                      </>
                    )}
                  </div>
                  <div className="flex min-h-12 items-center gap-3 border-b border-border bg-card px-3 py-[0.45rem]">
                    <h3 className="flex min-w-0 items-center gap-3 text-base font-[750] leading-[1.4]">
                      <EventIdentity title={preview.title} theme={preview.theme} />
                    </h3>
                  </div>
                  <Hero
                    compact
                    event={{
                      ...preview,
                      theme: {
                        ...preview.theme,
                        assets: {
                          ...preview.theme.assets,
                          banner: preview.theme.assets?.banner ?? {
                            name: 'ภาพสนามตัวอย่าง',
                            src: '/images/auth-stadium.webp',
                          },
                        },
                      },
                    }}
                  />
                  <div className="grid gap-[0.7rem] p-[0.7rem]">
                    <span className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-normal rounded-xl border border-transparent bg-primary px-4 py-2 text-center text-[0.95rem] font-semibold text-primary-foreground shadow-sm">
                      ดูตารางการแข่งขัน <ArrowRight size={16} aria-hidden="true" />
                    </span>
                    <div className="grid gap-[0.55rem] rounded-[0.6rem] border border-border bg-card p-[0.65rem] text-[0.8rem] [&>div]:flex [&>div]:justify-between [&>div]:gap-[0.4rem] [&>div]:border-t [&>div]:border-border [&>div]:pt-2">
                      <strong>ตัวอย่างการแข่งขัน</strong>
                      <div>
                        <span>
                          {preview.teamLabel || 'ทีม'}แดง – {preview.teamLabel || 'ทีม'}เขียว
                        </span>
                        <span className="text-sm text-muted-foreground">14:00 น.</span>
                      </div>
                    </div>
                  </div>
                  <PublicNav slug={event.slug} selected="schedule" preview />
                  {device === 'phone' && (
                    <div
                      aria-hidden="true"
                      className="mx-auto mb-[0.4rem] mt-1 h-1 w-[32%] rounded bg-foreground"
                    />
                  )}
                </ThemeScope>
              </div>
            )}
            <div className="flex flex-wrap justify-center gap-2">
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
        </Card>
      </div>
      {confirmation && (
        <Modal
          title={confirmation.href ? 'ยังไม่ได้บันทึกธีม' : 'ยกเลิกการแก้ไขธีม'}
          onClose={() => setConfirmation(undefined)}
        >
          <Notice kind="warning">การเปลี่ยนแปลงในฉบับร่างจะหายไป</Notice>
          <div className="flex flex-wrap items-end gap-2 [&>*]:flex-auto">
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
