import { expect, test } from '@playwright/test';
import { skipOnboarding } from './helpers';

test.describe('interactions', () => {
  test.beforeEach(async ({ page }) => {
    await skipOnboarding(page);
    // The guided wordle round would cover the board on a first visit.
    await page.addInitScript(() => localStorage.setItem('wordcircle-wordle-tutorial-v1', 'complete'));
  });

  test('an unknown route shows the 404 page', async ({ page }) => {
    await page.goto('/this-page-does-not-exist');
    await expect(page.locator('body')).toContainText('404');
  });

  test('pairs counts a move after flipping two cards', async ({ page }) => {
    await page.goto('/pairs');
    const cards = page.locator('.pairs-card');
    await cards.nth(0).click();
    await cards.nth(1).click();
    await expect(page.locator('body')).toContainText(/(Moves|Züge)\D*1/);
  });

  test('wordle puts a pressed key into the tray', async ({ page }) => {
    await page.goto('/wordle');
    const key = page.locator('.wordle-key').first();
    const letter = (await key.textContent())?.trim() ?? '';
    expect(letter.length).toBeGreaterThan(0);
    await key.click();
    await expect(page.locator('.wordle-tray').first()).toContainText(letter);
  });
});
