/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Brand: Forest Green (#166534) primary, Fresh Green (#4ADE80) secondary, Earth Brown (#795548) accent.
        forest: { 50: '#effaf2', 100: '#d8f3df', 200: '#b3e6c2', 300: '#7fd29c', 400: '#4ade80', 500: '#22a356', 600: '#1a8044', 700: '#166534', 800: '#14532d', 900: '#0f3d22' },
        earth: { 50: '#f7f2ef', 100: '#ebe0d9', 200: '#d7c1b4', 300: '#bc9a86', 400: '#9c7663', 500: '#795548', 600: '#64463b', 700: '#4e3730', 800: '#3a2924', 900: '#2a1e1a' },
        cream: { DEFAULT: '#fbf8f1', 100: '#f5efe2', 200: '#ece3cf' },
        status: { healthy: '#15803d', diseased: '#dc2626', uncertain: '#d97706' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(41, 37, 36, 0.05), 0 8px 24px -12px rgba(41, 37, 36, 0.18)',
        lift: '0 2px 4px rgba(41, 37, 36, 0.06), 0 18px 40px -16px rgba(22, 101, 52, 0.35)',
      },
      keyframes: {
        scan: { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(var(--scan-distance, 200px))' } },
        fadeUp: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: { scan: 'scan 2.4s ease-in-out infinite', 'fade-up': 'fadeUp 0.35s ease-out both' },
    },
  },
  plugins: [],
};
