/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        medical: {
          primary: '#5B9B9F', // Teal from logo
          secondary: '#4A8B9D', // Medium teal
          accent: '#69B3B9', // Light teal/cyan
          dark: '#1B3A52', // Navy blue from logo
          navy: '#1B3A52', // Navy blue
          light: '#E8F4F5', // Light teal background
          success: '#10b981', // Green
          warning: '#f59e0b', // Amber
          danger: '#ef4444', // Red
        },
        clinical: {
          50: '#E8F4F5',
          100: '#D1E9EB',
          200: '#A3D3D7',
          300: '#75BDC3',
          400: '#5B9B9F',
          500: '#4A8B9D',
          600: '#3C7180',
          700: '#2E5660',
          800: '#1F3A40',
          900: '#1B3A52',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
