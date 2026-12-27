import { defineConfig } from '@playwright/test'

const remote = process.env.SMOKE_URL
const baseURL = remote || 'http://127.0.0.1:4191'

export default defineConfig({
  testDir: './tests/smoke',
  timeout: 90_000,
  use: {
    baseURL,
    viewport: { width: 1280, height: 720 },
    trace: 'retain-on-failure',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: remote ? undefined : {
    command: 'npm run build && npm run preview -- --bypass-lock --host 127.0.0.1 --port 4191 --strictPort',
    url: baseURL,
  },
})
