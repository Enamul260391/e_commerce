import type { Config } from "tailwindcss";
import preset from "@repo/config/tailwind-preset";

// Design tokens come from packages/config/design-tokens.css via the shared preset.
const config: Config = {
  presets: [preset],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "../../packages/ui/src/**/*.{ts,tsx}"],
};
export default config;
