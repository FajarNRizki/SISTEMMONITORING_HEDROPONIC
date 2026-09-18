import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // HydroSmart Brand Colors
        hydro: {
          50:  "#f0faf0",
          100: "#dcf5dc",
          200: "#bbebbb",
          300: "#88d988",
          400: "#4CAF2F",
          500: "#3d9926",
          600: "#2E7D32",
          700: "#1f5c23",
          800: "#174a1a",
          900: "#0f3212",
        },
        cream: {
          50:  "#FAFAE6",
          100: "#f5f5cc",
          200: "#eeeeaa",
          300: "#e0e070",
          400: "#cccc40",
        },
        sensor: {
          ph:    "#4CAF2F",
          tds:   "#2196F3",
          temp:  "#FF9800",
          hum:   "#00BCD4",
          water: "#3F51B5",
        },
        status: {
          normal:   "#4CAF2F",
          warning:  "#FF9800",
          critical: "#F44336",
          offline:  "#9E9E9E",
        },
        phase: {
          seedling: "#AED6F1",
          young:    "#82E0AA",
          juvenile: "#F9E79F",
          ready:    "#F1948A",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Outfit", "sans-serif"],
      },
      animation: {
        "pulse-slow":    "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "bounce-gentle": "bounce 2s infinite",
        "float":         "float 3s ease-in-out infinite",
        "glow":          "glow 2s ease-in-out infinite alternate",
        "slide-up":      "slideUp 0.5s ease-out",
        "fade-in":       "fadeIn 0.3s ease-out",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-8px)" },
        },
        glow: {
          "0%":   { boxShadow: "0 0 5px rgba(76, 175, 47, 0.3)" },
          "100%": { boxShadow: "0 0 20px rgba(76, 175, 47, 0.8)" },
        },
        slideUp: {
          "0%":   { transform: "translateY(20px)", opacity: "0" },
          "100%": { transform: "translateY(0)",    opacity: "1" },
        },
        fadeIn: {
          "0%":   { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      backgroundImage: {
        "hydro-gradient":    "linear-gradient(135deg, #4CAF2F 0%, #2E7D32 100%)",
        "cream-gradient":    "linear-gradient(180deg, #FAFAE6 0%, #f0f9e8 100%)",
        "dark-gradient":     "linear-gradient(135deg, #0f3212 0%, #174a1a 100%)",
        "card-gradient":     "linear-gradient(145deg, rgba(255,255,255,0.9) 0%, rgba(240,249,232,0.8) 100%)",
        "dark-card-gradient":"linear-gradient(145deg, rgba(23,74,26,0.4) 0%, rgba(15,50,18,0.6) 100%)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      boxShadow: {
        "hydro":        "0 4px 20px rgba(76, 175, 47, 0.25)",
        "hydro-lg":     "0 8px 40px rgba(76, 175, 47, 0.35)",
        "card":         "0 2px 16px rgba(0, 0, 0, 0.08)",
        "card-hover":   "0 8px 32px rgba(0, 0, 0, 0.12)",
        "inner-green":  "inset 0 2px 8px rgba(76, 175, 47, 0.15)",
      },
    },
  },
  plugins: [],
};

export default config;
