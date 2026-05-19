/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fff1f1',
          100: '#ffe4e4',
          500: '#ff5a5f',
          600: '#e6474c',
          700: '#cc3e42',
        },
      },
    },
  },
  plugins: [],
}
