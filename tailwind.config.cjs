/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./index.tsx",
    "./App.tsx",
    "./components/**/*.{ts,tsx}",
    "./services/**/*.{ts,tsx}",
    "./utils/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        strongs: {
          gold: '#F5C518',
          'gold-dim': '#C99E0A',
          dark: '#0B111A',
          darker: '#070B11',
          surface: '#111824',
          'surface-alt': '#161F2E',
          green: '#004d40',
          accent: '#E6B800',
        },
      },
      fontFamily: {
        display: ['"Barlow Condensed"', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        scroll: 'scroll 38s linear infinite',
        'glow-supreme': 'glow-supreme 2.4s ease-in-out infinite',
        'glow-diamond': 'glow-diamond 3s ease-in-out infinite',
        'pulse-gold': 'pulse-gold 2.4s infinite',
        fadeIn: 'fadeIn 0.22s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scroll: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'glow-supreme': {
          '0%, 100%': { boxShadow: '0 0 0 1px rgba(168, 85, 247, 0.45), 0 0 10px 0 rgba(168, 85, 247, 0.25)' },
          '50%': { boxShadow: '0 0 0 1px rgba(192, 132, 252, 0.85), 0 0 18px 2px rgba(168, 85, 247, 0.5)' },
        },
        'glow-diamond': {
          '0%, 100%': { boxShadow: '0 0 0 1px rgba(34, 211, 238, 0.35)' },
          '50%': { boxShadow: '0 0 0 1px rgba(34, 211, 238, 0.75), 0 0 12px 1px rgba(34, 211, 238, 0.35)' },
        },
        'pulse-gold': {
          '0%, 100%': { boxShadow: '0 0 0 1px rgba(245, 197, 24, 0.25) inset' },
          '50%': { boxShadow: '0 0 14px 1px rgba(245, 197, 24, 0.4) inset' },
        },
      },
    },
  },
  plugins: [],
};
