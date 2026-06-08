/**
 * @file playwright.config.js
 * @description Configuración de Playwright para pruebas E2E de EmotiLog
 */

import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './test/e2e',           // carpeta donde poner emotilog.e2e.spec.js
  fullyParallel: false,
  retries: 1,
  timeout: 30_000,

  use: {
    baseURL: 'http://localhost:5173',
    headless: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  reporter: [['html', { open: 'never' }], ['list']],
})
