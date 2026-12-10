import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { setScheme } from './scheme';

const ORIGIN = `http://127.0.0.1:${process.env.UI_KIT_TEST_PORT ?? '4173'}`;

async function collectCspViolations(page: Page) {
  await page.addInitScript(() => {
    (window as unknown as { __csp: string[] }).__csp = [];
    document.addEventListener('securitypolicyviolation', (event) => {
      (window as unknown as { __csp: string[] }).__csp.push(
        `${event.violatedDirective} ${event.blockedURI}`,
      );
    });
  });
}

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

test.describe('consumer app', () => {
  // I3
  test('I3 renders the layout, the header, and the links with no console error', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1, name: 'Tickets' })).toBeVisible();
    await expect(page.getByText('Consumer app')).toBeVisible();
    await expect(page.getByRole('link', { name: /^Tickets/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Users' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  // I4
  test('I4 keeps the color scheme after a reload, before React renders', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-mantine-color-scheme', 'light');
    await page.getByRole('button', { name: /switch to dark/i }).click();
    await expect(html).toHaveAttribute('data-mantine-color-scheme', 'dark');
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        (window as unknown as { __scheme: string | null }).__scheme =
          document.documentElement.getAttribute('data-mantine-color-scheme');
      });
    });
    await page.reload();
    const atDomReady = await page.evaluate(
      () => (window as unknown as { __scheme: string | null }).__scheme,
    );
    expect(atDomReady).toBe('dark');
  });

  // I5
  test('I5 sends all requests to the origin of the app', async ({ page }) => {
    const hosts = new Set<string>();
    page.on('request', (request) => {
      const url = new URL(request.url());
      if (url.protocol === 'http:' || url.protocol === 'https:') hosts.add(url.origin);
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect([...hosts]).toEqual([ORIGIN]);
  });

  // I6
  test('I6 has zero CSP violations and sends the CSP header', async ({ page }) => {
    await collectCspViolations(page);
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    const response = await page.goto('/');
    const csp = response?.headers()['content-security-policy'] ?? '';
    expect(csp).toContain("script-src 'self'");
    expect(csp).not.toContain("script-src 'unsafe-inline'");
    expect(csp).not.toContain('unsafe-eval');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.getByRole('button', { name: 'Delete' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    const violations = await page.evaluate(() => (window as unknown as { __csp: string[] }).__csp);
    expect(violations).toEqual([]);
    expect(errors).toEqual([]);
  });

  // I8
  for (const scheme of ['light', 'dark'] as const) {
    test(`I8 has no accessibility violation in the ${scheme} scheme`, async ({ page }) => {
      await setScheme(page, scheme);
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-mantine-color-scheme', scheme);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const results = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
      expect(results.violations).toEqual([]);
      const all = await new AxeBuilder({ page }).analyze();
      expect(all.violations).toEqual([]);
    });
  }

  // I9
  test('I9 opens the navbar with the burger button on a small screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/');
    const link = page.getByRole('link', { name: 'Users' });
    await expect(link).not.toBeInViewport();
    await page.getByRole('button', { name: 'Toggle navigation' }).click();
    await expect(link).toBeInViewport();
    await link.click();
    await expect(page).toHaveURL(/#users$/);
  });

  // A-I2
  for (const [scheme, shade] of [
    ['light', 7],
    ['dark', 4],
  ] as const) {
    test(`A-I2 shows the kit focus outline on keyboard focus in the ${scheme} scheme`, async ({
      page,
    }) => {
      await collectCspViolations(page);
      await setScheme(page, scheme);
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      // D11 of issue 13: the skip link is the first Tab stop. The first button is the second.
      await page.keyboard.press('Tab');
      await expect(page.locator(':focus')).toHaveText('Skip to main content');
      await page.keyboard.press('Tab');
      const focused = page.locator(':focus');
      await expect(focused).toHaveRole('button');
      await expect(focused).toHaveClass(/constellation-focus/);
      const outline = await focused.evaluate((element) => {
        const style = getComputedStyle(element);
        return { color: style.outlineColor, style: style.outlineStyle, width: style.outlineWidth };
      });
      expect(outline.style).toBe('solid');
      expect(outline.width).toBe('2px');
      expect(outline.color).toBe(
        await resolveColor(page, `var(--mantine-color-constellation-${shade})`),
      );
      const violations = await page.evaluate(
        () => (window as unknown as { __csp: string[] }).__csp,
      );
      expect(violations).toEqual([]);
    });
  }

  const OUTLINE = (el: Element) => {
    const style = getComputedStyle(el);
    return { color: style.outlineColor, style: style.outlineStyle, width: style.outlineWidth };
  };

  for (const [scheme, shade] of [
    ['light', 7],
    ['dark', 4],
  ] as const) {
    // #13-I1, #13-I2
    test(`#13-I1 #13-I2 shows the input focus outline in the ${scheme} scheme`, async ({
      page,
    }) => {
      await setScheme(page, scheme);
      await page.goto('/');
      const select = page.getByRole('combobox', { name: 'Focus select' });
      await expect(select).toBeVisible();
      expect((await select.evaluate(OUTLINE)).style).toBe('none');
      await select.focus();
      const color = await resolveColor(page, `var(--mantine-color-constellation-${shade})`);
      expect(await select.evaluate(OUTLINE)).toEqual({ color, style: 'solid', width: '2px' });
      const error = page.getByLabel('Error input');
      await error.focus();
      expect(await error.evaluate(OUTLINE)).toEqual({ color, style: 'solid', width: '2px' });
      expect(await error.evaluate((el) => getComputedStyle(el).borderTopColor)).toBe(
        await resolveColor(page, 'var(--mantine-color-error)'),
      );
    });

    // #13-I3, #13-I4, #13-I8
    test(`#13-I3 #13-I4 #13-I8 the notification passes axe in the ${scheme} scheme`, async ({
      page,
    }) => {
      await setScheme(page, scheme);
      await page.goto('/');
      await page.getByRole('button', { name: 'Show message' }).click();
      await page.getByRole('button', { name: 'Show notification' }).click();
      const close = page.getByRole('button', { name: 'Close notification' });
      await expect(close).toHaveCount(2);
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
      const description = (text: string) =>
        page.getByText(text).evaluate((el) => getComputedStyle(el).color);
      expect(await description('The ticket is assigned to Ada.')).toBe(
        await resolveColor(page, 'var(--mantine-color-dimmed)'),
      );
      expect(await description('Filters cleared.')).toBe(
        await resolveColor(
          page,
          scheme === 'light' ? 'var(--mantine-color-black)' : 'var(--mantine-color-dark-0)',
        ),
      );
      // Negative control: without the name, axe finds the problem.
      await close.first().evaluate((el) => el.removeAttribute('aria-label'));
      const broken = await new AxeBuilder({ page }).withRules(['button-name']).analyze();
      expect(broken.violations).toHaveLength(1);
    });

    // #13-I7
    test(`#13-I7 shows no checkbox outline after a click in the ${scheme} scheme`, async ({
      page,
    }) => {
      await setScheme(page, scheme);
      await page.goto('/');
      const box = page.getByLabel('Checked box');
      await page.getByText('Checked box').click();
      expect((await box.evaluate(OUTLINE)).style).toBe('none');
      await page.getByLabel('Focus input').focus();
      await page.keyboard.press('Tab');
      await expect(box).toBeFocused();
      expect(await box.evaluate(OUTLINE)).toEqual({
        color: await resolveColor(page, `var(--mantine-color-constellation-${shade})`),
        style: 'solid',
        width: '2px',
      });
    });
  }

  // #13-I5, E1
  for (const scheme of ['light', 'dark'] as const) {
    test(`#13-I5 moves the focus with the skip link and keeps the URL in the ${scheme} scheme`, async ({
      page,
    }) => {
      await setScheme(page, scheme);
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const url = page.url();
      await page.keyboard.press('Tab');
      const link = page.getByRole('link', { name: 'Skip to main content' });
      await expect(link).toBeFocused();
      const box = await link.boundingBox();
      const viewport = page.viewportSize()!;
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
      expect((await link.evaluate(OUTLINE)).width).toBe('2px');
      expect(await link.evaluate((el) => getComputedStyle(el).outlineOffset)).toBe('-2px');
      await page.keyboard.press('Enter');
      const main = page.locator('main');
      await expect(main).toBeFocused();
      expect((await main.evaluate(OUTLINE)).style).toBe('none');
      expect(page.url()).toBe(url);
      await page.keyboard.press('Tab');
      expect(
        await page.evaluate(() => document.querySelector('main')!.contains(document.activeElement)),
      ).toBe(true);
      // E1: Tab on to the "Focus select" input and check the outline.
      await page.getByRole('button', { name: 'Show message' }).focus();
      await page.keyboard.press('Tab');
      const select = page.getByRole('combobox', { name: 'Focus select' });
      for (
        let i = 0;
        i < 60 && !(await select.evaluate((el) => el === document.activeElement));
        i++
      ) {
        await page.keyboard.press('Tab');
      }
      await expect(select).toBeFocused();
      expect(await select.evaluate(OUTLINE)).toEqual({
        color: await resolveColor(
          page,
          `var(--mantine-color-constellation-${scheme === 'light' ? 7 : 4})`,
        ),
        style: 'solid',
        width: '2px',
      });
    });
  }

  // A-I3
  for (const scheme of ['light', 'dark'] as const) {
    test(`A-I3 sorts and pages the mantine-datatable page in the ${scheme} scheme`, async ({
      page,
    }) => {
      await collectCspViolations(page);
      await setScheme(page, scheme);
      const errors: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') errors.push(message.text());
      });
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto('/table');
      await expect(page.getByRole('heading', { level: 1, name: 'Ticket table' })).toBeVisible();
      const table = page.getByRole('table');
      const firstCell = table.locator('tbody tr').first().locator('td').first();
      await expect(table.locator('tbody tr')).toHaveCount(10);
      await expect(firstCell).toHaveText('1001');

      // mantine-datatable gives a sortable header the role button. A click on a new column keeps
      // the sort direction. A second click on the same column changes the direction.
      const subject = table.getByRole('button', { name: /^Subject/ });
      const firstRow = table.locator('tbody tr').first();
      await subject.click();
      await expect(subject).toHaveAccessibleName(/Sorted ascending/);
      await expect(firstRow).toContainText('Ticket subject 01');
      await subject.click();
      await expect(subject).toHaveAccessibleName(/Sorted descending/);
      await expect(firstRow).toContainText('Ticket subject 30');

      await page.getByRole('button', { name: '2', exact: true }).click();
      await expect(firstRow).toContainText('Ticket subject 20');
      await expect(table.locator('tbody tr')).toHaveCount(10);

      const all = await new AxeBuilder({ page }).analyze();
      expect(all.violations).toEqual([]);
      const violations = await page.evaluate(
        () => (window as unknown as { __csp: string[] }).__csp,
      );
      expect(violations).toEqual([]);
      expect(errors).toEqual([]);
    });
  }

  // A-I4
  for (const scheme of ['light', 'dark'] as const) {
    test(`A-I4 passes color contrast and keeps the state borders in the ${scheme} scheme`, async ({
      page,
    }) => {
      await setScheme(page, scheme);
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-mantine-color-scheme', scheme);
      await expect(page.getByRole('heading', { name: 'Token check' })).toBeVisible();
      const contrast = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
      expect(contrast.violations).toEqual([]);

      const borderOf = (label: string) =>
        page.getByLabel(label).evaluate((element) => getComputedStyle(element).borderTopColor);
      const controlBorder = await resolveColor(
        page,
        scheme === 'light' ? 'var(--mantine-color-gray-5)' : 'var(--mantine-color-dark-3)',
      );
      expect(await borderOf('Default input')).toBe(controlBorder);
      expect(await borderOf('Disabled input')).toBe(
        await resolveColor(
          page,
          scheme === 'light' ? 'var(--mantine-color-gray-4)' : 'var(--mantine-color-dark-4)',
        ),
      );
      expect(await borderOf('Error input')).toBe(
        await resolveColor(page, 'var(--mantine-color-error)'),
      );
      const primary = await resolveColor(page, 'var(--mantine-primary-color-filled)');
      await page.getByLabel('Focus input').focus();
      await expect.poll(() => borderOf('Focus input')).toBe(primary);
      expect(await borderOf('Checked box')).toBe(primary);
    });
  }
  // B-I3
  test('B-I3 opens the Spotlight with Ctrl+K and runs an action', async ({ page }) => {
    await collectCspViolations(page);
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('button', { name: /Search/ })).toContainText('Ctrl');
    await page.keyboard.press('Control+K');
    const search = page.getByRole('textbox', { name: 'Search' });
    await expect(search).toBeVisible();
    await search.fill('table');
    await page.getByRole('button', { name: /Open table/ }).click();
    await expect(page.getByTestId('spotlight-action')).toHaveText('action: Open table');
    await expect(search).toBeHidden();
    await page.getByRole('button', { name: /Search/ }).click();
    await expect(search).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(search).toBeHidden();
    const violations = await page.evaluate(() => (window as unknown as { __csp: string[] }).__csp);
    expect(violations).toEqual([]);
    expect(errors).toEqual([]);
  });

  // B-I4
  for (const scheme of ['light', 'dark'] as const) {
    test(`B-I4 has no violation for the actor badges, Spotlight, and retry in the ${scheme} scheme`, async ({
      page,
    }) => {
      await setScheme(page, scheme);
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-mantine-color-scheme', scheme);
      await expect(page.getByRole('heading', { name: 'Actor check' })).toBeVisible();
      await expect(page.getByRole('img', { name: 'Agent Triage agent' }).first()).toBeVisible();
      await page.getByRole('button', { name: 'Try again' }).click();
      await expect(page.getByTestId('retries')).toHaveText('retries: 1');
      const header = await page.getByRole('banner').boundingBox();
      expect(header?.height).toBe(52);
      const contrast = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
      expect(contrast.violations).toEqual([]);
      const all = await new AxeBuilder({ page }).analyze();
      expect(all.violations).toEqual([]);
    });
  }

  // #9-I1 and #9-I2
  for (const scheme of ['light', 'dark'] as const) {
    test(`#9-I1 #9-I2 has no color contrast violation on the variants page in the ${scheme} scheme`, async ({
      page,
    }) => {
      await setScheme(page, scheme);
      await page.goto('/variants');
      await expect(page.locator('html')).toHaveAttribute('data-mantine-color-scheme', scheme);
      await expect(page.getByRole('heading', { level: 1, name: 'Variant colors' })).toBeVisible();
      await expect(page.getByTestId('button-violet-white')).toBeVisible();
      await expect(page.getByRole('link', { name: 'Active navigation link' })).toBeVisible();
      const contrast = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
      expect(contrast.violations).toEqual([]);
    });
  }

  // #9-I3
  for (const scheme of ['light', 'dark'] as const) {
    test(`#9-I3 has no color contrast violation on a hovered light Button in the ${scheme} scheme`, async ({
      page,
    }) => {
      await setScheme(page, scheme);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/variants');
      await expect(page.locator('html')).toHaveAttribute('data-mantine-color-scheme', scheme);
      for (const color of ['constellation', 'green', 'orange', 'red', 'gray', 'violet']) {
        const button = page.getByTestId(`button-${color}-light`);
        await button.scrollIntoViewIfNeeded();
        await button.hover();
        const hover = await resolveColor(page, `var(--mantine-color-${color}-light-hover)`);
        await expect
          .poll(() => button.evaluate((element) => getComputedStyle(element).backgroundColor))
          .toBe(hover);
        const contrast = await new AxeBuilder({ page })
          .include(`[data-testid="button-${color}-light"]`)
          .withRules(['color-contrast'])
          .analyze();
        expect(contrast.violations).toEqual([]);
      }
    });
  }
});
