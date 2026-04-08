/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: '#0A0E1A',
        surface: '#1A1F35',
        surface2: '#2A3150',
        brand: '#0066FF',
        teal: '#00D4AA',
        good: '#00C853',
        warn: '#FFA726',
        danger: '#EF5350',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
