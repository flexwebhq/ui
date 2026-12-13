import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

// Component and fixture tests. They render in happy-dom; stories stay the visual and a11y check (scripts/a11y.mjs).
export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      include: ["src/**/*.test.{ts,tsx}"],
      environment: "happy-dom",
      css: false,
      setupFiles: ["src/test-setup.ts"],
    },
  }),
);
