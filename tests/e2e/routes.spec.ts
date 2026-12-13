import { expect, test } from '@playwright/test';
import { skipOnboarding } from './helpers';

const routes = [
  '/wordle',
  '/hangman',
  '/anagram',
  '/pairs',
  '/grammar',
  '/progress',
  '/settings',
  '/grammar/topics',
  '/shadowing',
  '/speaking',
  '/listening-lab',
];

test.describe('routes', () => {
  test.beforeEach(async ({ page }) => {
    await skipOnboarding(page);
  });

  for (const route of routes) {
    test(`${route} responds`, async ({ page }) => {
      const res = await page.goto(route);
      expect(res?.status()).toBeLessThan(400);
      await expect(page.locator('body')).toBeVisible();
    });
  }
});
