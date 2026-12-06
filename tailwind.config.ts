import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Baloo 2', 'Plus Jakarta Sans', 'Quicksand', 'Be Vietnam Pro', 'sans-serif'],
        heading: ['Plus Jakarta Sans', 'Quicksand', 'Be Vietnam Pro', 'sans-serif'],
        sans: ['Quicksand', 'Be Vietnam Pro', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        primary: '#2563EB',
        secondary: '#F59E0B',
        accent: '#EC4899',
        ink: '#18181B',
        mutedInk: '#52525B',
        hwCanvas: '#F2F1EC',
        hwPanel: '#FAF9F5',
        hwWell: '#E5E3DB',
        hwTeal: '#0D9488',
        hwOrange: '#EA580C',
        studioTeal: '#0F766E',
        studioTealDark: '#115E59',
        studioCream: '#F4EFE6',
        studioMint: '#E3F4F0',
        studioCodeDark: '#163038',
        studioCodeLight: '#EDF4F6',
        movement: '#2563EB',
        manipulator: '#F97316',
        sensor: '#7C3AED',
        logic: '#D97706',
        teleop: '#16A34A',
      },
      borderRadius: {
        studio: '20px',
        card: '16px',
      },
      boxShadow: {
        clay: '0 10px 25px -5px rgba(15, 118, 110, 0.14), inset 0 -2px 6px rgba(15, 23, 42, 0.05)',
        clayHover: '0 14px 30px -6px rgba(15, 118, 110, 0.2), inset 0 -2px 6px rgba(15, 23, 42, 0.05)',
        ide: 'inset 0 2px 8px rgba(15, 23, 42, 0.18)',
      },
    },
  },
};

export default config;
