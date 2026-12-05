import { expect, test } from '@playwright/test';
import { skipOnboarding } from './helpers';

test.describe('learning modes', () => {
  test.beforeEach(async ({ page }) => {
    await skipOnboarding(page);
  });

  test('grammar topics shows topics and opens a topic', async ({ page }) => {
    await page.goto('/grammar/topics');
    await expect(page.locator('body')).toContainText(/Grammar topics|Grammatik-Themen/);
    const open = page.locator('button:has-text("Open topic"), button:has-text("Thema öffnen")').first();
    if (await open.count()) {
      await open.click();
      await expect(page.locator('body')).toContainText(/Examples|Beispiele/);
    }
  });

  test('shadowing shows a sentence and controls', async ({ page }) => {
    await page.goto('/shadowing');
    await expect(page.locator('body')).toContainText(/Shadowing|Nachsprechen/);
    expect(await page.locator('button').count()).toBeGreaterThan(0);
  });

  test('listening lab shows noise and accent controls', async ({ page }) => {
    await page.goto('/listening-lab');
    await expect(page.locator('body')).toContainText(/Listening lab|Hör-Labor/);
    await expect(page.locator('select').first()).toBeVisible();
  });

  test('speaking prompts shows prompt and controls', async ({ page }) => {
    await page.goto('/speaking');
    await expect(page.locator('body')).toContainText(/Speaking prompts|Sprechimpulse/);
    expect(await page.locator('button').count()).toBeGreaterThan(0);
  });
});
