/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        // Premium Executive Burgundy Palette
        brand: {
          50: '#fdf2f4',
          100: '#fce7eb',
          200: '#f9cfd8',
          300: '#f2a6b7',
          400: '#d95e7b',
          500: '#a92647',
          600: '#881337',
          700: '#6e102d',
          800: '#580e25',
          900: '#460c1f',
        },
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(28 20 23 / 0.05), 0 1px 3px 0 rgb(28 20 23 / 0.04)',
        'card-hover': '0 12px 26px -8px rgb(136 19 55 / 0.18), 0 4px 10px -4px rgb(28 20 23 / 0.08)',
        glow: '0 0 0 1px rgb(169 38 71 / 0.28), 0 10px 26px -4px rgb(136 19 55 / 0.34)',
      },
    },
  },
  plugins: [],
};
