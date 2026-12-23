import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0a1633",
        navy: {
          DEFAULT: "#023272",
          deep: "#011a3d",
          soft: "#0a4b9e",
          50: "#f0f5fc",
          100: "#dde8f7",
          200: "#b9d0ef",
          300: "#86a9de",
          400: "#4f7ec6",
          500: "#2a5eab",
          600: "#0d4694",
          700: "#023272",
          800: "#012a5e",
          900: "#011a3d",
          950: "#010f26",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c1fb",
          400: "#4f93ec",
          500: "#2f80e0",
          600: "#1668cf",
          700: "#1253a8",
          800: "#0f4185",
          900: "#0d3569",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
          50: "#ecfaff",
          100: "#d0f2fc",
          200: "#a2e4f7",
          300: "#7fd6f2",
          400: "#45c3ec",
          500: "#1fb0e0",
          600: "#0b7ba6",
          700: "#09607f",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        royal: "#1668cf",
        ember: {
          DEFAULT: "#1fb0e0",
          dark: "#0b7ba6",
          light: "#7fd6f2",
        },
        mist: "#f3f6fd",
      },
      fontFamily: {
        sans: ["var(--font-outfit)", "system-ui", "sans-serif"],
        display: ["var(--font-sora)", "var(--font-outfit)", "sans-serif"],
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(var(--r, 0deg))" },
          "50%": { transform: "translateY(-14px) rotate(var(--r, 0deg))" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "grid-move": {
          from: { backgroundPosition: "0 0" },
          to: { backgroundPosition: "0 64px" },
        },
        shine: {
          from: { transform: "translateX(-120%) skewX(-20deg)" },
          to: { transform: "translateX(320%) skewX(-20deg)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down .2s ease-out",
        "accordion-up": "accordion-up .2s ease-out",
        float: "float 6s ease-in-out infinite",
        marquee: "marquee 40s linear infinite",
        "grid-move": "grid-move 3s linear infinite",
        shine: "shine 3.5s ease-in-out infinite",
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(2,50,114,.25)",
        glow: "0 0 60px -10px rgba(31,176,224,.55)",
        soft: "0 1px 2px rgba(2,50,114,.04), 0 8px 24px -12px rgba(2,50,114,.12)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
