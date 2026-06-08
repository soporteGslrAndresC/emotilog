/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#6C63FF',
        secondary: '#48CAE4',
        background: '#F8F7FF',
        card: '#FFFFFF',
        texto: '#2D2D3A',
        accent: '#FF6B9D',
        warning: '#FFB347',
        danger: '#FF6B6B',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
