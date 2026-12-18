import type { Config } from "tailwindcss";

// Design tokens: a tenant theme overrides only the CSS variables in :root.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "../../packages/ui/src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: "rgb(var(--color-brand) / <alpha-value>)",
        "brand-fg": "rgb(var(--color-brand-fg) / <alpha-value>)",
        surface: "rgb(var(--color-surface) / <alpha-value>)",
        ink: "rgb(var(--color-ink) / <alpha-value>)",
        muted: "rgb(var(--color-muted) / <alpha-value>)",
        line: "rgb(var(--color-line) / <alpha-value>)",
      },
      borderRadius: { card: "var(--radius-card)" },
      fontFamily: { sans: ["var(--font-body)", "Noto Sans Bengali", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;
