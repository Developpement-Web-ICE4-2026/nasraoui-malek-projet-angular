import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadEnvFile } from 'node:process';

const localEnv = resolve('..', 'backend', '.env.local');
if (existsSync(localEnv)) loadEnvFile(localEnv);

const webPort = process.env.E2E_WEB_PORT ?? '4210';
const apiPort = process.env.E2E_API_PORT ?? '5100';
const compose = process.env.E2E_COMPOSE === '1';

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  use: {
    baseURL: `http://127.0.0.1:${compose ? '4200' : webPort}`,
    channel: process.env.PW_CHANNEL || undefined,
  },
  webServer: compose ? undefined : [
    {
      command: `npm start -- --port ${webPort} --proxy-config proxy.e2e.conf.mjs`,
      url: `http://127.0.0.1:${webPort}`,
      env: { E2E_API_PORT: apiPort },
      timeout: 120_000,
      reuseExistingServer: false,
    },
    {
      command: 'npm start',
      cwd: resolve('..', 'backend'),
      url: `http://127.0.0.1:${apiPort}/api/v1/health/ready`,
      timeout: 120_000,
      reuseExistingServer: false,
      env: { APP_MODE: 'local', API_HOST: '127.0.0.1', API_PORT: apiPort },
    },
  ],
});
