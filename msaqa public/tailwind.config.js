/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Ethiopian/Mesaqa Theme Colors (from flyer)
        mesaqa: {
          orange: '#E85D30', // Main brand orange
          cream: '#FDF8F3', // Light cream background
          brown: '#5C4033', // Text brown
          'dark-orange': '#D14520', // Darker orange
          'light-orange': '#FF8B65', // Light orange accent
        },
        primary: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#E85D30', // Ethiopian orange
          600: '#D14520',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        },
        orange: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#E85D30',
          600: '#D14520',
          700: '#c2410c',
          800: '#9a3412',
          900: '#7c2d12',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        ethiopic: ['Noto Sans Ethiopic', 'Inter', 'sans-serif'],
      },
      backgroundImage: {
        'ethiopian-pattern': "url('/pattern-ethiopian.svg')",
      },
    },
  },
  plugins: [],
} 