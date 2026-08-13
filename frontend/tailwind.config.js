/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eefdf3',
          100: '#d6fae2',
          500: '#12a150',
          600: '#0e8a44',
          700: '#0b6f38',
        },
      },
    },
  },
  plugins: [],
};
