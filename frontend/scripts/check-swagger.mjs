import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { createApp } from '../../backend/dist/application.js';

const app = await createApp();
let browser;
try {
  await app.listen(0, '127.0.0.1');
  browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.status() >= 400) console.log(`Swagger asset: ${response.status()} ${new URL(response.url()).pathname}`);
  });
  const response = await page.goto(`${await app.getUrl()}/swagger`, { waitUntil: 'networkidle' });
  assert.equal(response?.status(), 200);
  await page.locator('.info .title').getByText('SelmiDental API').waitFor();
  await page.locator('.opblock-summary-path').filter({ hasText: '/api/v1/health' }).first().waitFor();
  assert.deepEqual(errors, []);
  await page.screenshot({ path: '../docs/screenshots/foundation/swagger-ui-current.png' });
  console.log('Swagger UI rendered, listed the health endpoint and raised no page errors.');
} finally {
  await browser?.close();
  await app.close();
}
