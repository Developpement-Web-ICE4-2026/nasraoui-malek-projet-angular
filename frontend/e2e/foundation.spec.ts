import { expect, test } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

for (const [width, height] of [[375, 812], [768, 1024], [1440, 900]]) {
  test(`bilingual laboratory overview at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('La précision, dans chaque détail.');
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
    expect(await page.locator('header img').evaluate(img => (img as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Aller au contenu' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
    const english = page.getByRole('button', { name: 'English' });
    await english.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(english).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('in every detail.');
    await page.getByRole('contentinfo').getByRole('link', { name: 'The laboratory' }).click();
    await expect(page).toHaveURL(/laboratoire$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('The laboratory');
    await page.getByRole('button', { name: 'Français' }).click();
    await page.goto('/');
    await expect(page.getByRole('button', { name: 'Français' })).toHaveAttribute('aria-pressed', 'true');

    if (process.env.SAVE_SCREENSHOTS === '1') {
      const dir = resolve('../docs/screenshots/foundation');
      await mkdir(dir, { recursive: true });
      await page.screenshot({ path: resolve(dir, `fr-${width}.png`), fullPage: true });
    }
    expect(errors).toEqual([]);
  });
}
