import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;

/** E2E sur le build de production (`pnpm build` d'abord). */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  // Rapport HTML toujours produit (playwright-report/) ; en local : pnpm test:e2e:report.
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    ...devices["Desktop Chrome"],
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  webServer: {
    command: `pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
