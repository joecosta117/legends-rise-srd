import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const workerDir = fileURLToPath(new URL("./worker", import.meta.url));

export default defineConfig({
  cacheDir: path.join(os.tmpdir(), "legends-rise-vitest-integration-cache"),
  resolve: {
    alias: [
      {
        find: /^cloudflare:workers$/,
        replacement: path.join(
          workerDir,
          "test/helpers/node-cloudflare-workers.mjs",
        ),
      },
      {
        find: /^@libsql\/client\/web$/,
        replacement: path.join(workerDir, "test/helpers/node-libsql.mjs"),
      },
    ],
  },
  test: {
    environment: "node",
    include: ["tests/integration/**/*.test.ts"],
    setupFiles: ["tests/integration/setup.ts"],
    restoreMocks: true,
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 120000,
  },
});
