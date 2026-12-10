import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadEnvFile } from 'node:process';

const localEnv = resolve('..', 'backend', '.env.local');
if (existsSync(localEnv)) loadEnvFile(localEnv);

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4210',
    channel: process.env.PW_CHANNEL || undefined,
  },
  webServer: [
    {
      command: 'npm start -- --port 4210 --proxy-config proxy.e2e.conf.json',
      url: 'http://127.0.0.1:4210',
      timeout: 120_000,
      reuseExistingServer: false,
    },
    {
      command: 'npm start',
      cwd: resolve('..', 'backend'),
      url: 'http://127.0.0.1:5100/api/v1/health/ready',
      timeout: 120_000,
      reuseExistingServer: false,
      env: { APP_MODE: 'local', API_HOST: '127.0.0.1', API_PORT: '5100' },
    },
  ],
});
