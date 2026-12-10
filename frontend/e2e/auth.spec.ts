import { expect, Page, test } from '@playwright/test';

const password = 'local-e2e-password-1234';

async function signOut(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  await expect(page).toHaveURL(/connexion$/);
}

test('protected routes send anonymous visitors to sign-in', async ({ page }) => {
  await page.goto('/compte');
  await expect(page).toHaveURL(/connexion\?returnUrl=%2Fcompte/);
  await page.goto('/admin/utilisateurs');
  await expect(page).toHaveURL(/connexion\?returnUrl=%2Fadmin%2Futilisateurs/);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page.getByRole('alert').first()).toContainText('Vérifiez les champs signalés.');
});

for (const width of [375, 768, 1440]) {
  test(`dentist registers, records a clinic and is verified by staff at ${width}px`, async ({ page }) => {
    test.skip(!process.env.DEMO_STAFF_EMAIL || !process.env.DEMO_STAFF_PASSWORD,
      'Set local DEMO_STAFF_EMAIL and DEMO_STAFF_PASSWORD to run the verification flow.');
    const email = `e2e-dentist-${Date.now()}-${width}@example.local`;
    await page.setViewportSize({ width, height: 900 });

    await page.goto('/');
    await page.getByRole('link', { name: 'Connexion' }).click();
    await page.getByRole('button', { name: 'Créer un compte' }).click();
    await page.getByLabel('Nom affiché').fill('Dr Démo E2E');
    await page.getByLabel('Adresse e-mail').fill(email);
    await page.getByLabel('Mot de passe').fill(password);
    await page.getByRole('button', { name: 'Créer mon compte' }).click();

    await expect(page.getByRole('heading', { level: 1, name: 'Mon compte' })).toBeVisible();
    await expect(page.locator('.account-facts')).toContainText('Utilisateur');
    await expect(page.getByRole('button', { name: 'Demander la vérification' })).toBeDisabled();

    await page.getByLabel('Nom du cabinet').fill('Cabinet dentaire de démonstration');
    await page.getByLabel('Adresse').fill('12 rue fictive');
    await page.getByLabel('Ville').fill('Sfax');
    await page.getByLabel('Code postal').fill('30a');
    await page.getByLabel('Téléphone').fill('12');
    await page.getByRole('button', { name: 'Enregistrer le cabinet' }).click();
    await expect(page.getByText('Le code postal tunisien compte 4 chiffres.')).toBeVisible();
    await expect(page.getByText('Saisissez un numéro tunisien à 8 chiffres.')).toBeVisible();
    await page.getByLabel('Code postal').fill('3000');
    await page.getByLabel('Téléphone').fill('74 000 000');
    await page.getByRole('button', { name: 'Enregistrer le cabinet' }).click();
    await expect(page.locator('.form-notice')).toContainText('Cabinet enregistré.');
    await expect(page.getByLabel('Téléphone')).toHaveValue('+216 74 000 000');

    await page.getByRole('button', { name: 'Demander la vérification' }).click();
    await expect(page.locator('.verification-state')).toContainText('Demande envoyée');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: `../docs/screenshots/auth/account-${width}.png`, fullPage: true });

    // A USER cannot open the staff workspace through the router.
    await page.evaluate(() => history.pushState({}, '', '/admin/utilisateurs'));
    await page.evaluate(() => dispatchEvent(new PopStateEvent('popstate')));
    await expect(page).toHaveURL(/compte$/);

    await signOut(page);
    await page.getByLabel('Adresse e-mail').fill(process.env.DEMO_STAFF_EMAIL!);
    await page.getByLabel('Mot de passe').fill(process.env.DEMO_STAFF_PASSWORD!);
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await expect(page.getByRole('heading', { name: 'Gestion des prestations' })).toBeVisible();
    await page.getByRole('link', { name: 'Comptes et vérifications' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Comptes et vérifications' })).toBeVisible();
    await expect(page.getByText('Seul un administrateur peut modifier les rôles.')).toBeVisible();

    const pending = page.locator('section[aria-labelledby="pending-heading"] sd-user-row').filter({ hasText: email });
    await expect(pending).toContainText('Cabinet dentaire de démonstration · Sfax 3000');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: `../docs/screenshots/auth/verification-${width}.png`, fullPage: true });
    await pending.getByRole('button', { name: 'Approuver' }).click();
    await expect(page.locator('.form-notice')).toContainText('le rôle client a été attribué');
    await expect(pending).toHaveCount(0);
    await expect(page.locator('sd-user-row').filter({ hasText: email })).toContainText('Dentiste vérifié');

    await signOut(page);
    await page.getByLabel('Adresse e-mail').fill(email);
    await page.getByLabel('Mot de passe').fill(password);
    await page.getByRole('button', { name: 'Se connecter' }).click();
    await expect(page.locator('.account-facts')).toContainText('Dentiste vérifié');
    await expect(page.locator('.verification-state')).toContainText('Votre compte dentiste est vérifié.');
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.locator('.account-facts')).toContainText('Verified dentist');
  });
}

test('administrator can grant the staff role from the accounts list', async ({ page }) => {
  test.skip(!process.env.DEMO_ADMIN_EMAIL || !process.env.DEMO_ADMIN_PASSWORD,
    'Set local DEMO_ADMIN_EMAIL and DEMO_ADMIN_PASSWORD to run the admin flow.');
  const email = `e2e-promote-${Date.now()}@example.local`;
  await page.goto('/connexion');
  await page.getByRole('button', { name: 'Créer un compte' }).click();
  await page.getByLabel('Nom affiché').fill('Futur personnel');
  await page.getByLabel('Adresse e-mail').fill(email);
  await page.getByLabel('Mot de passe').fill(password);
  await page.getByRole('button', { name: 'Créer mon compte' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Mon compte' })).toBeVisible();
  await signOut(page);

  await page.getByLabel('Adresse e-mail').fill(process.env.DEMO_ADMIN_EMAIL!);
  await page.getByLabel('Mot de passe').fill(process.env.DEMO_ADMIN_PASSWORD!);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await page.getByRole('link', { name: 'Comptes et vérifications' }).click();
  const row = page.locator('sd-user-row').filter({ hasText: email });
  await row.getByLabel('Rôle de Futur personnel').selectOption('STAFF');
  await row.getByRole('button', { name: 'Appliquer' }).click();
  await expect(page.locator('.form-notice')).toContainText('Rôle mis à jour.');
  await expect(row).toContainText('Personnel du laboratoire');
});
