import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    isolate: true,
    sequence: {
      concurrent: false,
    },
    maxConcurrency: 1,
    setupFiles: ["./src/__tests__/setup.ts"],
    testTimeout: 10000,
  },
});
