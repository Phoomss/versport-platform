import type { CSSProperties } from 'react';
import { eventFonts, presets, type EventTheme } from './contracts';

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
  return {
    modeName: `${effectivePreset} / ${effectiveMode === 'dark' ? 'Dark' : 'Light'}`,
    style: {
      ...(publishedColors && effectiveMode === 'light' ? publishedStyles(publishedColors) : {}),
      colorScheme: effectiveMode,
      '--color-brand': custom,
      '--color-on-brand': custom ? contrastText(custom) : undefined,
      '--versport-font': effectiveFont ? `"${effectiveFont}", var(--vs-font-body)` : undefined,
    } as CSSProperties,
  };
}
