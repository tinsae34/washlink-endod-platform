/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bercha: {
          primary: '#10B981',   // Emerald green
          secondary: '#059669', // Dark green
          dark: '#064E3B',      // Very dark green
          light: '#D1FAE5',     // Light green
          cream: '#F0FDF4',     // Very light green
        }
      }
    },
  },
  plugins: [],
}
