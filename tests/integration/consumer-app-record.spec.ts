import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { setScheme } from './scheme';

// Integration tests E1 to E13 of issue #15. E14 to E17 are for the review findings of PR 16. The page is `/record` of the consumer app.

const statusButton = (page: Page, value: string) =>
  page.getByRole('button', { name: `Status: ${value}. Change status` });
const amount = (page: Page) => page.getByRole('textbox', { name: 'Response target, amount' });
const unit = (page: Page) => page.getByRole('combobox', { name: 'Response target, unit' });

async function axeViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations.map((violation) => `${violation.id}: ${violation.help}`);
}

test.describe('record page', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  for (const scheme of ['light', 'dark'] as const) {
    // E1
    test(`E1 has no axe violation in the ${scheme} scheme and shows the content early`, async ({
      page,
    }) => {
      await setScheme(page, scheme);
      await page.goto('/record');
      const heading = page.getByRole('heading', { level: 1, name: '#1042 Printer is offline' });
      await expect(heading).toBeVisible();
      const box = (await heading.boundingBox())!;
      expect(box.y).toBeLessThan(200);
      await expect(page.getByText('The printer on floor 2 does not print.')).toBeInViewport();
      expect(await axeViolations(page)).toEqual([]);
    });
  }

  // E2
  test('E2 keeps the side panel visible below the header while the page scrolls', async ({
    page,
  }) => {
    await page.goto('/record');
    const aside = page.getByRole('complementary', { name: 'Record details' });
    await expect(aside).toBeVisible();
    const scrollable = await page.evaluate(
      () => document.documentElement.scrollHeight > window.innerHeight + 100,
    );
    expect(scrollable).toBe(true);
    await page.mouse.wheel(0, 600);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
    await expect(aside).toBeInViewport();
    const box = (await aside.boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(48);
    expect(box.y).toBeLessThan(120);
  });

  // E3
  test('E3 puts the side panel after the main column at 375px, with no horizontal scroll', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/record');
    const aside = page.getByRole('complementary', { name: 'Record details' });
    const description = page.getByText('The printer on floor 2 does not print.');
    await expect(aside).toBeAttached();
    const asideBox = (await aside.boundingBox())!;
    const mainBox = (await description.boundingBox())!;
    expect(asideBox.y).toBeGreaterThan(mainBox.y);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  // E4
  test('E4 changes the fields with the keyboard only', async ({ page }) => {
    await page.goto('/record');
    // Status badge: open with Enter, move with the arrow keys, select with Enter.
    await statusButton(page, 'Open').focus();
    await expect(statusButton(page, 'Open')).toBeFocused();
    await page.keyboard.press('Enter');
    const pending = page.getByRole('option', { name: 'Pending' });
    await expect(pending).toBeVisible();
    for (let step = 0; step < 4; step += 1) {
      if ((await pending.getAttribute('data-combobox-selected')) === 'true') break;
      await page.keyboard.press('ArrowDown');
    }
    await page.keyboard.press('Enter');
    await expect(statusButton(page, 'Pending')).toBeVisible();

    // Team select.
    const team = page.getByRole('combobox', { name: 'Team' });
    await team.focus();
    await page.keyboard.press('ArrowDown');
    const billing = page.getByRole('option', { name: 'Billing' });
    await expect(billing).toBeVisible();
    for (let step = 0; step < 4; step += 1) {
      if ((await billing.getAttribute('data-combobox-selected')) === 'true') break;
      await page.keyboard.press('ArrowDown');
    }
    await page.keyboard.press('Enter');
    await expect(team).toHaveValue('Billing');

    // Description: Edit, type, Tab to Save, Enter.
    const edit = page.getByRole('button', { name: 'Edit description' });
    await edit.focus();
    await page.keyboard.press('Enter');
    const field = page.getByRole('textbox', { name: 'Description' });
    await expect(field).toBeFocused();
    await page.keyboard.press('Control+End');
    await page.keyboard.type(' Changed.');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Save' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByText(/Changed\.$/)).toBeVisible();
    await expect(edit).toBeFocused();
  });

  // E5
  test('E5 shows the timer samples and the duration input', async ({ page }) => {
    await page.goto('/record');
    await expect(page.getByText('Due in 20 minutes')).toBeVisible();
    await expect(page.getByText('Breached 2 hours ago')).toBeVisible();
    await expect(amount(page)).toHaveValue('7');
    await expect(unit(page)).toHaveValue('days');
  });

  // E6
  test('E6 changes the status with the header badge and undoes it', async ({ page }) => {
    await page.goto('/record');
    await statusButton(page, 'Open').click();
    await page.getByRole('option', { name: 'Pending' }).click();
    await expect(statusButton(page, 'Pending')).toBeVisible();
    await expect(page.getByText('Status changed')).toBeVisible();
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(statusButton(page, 'Open')).toBeVisible();
    const aside = page.getByRole('complementary', { name: 'Record details' });
    await expect(aside.getByText('Status', { exact: true })).toHaveCount(0);
  });

  // E7
  test('E7 shows only the read views with readonly=1', async ({ page }) => {
    await page.goto('/record?readonly=1');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('combobox')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Edit/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Assign to me' })).toHaveCount(0);
    await expect(page.getByText('Open', { exact: true })).toBeVisible();
    await expect(page.getByText('Normal', { exact: true })).toBeVisible();
    await expect(page.getByText('Support', { exact: true })).toBeVisible();
    await expect(page.getByText('7 days')).toBeVisible();
  });

  // E8
  test('E8 shows the loading and the error states', async ({ page }) => {
    await page.goto('/record?state=loading');
    await expect(page.getByRole('status', { name: 'Loading record' })).toHaveCount(3);
    expect(await axeViolations(page)).toEqual([]);
    await page.goto('/record?state=error');
    await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
    await expect(page.getByRole('alert')).toContainText('Service unavailable');
    expect(await axeViolations(page)).toEqual([]);
  });

  // E9
  test('E9 shows the error below the badge when the save fails', async ({ page }) => {
    await page.goto('/record');
    await page.getByRole('button', { name: 'Priority: Normal. Change priority' }).click();
    await page.getByRole('option', { name: 'Urgent' }).click();
    const text = page.getByText('The change was not saved. Try again.');
    await expect(text).toBeVisible();
    const button = page.getByRole('button', { name: 'Priority: Normal. Change priority' });
    await expect(button).toBeVisible();
    const buttonBox = (await button.boundingBox())!;
    const textBox = (await text.boundingBox())!;
    expect(textBox.y).toBeGreaterThanOrEqual(buttonBox.y + buttonBox.height - 2);
    expect(Math.abs(textBox.x - buttonBox.x)).toBeLessThan(40);
  });

  // E10
  test('E10 keeps the Undo notification open while it has the keyboard focus', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/record');
    await statusButton(page, 'Open').focus();
    await page.keyboard.press('Enter');
    const pending = page.getByRole('option', { name: 'Pending' });
    await expect(pending).toBeVisible();
    for (let step = 0; step < 4; step += 1) {
      if ((await pending.getAttribute('data-combobox-selected')) === 'true') break;
      await page.keyboard.press('ArrowDown');
    }
    await page.keyboard.press('Enter');
    const undo = page.getByRole('button', { name: 'Undo' });
    await expect(undo).toBeVisible();
    for (let step = 0; step < 80; step += 1) {
      if (await undo.evaluate((element) => element === document.activeElement)) break;
      await page.keyboard.press('Tab');
    }
    await expect(undo).toBeFocused();
    await page.waitForTimeout(9000);
    await expect(undo).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(statusButton(page, 'Open')).toBeVisible();
  });

  // E11
  test('E11 scrolls the side panel with the keyboard when it is higher than the viewport', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 360 });
    await page.goto('/record');
    const aside = page.getByRole('complementary', { name: 'Record details' });
    await aside.focus();
    await expect(aside).toBeFocused();
    const scrollable = await aside.evaluate(
      (element) => element.scrollHeight > element.clientHeight,
    );
    expect(scrollable).toBe(true);
    await page.keyboard.press('PageDown');
    await expect.poll(() => aside.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    expect(await axeViolations(page)).toEqual([]);
  });

  // E12
  test('E12 changes the response target and the assignee, with Undo', async ({ page }) => {
    await page.goto('/record');
    await amount(page).fill('8');
    await page.getByRole('heading', { level: 1 }).click();
    await expect(page.getByText('Response target changed')).toBeVisible();
    await expect(amount(page)).toHaveValue('8');
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(amount(page)).toHaveValue('7');
    await expect(unit(page)).toHaveValue('days');
    await page.getByRole('button', { name: 'Assign to me' }).click();
    await expect(page.getByText('Assignee changed')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Assign to me' })).toHaveCount(0);
  });

  // E13
  test('E13 shows the absolute time of an activity in a tooltip', async ({ page }) => {
    await page.goto('/record');
    const time = page.locator('time').first();
    await expect(time).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}T/);
    await expect(time).toHaveText(/ ago$/);
    await time.hover();
    await expect(page.getByRole('tooltip')).toContainText(/\d{4}/);
    await expect(
      page.getByText('Created 3 Dec 2026, 10:42. Changed 8 Dec 2026, 09:15.'),
    ).toBeVisible();
  });

  // E14 (R1)
  test('E14 saves the response target when only the unit changes, with Undo', async ({ page }) => {
    await page.goto('/record');
    await unit(page).click();
    await page.getByRole('option', { name: 'hours' }).click();
    await expect(page.getByText('Response target changed')).toBeVisible();
    await expect(amount(page)).toHaveValue('7');
    await expect(unit(page)).toHaveValue('hours');
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(amount(page)).toHaveValue('7');
    await expect(unit(page)).toHaveValue('days');
  });

  // E15 (R12)
  test('E15 gives the side panel a surface that differs from the page in the dark scheme', async ({
    page,
  }) => {
    await setScheme(page, 'dark');
    await page.goto('/record');
    const colors = await page.evaluate(() => {
      const aside = document.querySelector('aside[aria-label="Record details"]')!;
      return {
        panel: getComputedStyle(aside).backgroundColor,
        page: getComputedStyle(document.body).backgroundColor,
      };
    });
    expect(colors.panel).not.toBe(colors.page);
  });

  // E16 (R15, R14)
  test('E16 keeps the badges on one line after a save error, and the action on the title line', async ({
    page,
  }) => {
    await page.goto('/record');
    const priority = page.getByRole('button', { name: 'Priority: Normal. Change priority' });
    const before = (await priority.boundingBox())!;
    await priority.click();
    await page.getByRole('option', { name: 'Urgent' }).click();
    await expect(page.getByText('The change was not saved. Try again.')).toBeVisible();
    const after = (await priority.boundingBox())!;
    expect(Math.abs(after.y - before.y)).toBeLessThan(1);
    const title = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
    const action = (await page.getByRole('button', { name: 'Assign to me' }).boundingBox())!;
    expect(Math.abs(action.y + action.height / 2 - (title.y + title.height / 2))).toBeLessThan(12);
  });
});
