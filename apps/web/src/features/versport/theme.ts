import type { CSSProperties } from 'react';
import { eventFonts, presets, type EventTheme } from './contracts';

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
  return {
    modeName: `${effectivePreset} / ${effectiveMode === 'dark' ? 'Dark' : 'Light'}`,
    style: {
      colorScheme: effectiveMode,
      '--color-brand': custom,
      '--color-on-brand': custom ? contrastText(custom) : undefined,
      '--versport-font': effectiveFont ? `"${effectiveFont}", var(--vs-font-body)` : undefined,
    } as CSSProperties,
  };
}
