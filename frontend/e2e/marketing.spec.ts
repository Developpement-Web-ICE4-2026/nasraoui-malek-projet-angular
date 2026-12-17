import { expect, test } from '@playwright/test';

test('premium homepage renders the licensed cast and illustrative photography responsively', async ({ page }) => {
  test.setTimeout(90_000);
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await expect(page.locator('.model-stage canvas')).toBeVisible({ timeout: 25_000 });
    await expect(page.locator('.model-message')).toHaveCount(0);
    await expect(page.locator('.equipment-layout img')).toHaveCount(4);
    for (const photo of await page.locator('.equipment-layout img').all()) {
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate(image => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: `../docs/screenshots/marketing/home-fr-${width}.png`, fullPage: true });
  }
  const canvas = page.locator('.model-stage canvas');
  const firstFrame = await canvas.screenshot({ path: '../docs/screenshots/marketing/model-turn-start.png' });
  await page.waitForTimeout(3000);
  expect((await canvas.screenshot({ path: '../docs/screenshots/marketing/model-turn-after-3s.png' })).equals(firstFrame)).toBe(false);
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('button', { name: 'Reset view' })).toBeVisible();
  await page.getByRole('button', { name: 'Reset view' }).click();
  await page.getByRole('contentinfo').getByRole('link', { name: 'The laboratory', exact: true }).click();
  await expect(page.locator('.laboratory-visual img')).toHaveCount(2);
  await page.locator('.laboratory-visual').scrollIntoViewIfNeeded();
  await page.evaluate(() => Promise.all(Array.from(document.querySelectorAll<HTMLImageElement>('.laboratory-visual img')).map(image => image.decode())));
  await page.screenshot({ path: '../docs/screenshots/marketing/laboratory-en-1440.png', fullPage: true });
});

test('staff chooses a cover and multiple gallery images for a service', async ({ page, request }) => {
  test.skip(!process.env.DEMO_STAFF_EMAIL || !process.env.DEMO_STAFF_PASSWORD, 'Local demo staff credentials required.');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/connexion');
  await page.getByLabel('Adresse e-mail').fill(process.env.DEMO_STAFF_EMAIL!);
  await page.getByLabel('Mot de passe').fill(process.env.DEMO_STAFF_PASSWORD!);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page).toHaveURL(/\/admin\/services/);
  await page.locator('sd-staff-tabs').screenshot({ path: '../docs/screenshots/marketing/staff-navigation-fr-1440.png' });
  const slug = `e2e-marketing-${Date.now()}`;
  await page.getByLabel('Identifiant public').fill(slug);
  await page.getByLabel('Intitulé en français').fill('Démonstration photo');
  await page.getByLabel('Intitulé en anglais').fill('Photo demonstration');
  await page.getByLabel('Photo de couverture').selectOption('milling-machine');
  await page.locator('.service-photo-editor fieldset').getByText('Impression résine').click();
  await page.locator('.service-photo-editor fieldset').getByText('Numérisation intra-orale').click();
  await page.getByRole('button', { name: 'Ajouter la prestation' }).click();
  await expect(page.locator('.form-notice')).toContainText('Prestation ajoutée');
  await expect(page.getByRole('link', { name: 'Dossiers / Cases' }).locator('svg')).toBeVisible();
  const detail = await request.get(`/api/v1/services/${slug}`);
  expect(detail.status()).toBe(200);
  expect(await detail.json()).toMatchObject({ coverPhoto: 'milling-machine', galleryPhotos: ['resin-printer-1', 'intraoral-scanner'] });
  await page.getByRole('link', { name: 'SelmiDental' }).click();
  await page.locator(`.service-row[href="/services/${slug}"]`).click();
  await expect(page.locator('.service-detail-gallery img')).toHaveCount(2);
  await page.screenshot({ path: '../docs/screenshots/marketing/service-fr-1440.png', fullPage: true });
  const staffLogin = await request.post('/api/v1/auth/demo/login', { data: {
    email: process.env.DEMO_STAFF_EMAIL, password: process.env.DEMO_STAFF_PASSWORD,
  } });
  expect(staffLogin.status()).toBe(200);
  const staff = await staffLogin.json();
  expect((await request.delete(`/api/v1/services/${slug}`, { headers: { authorization: `Bearer ${staff.token}` } })).status()).toBe(204);
});
