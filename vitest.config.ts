import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    // Integration and content-pilot suites spawn Astro builds that share the
    // .astro content store; run test files sequentially to avoid a cache race.
    fileParallelism: false,
  },
});
