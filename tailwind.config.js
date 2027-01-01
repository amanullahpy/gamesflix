/** @type {import('tailwindcss').Config} */
// Design tokens live here so colours stay consistent across every page.
// ink = neutrals (backgrounds, borders, text), accent = the one brand colour,
// success/warning/danger = status only.
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0c0d10",
          900: "#121419",
          850: "#171a20",
          800: "#1d2027",
          700: "#2a2e37",
          600: "#3a3f4a",
          500: "#5b616e",
          400: "#8d939e",
          300: "#b4b9c2",
          200: "#d6d9de",
          100: "#eceef1",
        },
        accent: {
          DEFAULT: "#ff6b3d",
          hover: "#ff865f",
          soft: "rgba(255, 107, 61, 0.12)",
          ink: "#1a0c06",
        },
        success: "#4ade80",
        warning: "#fbbf24",
        danger: "#f87171",
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-body)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "0.75rem",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-out": {
          from: { opacity: "1" },
          to: { opacity: "0" },
        },
        "nav-progress": {
          from: { width: "0%" },
          to: { width: "85%" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.4s ease-out backwards",
        "fade-in": "fade-in 0.3s ease-out backwards",
        "fade-out": "fade-out 0.3s ease-out forwards",
        "nav-progress": "nav-progress 3s cubic-bezier(0.1, 0.7, 0.3, 1) forwards",
      },
      transitionDuration: {
        DEFAULT: "200ms",
      },
    },
  },
  plugins: [],
};
