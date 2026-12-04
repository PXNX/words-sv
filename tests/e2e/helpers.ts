import { type Page } from '@playwright/test';

export async function skipOnboarding(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('wordcircle-first-name-v1', 'Tester');
    localStorage.setItem('wordcircle-onboarding-v1', 'done');
    localStorage.setItem('wordcircle-onboarding-complete', '1');
    localStorage.setItem('wordcircle-tutorial-seen-v1', '1');
  });
}
