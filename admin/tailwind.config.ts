import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-manrope)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'monospace'],
      },
      colors: {
        brand: {
          navy: '#0F1318',
          dark: '#0A0C0F',
          gold: '#D89B22',
          warm: '#E5AC38',
          goldDark: '#8A5A00',
          steel: '#525A65',
          surface: '#F6F7F8',
          alert: '#B91C1C',
        },
      },
    },
  },
  plugins: [],
};

export default config;
