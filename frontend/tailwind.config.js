/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F2',
        warmwhite: '#FFFDF9',
        cream: '#F3EDE3',
        beige: {
          DEFAULT: '#E7DDD0',
          dark: '#D4C5B3',
        },
        sage: {
          50: '#F2F6F2',
          100: '#DCE6DC',
          200: '#BDD0BE',
          300: '#9BB59E',
          400: '#7D9B84',
          500: '#5F7E66',
          600: '#4B6651',
        },
        gold: {
          100: '#F6EFE2',
          200: '#EBDCC0',
          300: '#DBC08F',
          400: '#C5A267',
          500: '#A8844A',
          600: '#8A6A37',
        },
        ink: {
          DEFAULT: '#2B2623',
          muted: '#6C625B',
          soft: '#8E837A',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 20px 50px -15px rgba(74, 62, 50, 0.12), 0 4px 16px -4px rgba(197, 162, 103, 0.10)',
        card3d: '0 14px 35px -10px rgba(60, 50, 40, 0.10), 0 1px 3px rgba(60, 50, 40, 0.05)',
        droplet: 'inset 0 2px 6px rgba(255, 255, 255, 0.85), 0 18px 40px -12px rgba(95, 126, 102, 0.18)',
      },
      borderRadius: {
        '2xl': '1.15rem',
        '3xl': '1.65rem',
      },
    },
  },
  plugins: [],
};
