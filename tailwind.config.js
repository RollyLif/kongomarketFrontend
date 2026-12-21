/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        kongo: {
          red: '#E31E24',
          blue: '#0055A4',
          dark: '#1A1A1A',
          light: '#F8F9FA'
        }
      }
    },
  },
  plugins: [],
}
