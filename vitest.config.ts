import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import path from "node:path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts", "tests/**/*.test.tsx"],
    // Phase-2 integration tests need a live Postgres instance. Skip
    // them in the Phase 1 CI lane; the Phase 2 lane re-enables the
    // directory with `--dir tests/integration`.
    exclude: [
      "tests/a11y/**",
      "tests/integration/repositories/**",
      "tests/integration/revalidation.test.ts",
      "tests/integration/analytics-route.test.ts",
      "node_modules/**",
      ".next/**",
      "e2e/**",
    ],
    environmentMatchGlobs: [
      ["tests/unit/**/*.tsx", "happy-dom"],
      ["tests/integration/**/*.tsx", "happy-dom"],
      ["tests/security/**/*.tsx", "happy-dom"],
    ],
    globals: false,
    setupFiles: ["./tests/setup.ts"],
    css: false,
    clearMocks: true,
    restoreMocks: true,
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
});