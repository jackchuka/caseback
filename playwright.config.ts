import { defineConfig, devices } from '@playwright/test';

const PORT = process.env.E2E_PORT ?? '4173';
const WORKERS = process.env.E2E_WORKERS ? Number(process.env.E2E_WORKERS) : 2;
const preview = `npx vite preview --port ${PORT} --strictPort`;
// The compare page only exists in development builds, so it runs against the dev server. COMPARE_PORT lets parallel checkouts coexist.
const COMPARE_PORT = process.env.COMPARE_PORT ?? '5174';

export default defineConfig({
  workers: WORKERS,
  projects: [
    {
      name: 'chrome',
      testDir: 'e2e',
      timeout: 120_000,
      fullyParallel: true,
      use: { ...devices['Desktop Chrome'], channel: 'chrome', baseURL: `http://localhost:${PORT}/`, viewport: { width: 1440, height: 900 } },
      webServer: {
        // e2e:fast sets E2E_SKIP_BUILD once it has decided dist/ is already up to date.
        command: process.env.E2E_SKIP_BUILD ? preview : `npm run build && ${preview}`,
        url: `http://localhost:${PORT}/`,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
    },
    {
      // Run with `npm run compare`; excluded from a bare `playwright test`.
      name: 'compare',
      default: false,
      testDir: 'compare',
      timeout: 300_000,
      workers: 1,
      use: { ...devices['Desktop Chrome'], channel: 'chrome', baseURL: `http://localhost:${COMPARE_PORT}/`, viewport: { width: 2600, height: 1400 } },
      webServer: { command: `npx vite --port ${COMPARE_PORT} --strictPort`, url: `http://localhost:${COMPARE_PORT}/`, reuseExistingServer: true, timeout: 120_000 },
    },
  ],
});
