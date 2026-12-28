import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  darkMode: ['selector', '[data-homepage-mode="dark"]'],
  theme: {
    extend: {
      colors: {
        // Unified shadcn/ui + Versport Multi-Tenant CSS Variables Theme Engine
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: {
          DEFAULT: 'var(--card)',
          foreground: 'var(--foreground)',
        },
        popover: {
          DEFAULT: 'var(--popover)',
          foreground: 'var(--foreground)',
        },
        primary: {
          DEFAULT: 'var(--primary)',
          foreground: 'var(--primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--muted)',
          foreground: 'var(--foreground)',
        },
        muted: {
          DEFAULT: 'var(--muted)',
          foreground: 'var(--muted-foreground)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: 'var(--accent-foreground)',
        },
        destructive: {
          DEFAULT: 'var(--danger-surface)',
          foreground: 'var(--danger-text)',
        },
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--accent-foreground)',
        surface: 'var(--card)',
      },
      borderRadius: {
        lg: 'var(--radius-16)',
        md: 'var(--radius-12)',
        sm: 'var(--radius-8)',
      },
      fontFamily: {
        sans: ['var(--versport-font, "Noto Sans Thai")', 'system-ui', 'sans-serif'],
        display: ['var(--versport-display, "Barlow Condensed")', 'sans-serif'],
        numeric: ['var(--vs-font-numeric, "Inter")', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'score-marquee': {
          from: { transform: 'translate3d(0, 0, 0)' },
          to: { transform: 'translate3d(-50%, 0, 0)' },
        },
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
