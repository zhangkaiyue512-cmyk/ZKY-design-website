import { defineConfig } from '@playwright/test'

const port = 5173
const baseURL = process.env.LANYARD_TEST_URL ?? `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  expect: { timeout: 7000 },
  workers: 2,
  use: {
    baseURL,
    browserName: 'chromium',
    deviceScaleFactor: 1,
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'tablet', use: { viewport: { width: 1024, height: 768 }, hasTouch: true } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  ],
  webServer: process.env.LANYARD_TEST_URL ? undefined : {
    command: 'pnpm dev',
    url: baseURL,
    reuseExistingServer: true,
    timeout: 45_000,
  },
})
