import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#04070a",
          900: "#070b0f",
          850: "#0a1016",
          800: "#0d151d",
          700: "#13202c",
          600: "#1b2d3d",
        },
        phosphor: {
          300: "#7dffb0",
          400: "#3dff8f",
          500: "#17e06e",
          600: "#0db857",
        },
        amber2: {
          400: "#ffc857",
          500: "#f5a623",
        },
        mist: {
          100: "#e6f2ec",
          300: "#b9cdc4",
          500: "#7e968b",
          700: "#4d6459",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(61,255,143,0.25), 0 8px 40px -12px rgba(23,224,110,0.35)",
        card: "0 10px 30px -18px rgba(0,0,0,0.9)",
      },
      backgroundImage: {
        grid: "linear-gradient(to right, rgba(61,255,143,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(61,255,143,0.05) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "44px 44px",
      },
      keyframes: {
        blink: {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
        rise: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        blink: "blink 1.1s step-end infinite",
        rise: "rise 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
