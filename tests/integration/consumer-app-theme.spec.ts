import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { setScheme } from './scheme';

const ORIGIN = `http://127.0.0.1:${process.env.UI_KIT_TEST_PORT ?? '4173'}`;

/** Resolve a CSS color value to the computed `rgb()` form in the current color scheme. */
async function resolveColor(page: Page, value: string) {
  return page.evaluate((css) => {
    const probe = document.createElement('div');
    probe.style.color = css;
    document.body.append(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
  }, value);
}

async function backgroundOf(page: Page, selector: string) {
  return page
    .locator(selector)
    .first()
    .evaluate((el) => getComputedStyle(el).backgroundColor);
}

test.describe('theme v2', () => {
  // I2
  test('I2 loads the Inter font from the same origin', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (request) => requests.push(request.url()));
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Tickets' })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.fonts.check('14px "Inter Variable"'))).toBe(true);
    const fonts = requests.filter((url) => /\.woff2?$/.test(url));
    expect(fonts.length).toBeGreaterThan(0);
    for (const url of requests) expect(new URL(url).origin).toBe(ORIGIN);
  });

  // I5 and E2 (header height, sticky side panel is in consumer-app-record.spec.ts)
  test('I5 gives the header a height of 52px', async ({ page }) => {
    await page.goto('/');
    const header = await page.getByRole('banner').boundingBox();
    expect(header?.height).toBe(52);
  });

  // I6
  for (const scheme of ['light', 'dark'] as const) {
    test(`I6 gives the canvas to the main area and the surface to the shell in the ${scheme} scheme`, async ({
      page,
    }) => {
      await setScheme(page, scheme);
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-mantine-color-scheme', scheme);
      const canvas = await resolveColor(page, 'var(--constellation-canvas)');
      const surface = await resolveColor(page, 'var(--constellation-surface)');
      expect(canvas).not.toBe(surface);
      expect(await backgroundOf(page, 'main')).toBe(canvas);
      expect(await backgroundOf(page, 'header')).toBe(surface);
      expect(await backgroundOf(page, 'nav[aria-label="Main navigation"]')).toBe(surface);
    });
  }

  // I7
  test('I7 opens the navbar with the burger button and shows the nav links at 390px', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Toggle navigation' }).click();
    await expect(page.getByRole('link', { name: /^Users/ })).toBeInViewport();
  });

  // I11
  for (const scheme of ['light', 'dark'] as const) {
    test(`I11 colors the navbar counts and passes axe in the ${scheme} scheme`, async ({
      page,
    }) => {
      await setScheme(page, scheme);
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-mantine-color-scheme', scheme);
      const nav = page.getByRole('navigation', { name: 'Main navigation' });
      await expect(nav.getByRole('link', { name: 'SLA breached 3 tickets' })).toBeVisible();
      const countColor = (name: string) =>
        nav
          .getByRole('link', { name })
          .locator('.constellation-nav-count')
          .evaluate((el) => getComputedStyle(el).color);
      const red = await countColor('SLA breached 3 tickets');
      const gray = await countColor('Unassigned 7 tickets');
      expect(red).not.toBe(gray);
      const contrast = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
      expect(contrast.violations).toEqual([]);
    });
  }

  // I12
  for (const scheme of ['light', 'dark'] as const) {
    test(`I12 keeps the error border and the focus border of inputs in the ${scheme} scheme`, async ({
      page,
    }) => {
      await setScheme(page, scheme);
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-mantine-color-scheme', scheme);
      const border = (label: string) =>
        page
          .getByRole('textbox', { name: label })
          .or(page.getByRole('combobox', { name: label }))
          .evaluate((el) => getComputedStyle(el).borderTopColor);
      const error = await resolveColor(page, 'var(--mantine-color-error)');
      const control = await resolveColor(page, 'var(--constellation-border-control)');
      const primary = await resolveColor(page, 'var(--mantine-primary-color-filled)');
      expect(await border('Error input')).toBe(error);
      expect(await border('Error select')).toBe(error);
      expect(await border('Default input')).toBe(control);
      expect(await border('Plain select')).toBe(control);
      await page.getByLabel('Focus input').focus();
      await expect.poll(() => border('Focus input')).toBe(primary);
    });
  }

  // E2: the focus order of the shell
  test('E2 moves the focus through the skip link, the header, the navbar links, and the footer', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: /Search/ })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: /color scheme/ })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: /^Tickets/ }).first()).toBeFocused();
  });
});
