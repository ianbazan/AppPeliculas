/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      // Paleta monocroma: un solo negro de fondo y una escala de grises.
      colors: {
        night: '#151515', // fondo
        surface: '#1b1b1b', // paneles y placeholders
        raised: '#222222', // elementos elevados (menús, hover)
        line: '#2a2a2a', // bordes
        ink: '#ededed', // texto principal
        soft: '#b4b4b4', // texto de apoyo
        muted: '#8a8a8a', // texto terciario
        accent: '#ffffff', // acento: blanco puro
        love: '#e5484d', // favoritas
      },
      fontFamily: {
        sans: ['Geist', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        // Escala tipográfica (ratio ~1.25) con interlineado y tracking ajustados.
        caption: ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.01em' }],
        display: ['clamp(2.5rem, 5.5vw, 4.5rem)', { lineHeight: '1.02', letterSpacing: '-0.035em' }],
        title: ['clamp(2rem, 3.6vw, 3rem)', { lineHeight: '1.08', letterSpacing: '-0.03em' }],
        heading: ['1.375rem', { lineHeight: '1.75rem', letterSpacing: '-0.02em' }],
      },
      keyframes: {
        'hero-in': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'toast-in': {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'none' },
        },
      },
      animation: {
        'hero-in': 'hero-in 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) both',
        'fade-in': 'fade-in 0.8s ease-out both',
        'page-in': 'fade-in 0.35s ease-out both',
        'toast-in': 'toast-in 0.2s ease-out both',
      },
    },
  },
  plugins: [],
};
