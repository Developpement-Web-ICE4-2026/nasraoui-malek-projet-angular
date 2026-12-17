import { expect, test } from '@playwright/test';

const e2eServiceSlug = 'e2e-browser-test-catalog';

for (const width of [375, 768, 1440]) {
  test(`database catalog and laboratory routes at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.getByRole('link', { name: 'Prothèses en zircone' }).click();
    await expect(page).toHaveURL(/services\/zirconia$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Prothèses en zircone');
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Zirconia prostheses');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Zirconia prostheses');
    await page.getByRole('contentinfo').getByRole('link', { name: 'The laboratory', exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The laboratory');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: `../docs/screenshots/foundation/laboratory-${width}.png`, fullPage: true });
    await page.goto('/services/missing');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Service not found');
  });

  test(`staff can manage the bilingual catalog at ${width}px`, async ({ page }) => {
    test.skip(!process.env.DEMO_STAFF_EMAIL || !process.env.DEMO_STAFF_PASSWORD,
      'Set local DEMO_STAFF_EMAIL and DEMO_STAFF_PASSWORD to run staff-flow coverage.');
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/admin/services');
    await expect(page).toHaveURL(/connexion\?returnUrl=/);
    await page.getByLabel('Adresse e-mail').fill(process.env.DEMO_STAFF_EMAIL!);
    await page.getByLabel('Mot de passe').fill(process.env.DEMO_STAFF_PASSWORD!);
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await expect(page.getByRole('heading', { name: 'Gestion des prestations' })).toBeVisible();

    const slug = e2eServiceSlug;
    const serviceRow = page.locator('.service-admin-row').filter({ hasText: slug });
    if (await serviceRow.count()) {
      await serviceRow.getByRole('button', { name: 'Modifier' }).click();
      const publish = page.getByLabel('Publier cette prestation sur le site');
      if (!await publish.isChecked()) await publish.check();
      await page.getByLabel('Intitulé en français').fill('Prestation de test');
      await page.getByLabel('Intitulé en anglais').fill('Test service');
      await page.getByRole('button', { name: 'Enregistrer les modifications' }).click();
      await expect(page.locator('.form-notice')).toContainText('Modifications enregistrées.');
    } else {
      await page.getByLabel('Identifiant public').fill(slug);
      await page.getByLabel('Intitulé en français').fill('Prestation de test');
      await page.getByLabel('Intitulé en anglais').fill('Test service');
      await page.getByRole('button', { name: 'Ajouter la prestation' }).click();
      await expect(page.locator('.form-notice')).toContainText('Prestation ajoutée.');
    }
    await expect(page.getByRole('heading', { name: 'Modifier la prestation' })).toBeVisible();
    await page.screenshot({
      path: `../docs/screenshots/foundation/staff-${width}.png`,
      fullPage: true,
    });

    await page.getByLabel('Intitulé en anglais').fill('Updated test service');
    await page.getByRole('button', { name: 'Enregistrer les modifications' }).click();
    await expect(page.locator('.form-notice')).toContainText('Modifications enregistrées.');
    await serviceRow.getByRole('button', { name: 'Retirer du site' }).click();
    await serviceRow.getByRole('button', { name: 'Confirmer le retrait' }).click();
    await expect(page.locator('.form-notice')).toContainText('Prestation retirée du site.');
    await expect(serviceRow).toContainText('Non publié');

    await page.goto(`/services/${slug}`);
    await expect(page.getByRole('heading', { name: 'Prestation introuvable' })).toBeVisible();
  });
}

test('catalog reports failed and empty loads and lets the visitor retry', async ({ page }) => {
  await page.route('**/api/v1/services', route => route.fulfill({ status: 503, body: '{}' }));
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('momentanément indisponible');
  await page.unroute('**/api/v1/services');
  await page.route('**/api/v1/services', route => route.fulfill({ json: [] }));
  await page.getByRole('button', { name: 'Réessayer' }).click();
  await expect(page.getByText('Les prestations seront disponibles prochainement.')).toBeVisible();
});
