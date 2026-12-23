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

function rgb(hex: string) {
  const raw = parseInt(hex.slice(1), 16);
  return [raw >> 16, (raw >> 8) & 255, raw & 255] as const;
}

function luminance(channels: readonly number[]) {
  const [r, g, b] = channels.map((byte) => {
    const channel = byte / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string) {
  const x = luminance(rgb(a)) + 0.05;
  const y = luminance(rgb(b)) + 0.05;
  return Math.max(x, y) / Math.min(x, y);
}

function brandContrasts(background: string) {
  const value = luminance(rgb(background));
  return { black: (value + 0.05) / 0.05, white: 1.05 / (value + 0.05) };
}

export function contrastText(background: string) {
  const { black, white } = brandContrasts(background);
  return black >= white ? '#000000' : '#FFFFFF';
}

export function onBrandContrast(background: string) {
  const { black, white } = brandContrasts(background);
  return Math.max(black, white);
}

function publishedStyles(colors: NonNullable<EventTheme['publishedColors']>) {
  // Keep the existing Light mode text, muted, and accent ink readable on published surfaces.
  const safeSurface = (color: string) =>
    ['#111710', '#58636B', '#354D0A'].every((ink) => contrast(ink, color) >= 4.5);
  const background = safeSurface(colors.background_color) ? colors.background_color : undefined;
  const surface = safeSurface(colors.surface_color) ? colors.surface_color : undefined;
  const accent = [background ?? '#F5F7F2', surface ?? '#FFFFFF', '#F1F5F0'].every(
    (color) => contrast(colors.accent_color, color) >= 4.5,
  );
  // The shared hero image is rendered at .22 opacity. White image pixels are the worst
  // case for white hero text over the proposed background.
  const heroLuminance = luminance(
    rgb(colors.secondary_color).map((byte) => byte * 0.78 + 255 * 0.22),
  );
  const hero = 1.05 / (heroLuminance + 0.05) >= 4.5 ? colors.secondary_color : undefined;
  return {
    '--color-background': background,
    '--color-surface': surface,
    '--color-accent': accent ? colors.accent_color : undefined,
    '--color-hero': hero,
    '--color-hero-accent': hero ? '#FFFFFF' : undefined,
  };
}

export function resolveTheme({ preset, mode, brand, font, publishedColors }: ThemeSource) {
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
      ...(publishedColors && effectiveMode === 'light' ? publishedStyles(publishedColors) : {}),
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
