import type { Config } from "tailwindcss";

/**
 * TAILWIND CONFIG — Biryani landing page.
 *
 * Colours sampled from the reference video:
 *   cocoa    the dark brown used for "Biryani" and every heading
 *   saffron  the orange of the price badge, buttons and active cards
 *   lilac    the pale lavender of the first menu cards
 *   paper    the light grey textured page background
 *
 * Tailwind v3 on purpose: v4's native binary is blocked by Windows
 * Application Control on this PC (same as the other Next.js builds).
 */
export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        cocoa: { DEFAULT: "#4A2416", soft: "#6B3A26" },
        saffron: { DEFAULT: "#F0A63A", deep: "#E39528" },
        lilac: "#DCD8E4",
        paper: "#E9E9EA",
      },
      fontFamily: {
        sans: ["var(--font-montserrat)", "Arial", "sans-serif"],
        script: ["var(--font-damion)", "cursive"],
      },
    },
  },
  plugins: [],
} satisfies Config;
