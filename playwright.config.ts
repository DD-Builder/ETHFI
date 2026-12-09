import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 30_000,
  use: { baseURL: "http://localhost:8788" },
  webServer: {
    command: "npx wrangler pages dev dist --port 8788",
    url: "http://localhost:8788",
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
