import fs from "node:fs";
import path from "node:path";
import { defineConfig, devices } from "@playwright/test";

const localBrowsersPath = path.join(process.cwd(), ".playwright-browsers");
if (!process.env.PLAYWRIGHT_BROWSERS_PATH && fs.existsSync(localBrowsersPath)) {
  process.env.PLAYWRIGHT_BROWSERS_PATH = localBrowsersPath;
}

const PORT = 3100;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const MOCK_GITHUB_URL = "http://127.0.0.1:3199";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 90 * 1000,
  expect: {
    timeout: 15 * 1000,
  },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "node ./tests/e2e/mock-github-server.mjs",
      url: `${MOCK_GITHUB_URL}/repos/valid-owner/strong-repo`,
      reuseExistingServer: false,
      timeout: 30 * 1000,
    },
    {
      command: `node ./node_modules/next/dist/bin/next dev -H 127.0.0.1 -p ${PORT}`,
      url: BASE_URL,
      reuseExistingServer: false,
      timeout: 120 * 1000,
      stdout: "pipe",
      stderr: "pipe",
      env: {
        NEXTAUTH_URL: BASE_URL,
        GITHUB_API_BASE_URL: MOCK_GITHUB_URL,
      },
    },
  ],
});
