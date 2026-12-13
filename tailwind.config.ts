import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#030608",
          900: "#060b0f",
          850: "#0a1219",
          800: "#0e1a24",
          750: "#122231",
          700: "#16293a",
          600: "#21394f",
          500: "#2f4d68",
          400: "#40627f",
        },
        phosphor: {
          200: "#a7ffc4",
          300: "#7dffb0",
          400: "#3dff8f",
          500: "#17e06e",
          600: "#0db857",
          700: "#0a8f45",
        },
        amber2: {
          300: "#ffd98a",
          400: "#ffc857",
          500: "#f5a623",
        },
        signal: {
          200: "#b8f1fc",
          300: "#8be9fd",
          400: "#4dd8f0",
          500: "#22b8d8",
          600: "#178aa6",
        },
        mist: {
          100: "#eaf6ef",
          200: "#d3e6da",
          300: "#bcd2c7",
          400: "#9db8ab",
          500: "#84a094",
          600: "#6b8578",
          700: "#546e62",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: [
          "var(--font-grotesk)",
          "var(--font-inter)",
          "system-ui",
          "sans-serif",
        ],
        mono: [
          "var(--font-jetbrains)",
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(61,255,143,0.28), 0 10px 44px -12px rgba(23,224,110,0.45)",
        "glow-sm":
          "0 0 0 1px rgba(61,255,143,0.22), 0 4px 24px -8px rgba(23,224,110,0.4)",
        card: "0 18px 40px -22px rgba(0,0,0,0.95), inset 0 1px 0 rgba(234,246,239,0.05)",
        lift: "0 26px 50px -24px rgba(0,0,0,0.95), 0 0 0 1px rgba(61,255,143,0.25), 0 14px 44px -16px rgba(23,224,110,0.4)",
        terminal:
          "0 30px 70px -28px rgba(0,0,0,1), 0 0 0 1px rgba(61,255,143,0.16), 0 0 90px -30px rgba(23,224,110,0.55)",
        panel:
          "0 14px 36px -24px rgba(0,0,0,0.9), inset 0 1px 0 rgba(234,246,239,0.045)",
        inset: "inset 0 1px 0 rgba(234,246,239,0.06)",
      },
      maxWidth: {
        shell: "80rem",
      },
      backgroundImage: {
        grid: "linear-gradient(to right, rgba(125,255,176,0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(125,255,176,0.055) 1px, transparent 1px)",
        "grid-fine":
          "linear-gradient(to right, rgba(125,255,176,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(125,255,176,0.035) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "56px 56px",
        "grid-fine": "28px 28px",
      },
      keyframes: {
        blink: {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
        rise: {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "pulse-dot": {
          "0%, 100%": {
            opacity: "1",
            boxShadow: "0 0 0 0 rgba(61,255,143,0.55)",
          },
          "50%": {
            opacity: "0.75",
            boxShadow: "0 0 0 6px rgba(61,255,143,0)",
          },
        },
        shimmer: {
          from: { backgroundPosition: "200% 0" },
          to: { backgroundPosition: "-200% 0" },
        },
        scan: {
          from: { transform: "translateY(-100%)" },
          to: { transform: "translateY(100%)" },
        },
        "spin-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        pop: {
          "0%": { transform: "scale(0.6)" },
          "60%": { transform: "scale(1.25)" },
          "100%": { transform: "scale(1)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        dash: {
          to: { strokeDashoffset: "-24" },
        },
      },
      animation: {
        blink: "blink 1.1s step-end infinite",
        rise: "rise 0.6s cubic-bezier(0.22,1,0.36,1) both",
        marquee: "marquee 42s linear infinite",
        float: "float 7s ease-in-out infinite",
        "pulse-dot": "pulse-dot 2.2s ease-in-out infinite",
        shimmer: "shimmer 1.8s linear infinite",
        scan: "scan 5s linear infinite",
        "spin-slow": "spin-slow 46s linear infinite",
        pop: "pop 0.35s cubic-bezier(0.22,1,0.36,1) both",
        "fade-in": "fade-in 0.35s ease-out both",
        dash: "dash 1.6s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
