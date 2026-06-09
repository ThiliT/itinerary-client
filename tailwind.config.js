/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#effffb',
          500: '#21d4bd',
          700: '#11b39f',
          900: '#0d2d2f',
        },
      },
    },
  },
  plugins: [],
};

