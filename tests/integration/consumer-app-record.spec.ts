import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { setScheme } from './scheme';

// Integration tests E1 to E13 of issue #15. E14 to E17 are for the review findings of PR 16. The page is `/record` of the consumer app.

const statusButton = (page: Page, value: string) =>
  page.getByRole('button', { name: `Status: ${value}. Change status` });
const PRIORITY_ERROR = 'The priority was not changed. The server did not answer. Try again.';
const STATUS_ERROR = 'The status was not changed. Try again.';
const amount = (page: Page) => page.getByRole('textbox', { name: 'Response target, amount' });
const unit = (page: Page) => page.getByRole('combobox', { name: 'Response target, unit' });

async function axeViolations(page: Page, options: { dropdownOpen?: boolean } = {}) {
  // An open dropdown is in a portal outside the landmarks, so the rule "region" does not apply.
  const builder = new AxeBuilder({ page });
  if (options.dropdownOpen) builder.disableRules(['region']);
  const results = await builder.analyze();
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
    expect(box.y).toBeGreaterThanOrEqual(52);
    expect(box.y).toBeLessThan(120);
  });

  // E3
  test('E3 shows the summary card above the main column at 375px, with the side panel in a tab', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/record');
    const summary = page.getByRole('region', { name: 'Summary' });
    const description = page.getByText('The printer on floor 2 does not print.');
    await expect(summary).toBeVisible();
    await expect(summary).toBeInViewport();
    await expect(summary).toContainText('Assignee');
    await expect(summary).toContainText('Team');
    await expect(summary).toContainText('First response');
    const summaryBox = (await summary.boundingBox())!;
    const mainBox = (await description.boundingBox())!;
    expect(summaryBox.y + summaryBox.height).toBeLessThanOrEqual(mainBox.y);
    const aside = page.getByRole('complementary', { name: 'Record details' });
    await expect(aside).toBeHidden();
    await page.getByRole('tab', { name: 'Record details' }).click();
    await expect(aside).toBeVisible();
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

    // Team property field (I3).
    const team = page.getByRole('combobox', { name: /^Team:/ });
    await team.focus();
    await page.keyboard.press('Enter');
    const billing = page.getByRole('option', { name: 'Billing' });
    await expect(billing).toBeVisible();
    for (let step = 0; step < 4; step += 1) {
      if ((await billing.getAttribute('data-combobox-selected')) === 'true') break;
      await page.keyboard.press('ArrowDown');
    }
    await page.keyboard.press('Enter');
    await expect(team).toContainText('Billing');
    await expect(team).toBeFocused();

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
  test('E9 shows the error below the badges when the save fails', async ({ page }) => {
    await page.goto('/record');
    await page.getByRole('button', { name: 'Priority: Normal. Change priority' }).click();
    await page.getByRole('option', { name: 'Urgent' }).click();
    const text = page.getByText(PRIORITY_ERROR);
    await expect(text).toBeVisible();
    const button = page.getByRole('button', { name: 'Priority: Normal. Change priority' });
    await expect(button).toBeVisible();
    const buttonBox = (await button.boundingBox())!;
    const textBox = (await text.boundingBox())!;
    expect(textBox.y).toBeGreaterThanOrEqual(buttonBox.y + buttonBox.height - 2);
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
    await expect(page.getByText(PRIORITY_ERROR)).toBeVisible();
    const after = (await priority.boundingBox())!;
    expect(Math.abs(after.y - before.y)).toBeLessThan(1);
    const title = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
    const action = (await page.getByRole('button', { name: 'Assign to me' }).boundingBox())!;
    expect(Math.abs(action.y + action.height / 2 - (title.y + title.height / 2))).toBeLessThan(12);
  });
});

