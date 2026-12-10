#!/usr/bin/env node
// Writes the screenshots of the mockup folder to `<MOCKUP_DIR>/../shots/`. For each page it writes
// `<page>-1280-light.png`, `<page>-1280-dark.png`, `<page>-375-light.png`, and `<page>-375-dark.png`
// (full page) and the same names with `-viewport` (first screen). See docs/development.md.
import { mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { listMockups } from './mockups.ts';

const here = dirname(fileURLToPath(import.meta.url));
const mockupDir = process.env.MOCKUP_DIR ? resolve(process.env.MOCKUP_DIR) : '';
if (!mockupDir) {
  console.error('Set MOCKUP_DIR to the absolute path of the mockup folder.');
  process.exit(1);
}
const outDir = join(mockupDir, '..', 'shots');
mkdirSync(outDir, { recursive: true });

const SIZES = [
  { width: 1280, height: 800 },
  { width: 375, height: 812 },
];
const SCHEMES = ['light', 'dark'];

const server = await createServer({
  configFile: join(here, 'vite.config.ts'),
  configLoader: 'runner',
  server: { port: 0, strictPort: false },
});
await server.listen();
const base = server.resolvedUrls?.local[0];
if (!base) throw new Error('The playground server has no URL.');

const browser = await chromium.launch();
try {
  for (const mockup of listMockups(mockupDir)) {
    for (const size of SIZES) {
      for (const scheme of SCHEMES) {
        const context = await browser.newContext({ viewport: size });
        const page = await context.newPage();
        // Set the Mantine color scheme before the page loads, as tests/integration/scheme.ts does.
        await page.addInitScript((value) => {
          window.localStorage.setItem('mantine-color-scheme-value', value);
        }, scheme);
        await page.goto(new URL(mockup.name, base).href, { waitUntil: 'networkidle' });
        await page.evaluate(() => document.fonts.ready);
        const stem = join(outDir, `${mockup.name}-${size.width}-${scheme}`);
        await page.screenshot({ path: `${stem}.png`, fullPage: true });
        await page.screenshot({ path: `${stem}-viewport.png` });
        await context.close();
      }
    }
    console.log(`Wrote the screenshots of ${mockup.name}.`);
  }
} finally {
  await browser.close();
  await server.close();
}
