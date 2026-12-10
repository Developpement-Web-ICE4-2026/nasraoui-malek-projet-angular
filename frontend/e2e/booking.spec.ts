import { expect, Page, test } from '@playwright/test';

const password = 'local-e2e-password-1234';
const tunisDay = (date: Date) => new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Africa/Tunis', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
}).format(date);
const pad = (value: number) => String(value).padStart(2, '0');
const clock = (minutes: number) => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
/** Same format as the labDate pipe's default style, e.g. "mar. 12 janv., 09:00". */
const tunisDateTime = (date: string, time: string) => new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Africa/Tunis', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
}).format(new Date(`${date}T${time}:00+01:00`));

async function signOut(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Se déconnecter' }).click();
  await expect(page).toHaveURL(/connexion$/);
}

async function signInAsStaff(page: Page): Promise<void> {
  await page.getByLabel('Adresse e-mail').fill(process.env.DEMO_STAFF_EMAIL!);
  await page.getByLabel('Mot de passe').fill(process.env.DEMO_STAFF_PASSWORD!);
  await page.getByRole('button', { name: 'Se connecter' }).click();
  await expect(page.getByRole('heading', { name: 'Gestion des prestations' })).toBeVisible();
  await page.getByRole('link', { name: 'Rendez-vous et disponibilités' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Rendez-vous et disponibilités' })).toBeVisible();
}

test('only USER and CLIENT accounts reach the booking page', async ({ page }) => {
  await page.goto('/rendez-vous');
  await expect(page).toHaveURL(/connexion\?returnUrl=%2Frendez-vous/);
  await page.goto('/admin/rendez-vous');
  await expect(page).toHaveURL(/connexion\?returnUrl=%2Fadmin%2Frendez-vous/);
});

for (const width of [375, 768, 1440]) {
  test(`staff publishes slots, a dentist books, staff accepts and reschedules at ${width}px`, async ({ page }) => {
    test.skip(!process.env.DEMO_STAFF_EMAIL || !process.env.DEMO_STAFF_PASSWORD,
      'Set local DEMO_STAFF_EMAIL and DEMO_STAFF_PASSWORD to run the booking flow.');
    await page.setViewportSize({ width, height: 900 });

    // A far, randomized Tunis date/time keeps runs from overlapping each other's slots.
    const day = new Date(Date.now() + (250 + Math.floor(Math.random() * 90)) * 86400_000);
    const date = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Tunis' }).format(day);
    const hour = 7 + Math.floor(Math.random() * 9);
    const minute = [0, 15, 30, 45][Math.floor(Math.random() * 4)];
    const first = clock(hour * 60 + minute);
    const firstEnd = clock(hour * 60 + minute + 30);
    const second = clock(hour * 60 + minute + 60);
    const secondEnd = clock(hour * 60 + minute + 90);
    const dayLabel = tunisDay(new Date(`${date}T12:00:00Z`));

    // Staff publish two slots; a past time is refused by the custom validator.
    await page.goto('/connexion');
    await signInAsStaff(page);
    await page.getByLabel('Date').fill('2020-01-01');
    await page.getByLabel('Heure de début (Tunis)').fill('09:00');
    await page.getByRole('button', { name: 'Ajouter le créneau' }).click();
    await expect(page.getByText('Le créneau doit commencer dans le futur.')).toBeVisible();
    for (const time of [first, second]) {
      await page.getByLabel('Date').fill(date);
      await page.getByLabel('Heure de début (Tunis)').fill(time);
      await page.getByRole('button', { name: 'Ajouter le créneau' }).click();
      await expect(page.locator('.form-notice')).toContainText('Créneau ajouté.');
    }
    await signOut(page);

    // A new dentist account books the first slot.
    const email = `e2e-booking-${Date.now()}-${width}@example.local`;
    await page.getByRole('button', { name: 'Créer un compte' }).click();
    await page.getByLabel('Nom affiché').fill('Dr Rendez-vous E2E');
    await page.getByLabel('Adresse e-mail').fill(email);
    await page.getByLabel('Mot de passe').fill(password);
    await page.getByRole('button', { name: 'Créer mon compte' }).click();
    await page.getByRole('link', { name: 'Prendre rendez-vous avec le laboratoire' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Prendre rendez-vous' })).toBeVisible();

    await page.getByRole('button', { name: 'Envoyer la demande' }).click();
    await expect(page.getByText('Choisissez un créneau.')).toBeVisible();
    const dayGroup = page.getByRole('group', { name: dayLabel });
    await dayGroup.getByRole('radio', { name: `${first} – ${firstEnd}` }).check();
    await page.getByLabel('Objet du rendez-vous').fill('court');
    await page.getByRole('button', { name: 'Envoyer la demande' }).click();
    await expect(page.getByText('Décrivez l’objet en 10 à 1000 caractères.')).toBeVisible();
    await page.getByLabel('Objet du rendez-vous').fill('Présentation du flux numérique pour notre cabinet (démonstration).');
    await page.getByRole('button', { name: 'Envoyer la demande' }).click();
    await expect(page.locator('.form-notice')).toContainText('Demande envoyée.');
    const mine = page.locator('sd-appointment-card').filter({ hasText: first });
    await expect(mine).toContainText('En attente');
    await expect(mine).toContainText('Réservé jusqu’au');
    await expect(dayGroup.getByRole('radio', { name: `${first} – ${firstEnd}` })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: `../docs/screenshots/booking/booking-${width}.png`, fullPage: true });
    await signOut(page);

    // Staff accept, then move the appointment to the second slot.
    await signInAsStaff(page);
    const card = page.locator('sd-appointment-card').filter({ hasText: email });
    await expect(card).toContainText('En attente');
    await card.getByRole('button', { name: 'Accepter' }).click();
    await expect(page.locator('.form-notice')).toContainText('Décision enregistrée');
    await expect(card).toContainText('Confirmé');
    await card.getByLabel('Proposer un autre créneau').selectOption({ label: tunisDateTime(date, second) });
    await card.getByRole('button', { name: 'Déplacer' }).click();
    await expect(page.locator('.form-notice')).toContainText('Décision enregistrée');
    await expect(card.locator('.appointment-time')).toContainText(second);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    await page.screenshot({ path: `../docs/screenshots/booking/staff-${width}.png`, fullPage: true });

    // Clean up: cancel the appointment, then delete both now-free slots.
    await card.getByRole('button', { name: 'Annuler le rendez-vous' }).click();
    await card.getByRole('button', { name: 'Confirmer l’annulation' }).click();
    await expect(card).toContainText('Annulé');
    for (const [start, end] of [[first, firstEnd], [second, secondEnd]]) {
      const row = page.locator('.slot-row').filter({ has: page.getByRole('heading', { name: `${tunisDateTime(date, start)} – ${end}` }) });
      await expect(row).toContainText('Libre');
      await row.getByRole('button', { name: 'Supprimer' }).click();
      await row.getByRole('button', { name: 'Confirmer la suppression' }).click();
      await expect(page.locator('.form-notice')).toContainText('Créneau supprimé.');
    }
  });
}
