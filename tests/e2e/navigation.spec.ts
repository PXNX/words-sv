import { expect, test } from '@playwright/test';
import { skipOnboarding } from './helpers';

test.describe('navigation', () => {
  test.beforeEach(async ({ page }) => {
    await skipOnboarding(page);
  });

  test('home has navigation links', async ({ page }) => {
    await page.goto('/');
    const links = page.locator('a[href]');
    expect(await links.count()).toBeGreaterThan(0);
  });

  test('settings page shows settings content', async ({ page }) => {
    await page.goto('/settings');
    await expect(page.locator('body')).toContainText(
      /Settings|Einstellungen|Impostazioni|Configuración|Paramètres|Configurações/i,
    );
  });

  test('progress page shows progress content', async ({ page }) => {
    await page.goto('/progress');
    await expect(page.locator('body')).toContainText(/Progress|Fortschritt|Progresso|Progreso|Progrès|Progresso/i);
  });
});
