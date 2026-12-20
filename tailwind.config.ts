import type { Config } from 'tailwindcss';

const c = (v: string) => `rgb(var(--${v}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: c('bg'),
        surface: { DEFAULT: c('surface'), muted: c('surface-muted') },
        border: c('border'),
        text: { DEFAULT: c('text'), muted: c('text-muted') },
        muted: c('text-muted'),
        primary: { DEFAULT: c('primary'), soft: c('primary-soft'), fg: c('primary-fg') },
        accent: c('accent'),
        success: c('success'),
        warning: c('warning'),
        danger: c('danger'),
      },
      borderRadius: { DEFAULT: 'var(--radius)', lg: 'var(--radius)', md: 'calc(var(--radius) - 4px)', sm: 'calc(var(--radius) - 6px)' },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'], mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'] },
      fontSize: { base: ['14px', '20px'] },
      transitionDuration: { DEFAULT: '150ms' },
      keyframes: {
        'slide-in': { from: { transform: 'translateX(100%)' }, to: { transform: 'translateX(0)' } },
        'slide-in-left': { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(0)' } },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
      },
      animation: { 'slide-in': 'slide-in 200ms ease-out', 'slide-in-left': 'slide-in-left 200ms ease-out', 'fade-in': 'fade-in 150ms ease-out' },
    },
  },
  plugins: [],
} satisfies Config;
