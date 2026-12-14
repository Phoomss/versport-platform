import type { ComponentPropsWithoutRef } from 'react';
import { resolveTheme, type ThemeSource } from './theme';

export function ThemeScope({
  theme,
  preview = false,
  ...props
}: ComponentPropsWithoutRef<'div'> & { theme: ThemeSource; preview?: boolean }) {
  const { modeName, style } = resolveTheme(theme);
  return (
    <div
      {...props}
      style={style}
      data-versport-theme={modeName}
      data-theme-preview={preview || undefined}
    />
  );
}
