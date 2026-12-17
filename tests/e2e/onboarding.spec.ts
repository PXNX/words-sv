import { expect, test } from '@playwright/test';

test('a first visit opens the welcome flow', async ({ page }) => {
  await page.goto('/');
  // The welcome flow starts at the language or the name step, depending on what is stored.
  await expect(page.locator('.welcome')).toBeVisible();
});
