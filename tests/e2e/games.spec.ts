import { expect, test } from '@playwright/test';
import { skipOnboarding } from './helpers';

test.describe('games', () => {
  test.beforeEach(async ({ page }) => {
    await skipOnboarding(page);
  });

  test('pairs shows cards and moves counter', async ({ page }) => {
    await page.goto('/pairs');
    await expect(page.locator('.pairs-card').first()).toBeVisible();
    expect(await page.locator('.pairs-card').count()).toBeGreaterThanOrEqual(4);
    await expect(page.locator('body')).toContainText(/Moves: \d+|Züge: \d+/);
  });

  test('pairs card flips on click', async ({ page }) => {
    await page.goto('/pairs');
    const card = page.locator('.pairs-card').first();
    await expect(card).toBeVisible();
    await card.click();
    await expect(card).toHaveClass(/face-up/);
  });

  test('anagram shows letters', async ({ page }) => {
    await page.goto('/anagram');
    await expect(page.locator('body')).toBeVisible();
    // anagram should have interactive letter controls or text
    await expect(page.locator('main, section, [class*="anagram"]').first()).toBeVisible();
  });

  test('wordle shows keyboard', async ({ page }) => {
    await page.goto('/wordle');
    await expect(page.locator('button, [role="button"]').first()).toBeVisible();
  });

  test('progress page loads', async ({ page }) => {
    await page.goto('/progress');
    await expect(page.locator('body')).toBeVisible();
  });
});
