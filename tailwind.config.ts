import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bizora: {
          navy: '#06141B',
          midnight: '#11212D',
          steel: '#253745',
          soft: '#4A5C6A',
          ice: '#9BA8AB',
          cloud: '#CCD0CF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'bizora-sm': '0 4px 16px -4px rgba(6, 20, 27, 0.6)',
        'bizora-md': '0 12px 32px -8px rgba(6, 20, 27, 0.75)',
        'bizora-lg': '0 24px 60px -12px rgba(6, 20, 27, 0.85)',
        'bizora-glow': '0 0 36px -8px rgba(155, 168, 171, 0.16)',
      },
      animation: {
        float: 'float 12s ease-in-out infinite',
        'float-delayed': 'float 16s ease-in-out infinite -5s',
        'float-slow': 'float 20s ease-in-out infinite -9s',
        'fade-in': 'fadeIn 0.55s ease-out forwards',
        'slide-up': 'slideUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        pulseSlow: 'pulseSlow 8s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) rotate(0deg)' },
          '33%': { transform: 'translate3d(18px, -22px, 0) rotate(3deg)' },
          '66%': { transform: 'translate3d(-14px, 14px, 0) rotate(-2deg)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(18px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSlow: {
          '0%, 100%': { opacity: '0.28' },
          '50%': { opacity: '0.48' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
