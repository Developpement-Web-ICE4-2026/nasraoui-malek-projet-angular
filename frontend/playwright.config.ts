import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4210',
    channel: process.env.PW_CHANNEL || undefined,
  },
  webServer: {
    command: 'npm start -- --port 4210',
    url: 'http://127.0.0.1:4210',
    timeout: 120_000,
    reuseExistingServer: false,
  },
});
