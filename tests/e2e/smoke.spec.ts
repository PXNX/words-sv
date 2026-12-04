import { expect, test } from '@playwright/test';
import { skipOnboarding } from './helpers';

test.describe('smoke', () => {
  test.beforeEach(async ({ page }) => {
    await skipOnboarding(page);
  });

  test('home loads', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/WordCircle/);
    await expect(page.locator('body')).toBeVisible();
  });

  test('wordle route loads', async ({ page }) => {
    await page.goto('/wordle');
    await expect(page.locator('body')).toContainText(/Wordle|Wort|Guess|word/i);
  });

  test('anagram route loads', async ({ page }) => {
    await page.goto('/anagram');
    await expect(page.locator('body')).toContainText(/Anagram|Buchstaben|letters|Desembaralhe|Anagrama/i);
  });

  test('pairs route loads', async ({ page }) => {
    await page.goto('/pairs');
    await expect(page.locator('body')).toContainText(/Pairs|Paare|Pares|Coppie|Paires|Moves|Züge/i);
  });

  test('hangman route loads', async ({ page }) => {
    await page.goto('/hangman');
    await expect(page.locator('body')).toContainText(/Hangman|Galgen|Impiccato|Pendu/i);
  });
});
