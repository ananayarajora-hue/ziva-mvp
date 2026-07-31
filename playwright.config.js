import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: 'http://127.0.0.1:8092',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'VITE_DEMO_MODE=true npm run dev -- --host 127.0.0.1 --port 8092',
    url: 'http://127.0.0.1:8092',
    reuseExistingServer: true,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
})
