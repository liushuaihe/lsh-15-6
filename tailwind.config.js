/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        cosmic: {
          900: "#0a0518",
          800: "#1a0a2e",
          700: "#2a1045",
          600: "#3a155c",
        },
        neon: {
          cyan: "#00f0ff",
          orange: "#ff6b35",
          pink: "#ff2d95",
          purple: "#a855f7",
        },
        fire: {
          400: "#ff8c42",
          500: "#ff6b35",
          600: "#e55a2b",
        },
        ice: {
          400: "#67e8f9",
          500: "#00f0ff",
          600: "#0891b2",
        },
        psy: {
          400: "#c084fc",
          500: "#a855f7",
          600: "#7c3aed",
        },
      },
      fontFamily: {
        display: ['Orbitron', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'breathe': 'breathe 3s ease-in-out infinite',
        'float': 'float 4s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'danger-pulse': 'dangerPulse 1.5s ease-in-out infinite',
        'float-up': 'floatUp 1.2s ease-out forwards',
        'shine': 'shine 2s linear infinite',
      },
      keyframes: {
        breathe: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.03)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.5', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.1)' },
        },
        dangerPulse: {
          '0%, 100%': { boxShadow: '0 0 10px rgba(239,68,68,0.5)' },
          '50%': { boxShadow: '0 0 30px rgba(239,68,68,0.9)' },
        },
        floatUp: {
          '0%': { opacity: '1', transform: 'translateY(0)' },
          '100%': { opacity: '0', transform: 'translateY(-40px)' },
        },
        shine: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
