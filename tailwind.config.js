/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Institutional Navy — primary backgrounds
        'navy-950': '#060F1A',
        'navy-900': '#091522',
        'navy-800': '#0B1929',
        'navy-700': '#0F2235',
        'navy-600': '#132B45',
        'navy-500': '#1A3755',
        // Institutional Steel Blue — accents
        'steel-700': '#1A4F72',
        'steel-600': '#1E6FA3',
        'steel-500': '#2A8FBF',
        'steel-400': '#3AABDC',
        'steel-300': '#6DC7E8',
        // Text
        'text-primary': '#D4DDE8',
        'text-secondary': '#7A96B0',
        'text-muted': '#4A6580',
        // Status
        'status-green': '#2D9E6B',
        'status-amber': '#C68B2A',
        'status-red': '#B93535',
        'status-purple': '#6B5EA8',
        'status-grey': '#4A6580',
        // Borders
        'border-subtle': 'rgba(42,143,191,0.15)',
        'border-active': 'rgba(42,143,191,0.35)',
      },
      fontFamily: {
        'mono': ['JetBrains Mono', 'Courier New', 'monospace'],
        'sans': ['Inter', 'Arial', 'sans-serif'],
      },
      fontSize: {
        'xxs': ['0.65rem', { lineHeight: '1rem' }],
      },
      borderWidth: {
        '0.5': '0.5px',
      },
      backgroundImage: {
        'app-bg': 'linear-gradient(180deg, #060F1A 0%, #091522 100%)',
        'panel-bg': 'linear-gradient(135deg, #0F2235 0%, #0B1929 100%)',
        'header-bg': 'linear-gradient(90deg, #060F1A 0%, #091522 100%)',
        'row-hover': 'linear-gradient(90deg, rgba(30,111,163,0.08) 0%, transparent 100%)',
      },
      boxShadow: {
        'panel': '0 2px 8px rgba(0,0,0,0.4), 0 0 0 1px rgba(42,143,191,0.1)',
        'panel-hover': '0 4px 16px rgba(0,0,0,0.5), 0 0 0 1px rgba(42,143,191,0.2)',
        'inset-top': 'inset 0 1px 0 rgba(42,143,191,0.15)',
        'status-green': '0 0 6px rgba(45,158,107,0.4)',
        'status-red': '0 0 6px rgba(185,53,53,0.4)',
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-in': 'slideIn 0.3s ease-out',
        'progress-fill': 'progressFill 1.5s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          from: { opacity: '0', transform: 'translateX(-8px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        },
        progressFill: {
          from: { width: '0%' },
          to: { width: 'var(--progress-width, 100%)' },
        },
      },
    },
  },
  plugins: [],
}
