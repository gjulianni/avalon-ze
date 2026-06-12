/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        avalon: {
          black: '#0a0a0c',
          dark: '#111114',
          card: '#16161a',
          border: '#2a2a32',
          white: '#f0f0f0',
          snow: '#ffffff',
          ice: '#a8d4f0',
          cyan: '#5bc8e8',
          tr: '#cbba7b',
          glow: '#3aafd4',
          steel: '#6b7a8d',
          mist: '#3a4455',
        }
      },
      fontFamily: {
        display: ['Bebas Neue', 'Impact', 'sans-serif'],
        body: ['Barlow', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.8s ease forwards',
        'fade-up': 'fadeUp 0.8s ease forwards',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'scan': 'scan 3s linear infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
        'slide-in': 'slideIn 0.5s ease forwards',
        'ticker': 'ticker 20s linear infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(30px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(91,200,232,0.3)' },
          '50%': { boxShadow: '0 0 40px rgba(91,200,232,0.7)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        slideIn: {
          from: { opacity: '0', transform: 'translateX(-20px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        ticker: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      backgroundImage: {
        'mountain-gradient': 'linear-gradient(180deg, #0a0a0c 0%, #111114 50%, #0a0a0c 100%)',
        'ice-gradient': 'linear-gradient(135deg, #5bc8e8 0%, #3aafd4 50%, #a8d4f0 100%)',
        'card-gradient': 'linear-gradient(135deg, #16161a 0%, #1e1e24 100%)',
        'hero-gradient': 'radial-gradient(ellipse at 50% 0%, rgba(91,200,232,0.15) 0%, transparent 70%)',
      },
    },
  },
  plugins: [],
}