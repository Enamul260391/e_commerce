import { defineConfig } from "vitest/config";

export default defineConfig({
  // React 19 + JSX automatic runtime (no `React` global in test files).
  esbuild: { jsx: "automatic" },
  test: { environment: "jsdom", globals: true, include: ["src/**/*.test.tsx"] },
});
