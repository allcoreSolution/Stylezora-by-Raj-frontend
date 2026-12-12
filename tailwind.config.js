/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {
    colors: { ink: '#171512', paper: '#f8f5ef', cream: '#eee6d9', gold: '#b99a63', muted: '#777168' },
    fontFamily: { display: ['Georgia', 'serif'], sans: ['Inter', 'Arial', 'sans-serif'] }
  }},
  plugins: []
}