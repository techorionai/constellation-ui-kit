import type { Page } from '@playwright/test';

/** Set the Mantine color scheme before the page loads. */
export async function setScheme(page: Page, scheme: 'light' | 'dark') {
  await page.addInitScript((value) => {
    window.localStorage.setItem('mantine-color-scheme-value', value);
  }, scheme);
}
