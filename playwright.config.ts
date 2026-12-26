import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4190'

export default defineConfig({
  testDir: './tests/browser',
  timeout: 90_000,
  use: {
    baseURL,
    trace: 'retain-on-failure',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  webServer: {
    command: 'vite build --mode e2e --outDir dist-e2e && vite preview --bypass-lock --outDir dist-e2e --host 127.0.0.1 --port 4190 --strictPort',
    url: baseURL,
  },
})
