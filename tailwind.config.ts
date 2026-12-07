import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F8FAFC',
        surface: '#FFFFFF',
        border: '#E2E8F0',
        primary: '#1D4ED8',
        success: '#16A34A',
        warning: '#EA580C',
        danger: '#DC2626',
        ink: '#0F172A',
        secondary: '#475569',
        muted: '#64748B'
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-poppins)', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};

export default config;
