/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#f5f7ff",
          100: "#ebf0ff",
          200: "#d6e0ff",
          300: "#adc2ff",
          400: "#85a3ff",
          500: "#4f75ff",
          600: "#2b4cff",
          700: "#142eff",
          800: "#0018e0",
          900: "#0010b8",
        },
        slate: {
          850: "#1e293b",
          950: "#0f172a",
        }
      },
      fontFamily: {
        sans: ["Outfit", "Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
}