// Integration tests I2 to I10 of issue #19 (plan 010).
test.describe('record page v2 read views', () => {
  test.use({ viewport: { width: 1280, height: 800 } });
  const team = (page: Page) => page.getByRole('combobox', { name: /^Team:/ });

  // I2
  test('I2 selects a new status with the dot view and shows the Undo notification', async ({
    page,
  }) => {
    await page.goto('/record');
    await expect(statusButton(page, 'Open').locator('[data-variant="dot"]')).toBeVisible();
    await statusButton(page, 'Open').click();
    await page.getByRole('option', { name: 'Resolved' }).click();
    const resolved = statusButton(page, 'Resolved');
    await expect(resolved.locator('[data-variant="dot"]')).toBeVisible();
    await expect(page.getByText('Status changed')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Undo' })).toBeVisible();
  });

  // I3
  test('I3 selects a team with the keyboard only and returns the focus', async ({ page }) => {
    await page.goto('/record');
    await team(page).focus();
    await page.keyboard.press(' ');
    await expect(page.getByRole('option', { name: 'Billing' })).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(team(page)).toContainText('Billing');
    await expect(team(page)).toBeFocused();
  });

  for (const scheme of ['light', 'dark'] as const) {
    // I4, I7, I10 (axe)
    test(`I4 and I7 have no axe violation with the dropdowns open in the ${scheme} scheme`, async ({
      page,
    }) => {
      await setScheme(page, scheme);
      await page.goto('/record');
      const results = await new AxeBuilder({ page })
        .withRules(['label-content-name-mismatch'])
        .analyze();
      expect(results.violations).toEqual([]);
      await statusButton(page, 'Open').click();
      await expect(page.getByRole('option', { name: 'Pending' })).toBeVisible();
      expect(await axeViolations(page, { dropdownOpen: true })).toEqual([]);
      await page.keyboard.press('Escape');
      await page.getByRole('combobox', { name: /^Assignee:/ }).click();
      await expect(page.getByRole('textbox', { name: 'Search assignee' })).toBeVisible();
      expect(await axeViolations(page, { dropdownOpen: true })).toEqual([]);
    });
  }

  // I5
  test('I5 shows the chevron of a property view on hover only', async ({ page }) => {
    await page.goto('/record');
    const chevron = team(page).locator('[class*="_chev_"]');
    await page.mouse.move(5, 400);
    await expect(chevron).toHaveCSS('opacity', '0');
    await team(page).hover();
    await expect(chevron).toHaveCSS('opacity', '1');
  });

  // I6
  test('I6 aligns the label with the first line of a value of 2 lines', async ({ page }) => {
    await page.goto('/record');
    await team(page).evaluate((element) => {
      const text = element.querySelector('[class*="propText"]')!;
      text.textContent = 'A team name that is long enough to wrap in the side panel of the record';
    });
    const box = (await team(page).boundingBox())!;
    expect(box.height).toBeGreaterThan(30);
    const label = page.locator('dt', { hasText: 'Team' });
    const labelBox = (await label.boundingBox())!;
    expect(Math.abs(labelBox.y - box.y)).toBeLessThanOrEqual(4);
  });

  // I8
  test('I8 shows the chevron of a property view on a touch screen with no hover', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    const client = await context.newCDPSession(page);
    await client.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'hover', value: 'none' }],
    });
    await page.goto('/record');
    expect(await page.evaluate(() => window.matchMedia('(hover: none)').matches)).toBe(true);
    // Below md the side panel is in a tab.
    await page.getByRole('tab', { name: 'Record details' }).click();
    await expect(team(page).locator('[class*="_chev_"]')).toHaveCSS('opacity', '1');
    await context.close();
  });

  // U4 (computed style)
  test('U4 removes the border of the dot tag with no canEdit', async ({ page }) => {
    await page.goto('/record?readonly=1');
    const tag = page.locator('[data-variant="dot"]').first();
    await expect(tag).toBeVisible();
    await expect(tag).toHaveCSS('border-top-color', 'rgba(0, 0, 0, 0)');
    await expect(page.getByRole('button', { name: /^Status:/ })).toHaveCount(0);
  });

  // U28 (computed style)
  test('U28 puts the error text after the tags and in the error color', async ({ page }) => {
    await page.goto('/record?failStatus=1');
    await statusButton(page, 'Open').click();
    await page.getByRole('option', { name: 'Pending' }).click();
    const text = page.getByText(STATUS_ERROR);
    await expect(text).toBeVisible();
    await expect(text).toHaveCSS('order', '1');
    await expect(text).toHaveCSS('flex-basis', '100%');
    await expect(text.locator('xpath=..')).toHaveCSS('display', 'contents');
    const errorColor = await page.evaluate(() => {
      const probe = document.createElement('span');
      probe.style.color = 'var(--mantine-color-error)';
      document.body.append(probe);
      const color = getComputedStyle(probe).color;
      probe.remove();
      return color;
    });
    await expect(text).toHaveCSS('color', errorColor);
  });

  // U32 and R15 (computed style)
  for (const scheme of ['light', 'dark'] as const) {
    test(`U32 gives the dropdown the raised surface and a flat search row in the ${scheme} scheme`, async ({
      page,
    }) => {
      await setScheme(page, scheme);
      await page.goto('/record');
      await page.getByRole('combobox', { name: /^Assignee:/ }).click();
      const listbox = page.getByRole('listbox');
      await expect(listbox).toBeVisible();
      const dropdown = listbox.locator('xpath=..');
      const expected = await page.evaluate(() => {
        const probe = document.createElement('span');
        probe.style.backgroundColor = 'var(--constellation-surface-raised)';
        probe.style.borderColor = 'var(--constellation-border-control)';
        probe.style.borderStyle = 'solid';
        document.body.append(probe);
        const style = getComputedStyle(probe);
        const result = { background: style.backgroundColor, border: style.borderTopColor };
        probe.remove();
        return result;
      });
      await expect(dropdown).toHaveCSS('background-color', expected.background);
      await expect(dropdown).toHaveCSS('border-top-width', '1px');
      await expect(dropdown).toHaveCSS('border-top-color', expected.border);
      const search = page.getByRole('textbox', { name: 'Search assignee' });
      await expect(search).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await expect(search).toHaveCSS('border-top-width', '0px');
      await expect(search).toHaveCSS('border-bottom-width', '1px');
      // R15: the focus ring is inside the dropdown and the divider spans its inner width.
      await expect(search).toBeFocused();
      await expect(search).toHaveCSS('outline-offset', '-2px');
      await expect(search).toHaveCSS('outline-style', 'solid');
      await expect(search).toHaveCSS('outline-width', '2px');
      const box = await search.boundingBox();
      const drop = await dropdown.boundingBox();
      if (!box || !drop) throw new Error('No box');
      expect(Math.abs(box.x - (drop.x + 1))).toBeLessThanOrEqual(1);
      expect(Math.abs(box.x + box.width - (drop.x + drop.width - 1))).toBeLessThanOrEqual(1);
    });
  }

  for (const size of [
    { width: 375, height: 812 },
    { width: 1280, height: 800 },
  ]) {
    // I9
    test(`I9 keeps the header error text in the viewport at ${size.width}px`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/record?failStatus=1');
      const body = page.getByText('The printer on floor 2 does not print.');
      await statusButton(page, 'Open').click();
      await page.getByRole('option', { name: 'Pending' }).click();
      const statusText = page.getByText(STATUS_ERROR);
      await expect(statusText).toBeVisible();
      await expect(statusText).toBeInViewport();
      await page.getByRole('button', { name: 'Priority: Normal. Change priority' }).click();
      await page.getByRole('option', { name: 'Urgent' }).click();
      const text = page.getByText(PRIORITY_ERROR);
      await expect(text).toBeVisible();
      await expect(text).toBeInViewport();
      const textBox = (await text.boundingBox())!;
      const bodyBox = (await body.boundingBox())!;
      expect(textBox.y + textBox.height).toBeLessThanOrEqual(bodyBox.y);
      const priorityBox = (await page
        .getByRole('button', { name: 'Priority: Normal. Change priority' })
        .boundingBox())!;
      const statusBox = (await statusButton(page, 'Open').boundingBox())!;
      expect(textBox.y).toBeGreaterThanOrEqual(priorityBox.y + priorityBox.height);
      expect(textBox.y).toBeGreaterThanOrEqual(statusBox.y + statusBox.height);
      expect(textBox.x + textBox.width).toBeLessThanOrEqual(size.width);
      if (size.width === 375) {
        const lineHeight = await text.evaluate((element) =>
          Number.parseFloat(getComputedStyle(element).lineHeight),
        );
        expect(Math.round(textBox.height / lineHeight)).toBe(2);
        const more = page.getByRole('button', { name: 'Assign to me' });
        const title = (await page.getByRole('heading', { level: 1 }).boundingBox())!;
        const moreBox = (await more.boundingBox())!;
        expect(moreBox.y).toBeLessThan(title.y + title.height);
      }
    });
  }

  // I10
  test('I10 scrolls the long assignee list and keeps the search field visible', async ({
    page,
  }) => {
    await page.goto('/record');
    await page.getByRole('combobox', { name: /^Assignee:/ }).click();
    const search = page.getByRole('textbox', { name: 'Search assignee' });
    await expect(search).toBeVisible();
    const listbox = page.getByRole('listbox');
    const box = (await listbox.boundingBox())!;
    expect(box.height).toBeLessThanOrEqual(221);
    const last = page.getByRole('option', { name: 'Agent 28' });
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport();
    await expect(search).toBeInViewport();
    expect(await axeViolations(page, { dropdownOpen: true })).toEqual([]);
  });
});
