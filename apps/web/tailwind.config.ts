import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // Dynamic CSS Variables Theme Engine (FR-01.3 / SRS-IF-UI-01)
        primary: 'var(--versport-primary, #1D4ED8)',
        secondary: 'var(--versport-secondary, #0F172A)',
        accent: 'var(--versport-accent, #F59E0B)',
        surface: 'var(--versport-surface, #F8FAFC)',
      },
      fontFamily: {
        sans: ['var(--versport-font, "Prompt")', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
