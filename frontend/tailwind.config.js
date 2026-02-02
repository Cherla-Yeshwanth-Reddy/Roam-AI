// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "../backend/app/**/*.py", // 👈 ADD THIS: Points to your theme_config.py
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}