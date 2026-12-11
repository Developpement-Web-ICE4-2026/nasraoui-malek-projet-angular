import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';

test('verified dentist submits physical and digital cases in FR/EN at all target widths', async ({ page, request }) => {
  test.setTimeout(90_000);
  test.skip(!process.env.DEMO_STAFF_EMAIL || !process.env.DEMO_STAFF_PASSWORD, 'Local staff credentials required.');
  const email = `e2e-case-${randomUUID()}@example.local`;
  const password = randomUUID() + randomUUID();
  const registration = await request.post('/api/v1/auth/demo/register', {
    data: { email, password, displayName: 'Dentiste démo dossiers' },
  });
  expect(registration.status()).toBe(201);
  const client = await registration.json();
  const headers = { authorization: `Bearer ${client.token}` };
  expect((await request.put('/api/v1/me/clinic', { headers, data: {
    name: 'Cabinet de démonstration', addressLine: '12 rue fictive', city: 'Sfax', postalCode: '3000', phone: '74000000',
  } })).status()).toBe(200);
  expect((await request.post('/api/v1/me/client-verification', { headers, data: {} })).status()).toBe(200);
  const staffResponse = await request.post('/api/v1/auth/demo/login', {
    data: { email: process.env.DEMO_STAFF_EMAIL, password: process.env.DEMO_STAFF_PASSWORD },
  });
  expect(staffResponse.status()).toBe(200);
  const staff = await staffResponse.json();
  expect((await request.post(`/api/v1/users/${client.user.id}/verification`, {
    headers: { authorization: `Bearer ${staff.token}` }, data: { decision: 'APPROVE' },
  })).status()).toBe(200);
  await request.post('/api/v1/auth/logout', { headers: { authorization: `Bearer ${staff.token}` } });
  await page.goto('/connexion');
  await page.getByLabel('Adresse e-mail').fill(email);
  await page.getByLabel('Mot de passe').fill(password);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  const panel = page.locator('sd-case-submission');
  await expect(panel.getByRole('heading', { name: 'Confier un travail au laboratoire' })).toBeVisible();
  await panel.getByRole('button', { name: 'Envoyer la demande de travail' }).click();
  await expect(panel.getByLabel('Prestation', { exact: true })).toBeFocused();
  await panel.getByLabel('Prestation', { exact: true }).selectOption('zirconia');
  await panel.getByLabel('Référence du dossier').fill('DEMO-E2E-001');
  await panel.getByLabel('Matériau demandé').fill('Zircone');
  await panel.getByLabel('Date souhaitée (Tunis)').fill('2020-01-01');
  await panel.getByLabel('Consignes pour le laboratoire').fill('Travail de démonstration sur modèle fictif.');
  await panel.getByRole('button', { name: 'Envoyer la demande de travail' }).click();
  await expect(panel.locator('#case-date-error')).not.toBeEmpty();
  const dueDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  await panel.getByLabel('Date souhaitée (Tunis)').fill(dueDate);
  for (const width of [375, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect(panel.locator('input[type=file]')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await panel.screenshot({ path: `../docs/screenshots/cases/submission-fr-${width}.png` });
  }
  await panel.getByRole('button', { name: 'Envoyer la demande de travail' }).click();
  await expect(panel.getByRole('heading', { name: 'Demande enregistrée' })).toBeVisible();
  await expect(panel.locator('.case-code')).toContainText('SD-');
  await page.getByRole('button', { name: 'English' }).click();
  await expect(panel).toContainText('Awaiting laboratory review.');
  await panel.getByRole('button', { name: 'Prepare another request' }).click();
  await panel.getByLabel('Service', { exact: true }).selectOption('zirconia');
  await panel.getByLabel('Case reference').fill('DEMO-E2E-002');
  await panel.getByLabel('Requested material').fill('Zirconia');
  await panel.getByLabel('Impression type').selectOption('DIGITAL');
  await panel.getByLabel('Requested date (Tunis)').fill(dueDate);
  await panel.getByLabel('Instructions for the laboratory').fill('Fictional digital request, without attachments.');
  await expect(panel).toContainText('private case workspace');
  await panel.screenshot({ path: '../docs/screenshots/cases/submission-en-1440.png' });
  await panel.getByRole('button', { name: 'Send work request' }).click();
  await expect(panel.getByRole('heading', { name: 'Request recorded' })).toBeVisible();
  await panel.getByLabel('Choose a private file').setInputFiles({ name: 'synthetic.pdf', mimeType: 'application/pdf',
    buffer: Buffer.from('%PDF-1.7\nSynthetic demo only.\n%%EOF') });
  await panel.getByRole('button', { name: 'Attach file', exact: true }).click();
  await expect(panel.getByText('File attached.', { exact: true })).toBeVisible();
  await expect(panel.getByRole('button', { name: 'Download', exact: true })).toBeVisible();
  await panel.screenshot({ path: '../docs/screenshots/cases/private-file-en-1440.png' });
  await page.getByRole('link', { name: 'Track my cases' }).click();
  await expect(page.getByRole('heading', { name: 'My cases' })).toBeVisible();
  await expect(page.locator('.case-list li')).toHaveCount(2);
  await page.locator('.case-list li').first().getByRole('link', { name: 'View case' }).click();
  await expect(page.getByRole('heading', { name: 'History' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Download' })).toBeVisible();
  await page.screenshot({ path: '../docs/screenshots/cases/portal-en-1440.png' });
  const staffPage = await page.context().newPage();
  await staffPage.goto('/connexion');
  await staffPage.getByRole('button', { name: 'Français' }).click();
  await staffPage.getByLabel('Adresse e-mail').fill(process.env.DEMO_STAFF_EMAIL);
  await staffPage.getByLabel('Mot de passe').fill(process.env.DEMO_STAFF_PASSWORD);
  await staffPage.getByRole('button', { name: 'Se connecter' }).click();
  await expect(staffPage).toHaveURL(/\/admin\/services/);
  await staffPage.getByRole('link', { name: 'Dossiers / Cases' }).click();
  await expect(staffPage.getByRole('heading', { name: 'Tableau de production' })).toBeVisible();
  await expect(staffPage.locator('.case-list li')).not.toHaveCount(0);
  await staffPage.screenshot({ path: '../docs/screenshots/cases/dashboard-fr-1440.png' });
  await staffPage.locator('.case-list li').nth(1).getByRole('link', { name: 'Voir le dossier' }).click();
  await staffPage.getByLabel('Prochain statut').selectOption('AWAITING_COLLECTION');
  await staffPage.getByRole('button', { name: 'Enregistrer le statut' }).click();
  await expect(staffPage.locator('.case-history li')).toHaveCount(2);
  await staffPage.close();
});
