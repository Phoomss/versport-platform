import type { CSSProperties } from 'react';
import { themeConfigV1Schema, type ThemeConfigV1 } from '@versport/shared';
import { eventFonts, presets, type EventTheme, type Preset, type SportEvent } from './contracts';

export const presetColors: Record<Preset, string> = {
  Athletic: '#C6F432',
  'Sport Tech': '#2563EB',
  Future: '#7C3AED',
  Energy: '#EA580C',
  Universal: '#059669',
};

type EventThemeDto = {
  themeConfig?: unknown;
  logoUrl: string | null;
  heroBannerUrl: string | null;
  faviconUrl: string | null;
};

export function eventThemeFromDto(dto: EventThemeDto): EventTheme {
  const parsed = themeConfigV1Schema.safeParse(dto.themeConfig);
  const config = parsed.success ? parsed.data : undefined;
  const color = config?.primary_color.toUpperCase();
  const preset = presets.find((item) => presetColors[item] === color);
  const assets: NonNullable<EventTheme['assets']> = {};
  if (dto.logoUrl) assets.logo = { name: 'โลโก้ปัจจุบัน', src: dto.logoUrl };
  if (dto.heroBannerUrl) assets.banner = { name: 'แบนเนอร์ปัจจุบัน', src: dto.heroBannerUrl };
  if (dto.faviconUrl) assets.favicon = { name: 'ไอคอนแท็บปัจจุบัน', src: dto.faviconUrl };

  return {
    preset: preset ?? 'Athletic',
    mode: config && contrastText(config.background_color) === '#FFFFFF' ? 'dark' : 'light',
    brand: preset ? undefined : color,
    font: config?.font_family ?? 'Noto Sans Thai',
    assets: Object.keys(assets).length ? assets : undefined,
  };
}

export function eventFromThemeDto(
  dto: EventThemeDto & {
    slug: string;
    name: string;
    institutionName: string;
    description: string | null;
    teamLabel: string;
    status: SportEvent['status'];
    isPublic?: boolean;
    startDate: string | null;
    endDate: string | null;
    registrationOpenAt: string | null;
    registrationCloseAt: string | null;
  },
): SportEvent {
  return {
    slug: dto.slug,
    title: dto.name,
    institution: dto.institutionName,
    description: dto.description ?? undefined,
    startsAt: dto.startDate ?? undefined,
    endsAt: dto.endDate ?? undefined,
    registrationOpenAt: dto.registrationOpenAt ?? undefined,
    registrationCloseAt: dto.registrationCloseAt ?? undefined,
    teamLabel: dto.teamLabel,
    theme: eventThemeFromDto(dto),
    status: dto.status,
    visibility: dto.isPublic === false ? 'private' : 'public',
  };
}

export function themeAppearanceChanged(theme: EventTheme, previous: EventTheme) {
  return (
    theme.preset !== previous.preset ||
    theme.brand !== previous.brand ||
    theme.mode !== previous.mode ||
    theme.font !== previous.font
  );
}

export function themeConfigPatch(
  theme: EventTheme,
  previous: EventTheme,
  stored: unknown,
): ThemeConfigV1 {
  const parsed = themeConfigV1Schema.safeParse(stored);
  const dark = theme.mode === 'dark';
  const config: ThemeConfigV1 = themeConfigV1Schema.parse({ schema_version: 1 });
  return {
    ...config,
    ...(parsed.success ? parsed.data : {}),
    ...(theme.mode !== previous.mode || !parsed.success
      ? {
          secondary_color: dark ? '#E2E8F0' : '#0F172A',
          background_color: dark ? '#0F172A' : '#FFFFFF',
          surface_color: dark ? '#1E293B' : '#F8FAFC',
        }
      : {}),
    ...(theme.preset !== previous.preset || theme.brand !== previous.brand || !parsed.success
      ? { primary_color: theme.brand ?? presetColors[theme.preset] }
      : {}),
    ...(theme.font !== previous.font || !parsed.success
      ? { font_family: themeConfigV1Schema.shape.font_family.parse(theme.font) }
      : {}),
  };
}

export type ThemeSource = Partial<EventTheme>;

export const opaqueHex = /^#[0-9a-f]{6}$/i;

function brandContrasts(background: string) {
  const raw = parseInt(background.slice(1), 16);
  const linear = (byte: number) => {
    const channel = byte / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  };
  const luminance =
    0.2126 * linear(raw >> 16) + 0.7152 * linear((raw >> 8) & 255) + 0.0722 * linear(raw & 255);
  return { black: (luminance + 0.05) / 0.05, white: 1.05 / (luminance + 0.05) };
}

export function contrastText(background: string) {
  const { black, white } = brandContrasts(background);
  return black >= white ? '#000000' : '#FFFFFF';
}

export function onBrandContrast(background: string) {
  const { black, white } = brandContrasts(background);
  return Math.max(black, white);
}

export function resolveTheme({ preset, mode, brand, font }: ThemeSource) {
  const effectivePreset = presets.find((candidate) => candidate === preset) ?? presets[0];
  const effectiveMode = mode === 'dark' ? 'dark' : 'light';
  const effectiveFont = eventFonts.find((candidate) => candidate === font);
  const custom = brand && opaqueHex.test(brand) ? brand.toUpperCase() : undefined;
  const customAccent = custom
    ? effectiveMode === 'dark'
      ? `color-mix(in srgb, ${custom} 78%, #ffffff)`
      : brandContrasts(custom).white >= 4.5
        ? custom
        : `color-mix(in srgb, ${custom} 72%, #111710)`
    : undefined;
  const customAccentSurface = custom
    ? effectiveMode === 'dark'
      ? `color-mix(in srgb, ${custom} 20%, #1a201b)`
      : `color-mix(in srgb, ${custom} 13%, #ffffff)`
    : undefined;
  return {
    modeName: `${effectivePreset} / ${effectiveMode === 'dark' ? 'Dark' : 'Light'}`,
    style: {
      colorScheme: effectiveMode,
      '--color-brand': custom,
      '--color-on-brand': custom ? contrastText(custom) : undefined,
      '--color-hero-accent': custom,
      '--color-accent': customAccent,
      '--color-accent-surface': customAccentSurface,
      '--versport-font': effectiveFont ? `"${effectiveFont}", var(--vs-font-body)` : undefined,
    } as CSSProperties,
  };
}
