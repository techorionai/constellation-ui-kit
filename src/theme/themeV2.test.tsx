import { readFileSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { Badge, Button, defaultCssVariablesResolver, type MantineTheme } from '@mantine/core';
import { DEFAULT_THEME, mergeMantineTheme } from '@mantine/core';
import { constellationCssVariablesResolver, ConstellationProvider } from './ConstellationProvider';
import { contrastRatio } from './contrast';
import { constellationTheme } from './theme';
import { constellationComponentDefaults } from './defaults';
import { renderWithProviders } from '../testing';

const theme = mergeMantineTheme(DEFAULT_THEME, constellationTheme) as MantineTheme;
const css = readFileSync('src/theme/global.css', 'utf8');
const SURFACES = {
  light: ['#f3f4f7', '#ffffff', '#f8f9fb'],
  dark: ['#16181e', '#1e2129', '#272b34'],
} as const;

/** The declarations of the first rule that starts with `selector`. */
function rule(selector: string): string {
  const start = css.indexOf(selector);
  if (start < 0) throw new Error(`No rule for ${selector}`);
  return css.slice(css.indexOf('{', start) + 1, css.indexOf('}', start));
}

/** Resolves `var(--name)` with the values of a scheme. */
function resolved(scheme: 'light' | 'dark', name: string): string {
  const base = defaultCssVariablesResolver(theme);
  const kit = constellationCssVariablesResolver(theme);
  const vars: Record<string, string> = {
    ...base.variables,
    ...base[scheme],
    ...kit.variables,
    ...kit[scheme],
  };
  let value = vars[name] ?? '';
  for (let i = 0; i < 5; i += 1) {
    const match = /^var\((--[\w-]+)\)$/.exec(value);
    if (!match) break;
    value = vars[match[1] ?? ''] ?? '';
  }
  return value;
}

describe('theme v2', () => {
  // U3
  it('U3 gives white text on constellation.7, its hover shade, and the dark filled shade 4.5:1 or more', () => {
    const tuple = theme.colors.constellation ?? [];
    expect(contrastRatio('#ffffff', tuple[7] ?? '')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#ffffff', tuple[8] ?? '')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio('#ffffff', tuple[6] ?? '')).toBeGreaterThanOrEqual(4.5);
  });

  // U4 and U22
  it('U4 and U22 give the anchor, dimmed, error, and text colors 4.5:1 or more on all surfaces', () => {
    for (const scheme of ['light', 'dark'] as const) {
      for (const name of [
        '--mantine-color-anchor',
        '--mantine-color-dimmed',
        '--mantine-color-error',
        '--mantine-color-text',
      ]) {
        const color = resolved(scheme, name);
        expect(color, `${scheme} ${name}`).toMatch(/^#/);
        for (const surface of SURFACES[scheme]) {
          expect(
            contrastRatio(color, surface),
            `${scheme} ${name} on ${surface}`,
          ).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
    expect(resolved('light', '--mantine-color-text')).toBe('#191c23');
    expect(resolved('dark', '--mantine-color-text')).toBe('#d5d9e1');
    expect(resolved('light', '--mantine-color-body')).toBe('#ffffff');
    expect(resolved('dark', '--mantine-color-body')).toBe('#1e2129');
    expect(resolved('light', '--mantine-color-default-border')).toBe('#e2e5eb');
    expect(resolved('dark', '--mantine-color-default-border')).toBe('#353a45');
    expect(resolved('light', '--mantine-color-dimmed')).toBe('#5b6271');
    expect(resolved('dark', '--mantine-color-dimmed')).toBe('#9ba2b0');
    expect(resolved('light', '--mantine-color-anchor')).toBe('#8e3071');
    expect(resolved('dark', '--mantine-color-anchor')).toBe('#de9dc5');
  });

  // U5
  it('U5 has the ten surface variables for light and dark', () => {
    const names = [
      'canvas',
      'surface',
      'surface-raised',
      'border',
      'border-subtle',
      'border-control',
      'control-border-soft',
      'edge',
      'mark',
      'rail',
    ];
    const values = {
      light: {
        canvas: '#f3f4f7',
        surface: '#ffffff',
        'surface-raised': '#f8f9fb',
        border: '#e2e5eb',
        'border-subtle': '#eceef2',
        edge: '#c3c9d3',
      },
      dark: {
        canvas: '#16181e',
        surface: '#1e2129',
        'surface-raised': '#272b34',
        border: '#353a45',
        'border-subtle': '#2a2e37',
        edge: '#0f1115',
      },
    };
    for (const scheme of ['light', 'dark'] as const) {
      const block = rule(
        `:root[data-mantine-color-scheme='${scheme}'] {\n  --constellation-canvas`,
      );
      for (const name of names) expect(block).toContain(`--constellation-${name}:`);
      for (const [name, value] of Object.entries(values[scheme])) {
        expect(block).toContain(`--constellation-${name}: ${value};`);
      }
    }
    expect(rule(`:root[data-mantine-color-scheme='light'] {\n  --constellation-canvas`)).toContain(
      '--constellation-rail: var(--mantine-color-constellation-7)',
    );
    expect(rule(`:root[data-mantine-color-scheme='dark'] {\n  --constellation-canvas`)).toContain(
      '--constellation-mark: var(--mantine-color-constellation-6)',
    );
    expect(rule(`:root[data-mantine-color-scheme='dark'] {\n  --constellation-canvas`)).toContain(
      '--constellation-rail: var(--mantine-color-constellation-4)',
    );
  });

  // U21
  it('U21 gives the control border 3:1 or more on the surface and the canvas', () => {
    const control = { light: theme.colors.gray[5] ?? '', dark: theme.colors.dark[3] ?? '' };
    expect(contrastRatio(control.light, '#ffffff')).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(control.light, '#f3f4f7')).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(control.dark, '#1e2129')).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(control.dark, '#272b34')).toBeGreaterThanOrEqual(3);
  });

  // U25
  it('U25 sets the light variant backgrounds of gray and of the colors in dark', () => {
    expect(resolved('light', '--mantine-color-gray-light')).toBe('#e4e7ec');
    expect(resolved('light', '--mantine-color-gray-light-hover')).toBe('#d1d6de');
    expect(resolved('dark', '--mantine-color-gray-light')).toBe('#30343f');
    expect(resolved('dark', '--mantine-color-gray-light-hover')).toBe('#3b404c');
    const expected: Record<string, [string, string]> = {
      constellation: ['#322537', '#39273b'],
      red: ['#3f262c', '#4a272d'],
      green: ['#21332d', '#22392f'],
      orange: ['#3a2b23', '#442e21'],
    };
    for (const [name, [background, hover]] of Object.entries(expected)) {
      const near = (actual: string, want: string) => {
        const a = [1, 3, 5].map((i) => parseInt(actual.slice(i, i + 2), 16));
        const b = [1, 3, 5].map((i) => parseInt(want.slice(i, i + 2), 16));
        return a.every((v, i) => Math.abs(v - (b[i] ?? 0)) <= 2);
      };
      expect(near(resolved('dark', `--mantine-color-${name}-light`), background), name).toBe(true);
      expect(near(resolved('dark', `--mantine-color-${name}-light-hover`), hover), name).toBe(true);
    }
  });

  // U18
  it('U18 gives Badge sm and lg the heights and text sizes of plan 009', () => {
    const vars = (
      constellationComponentDefaults.Badge as unknown as {
        vars: (t: unknown, p: { size: string }) => { root: Record<string, string> };
      }
    ).vars;
    expect(vars(theme, { size: 'sm' }).root).toMatchObject({
      '--badge-height': '20px',
      '--badge-fz': '12px',
    });
    expect(vars(theme, { size: 'lg' }).root).toMatchObject({
      '--badge-height': '28px',
      '--badge-fz': '14px',
    });
  });

  // U19
  it('U19 has the overline class', () => {
    const block = rule('.constellation-overline');
    expect(block).toContain('font-size: 11px');
    expect(block).toContain('line-height: 16px');
    expect(block).toContain('font-weight: 600');
    expect(block).toContain('text-transform: uppercase');
    expect(block).toContain('letter-spacing: 0.04em');
    expect(block).toContain('var(--mantine-color-dimmed)');
  });

  // U24
  it('U24 sets only the Mantine border variable of the default input variant', () => {
    const flat = css.replace(/\s+/g, ' ');
    expect(flat).toContain(
      "[data-mantine-color-scheme] .mantine-Input-wrapper[data-variant='default']:not([data-error], :has(:disabled)) { --input-bd: var(--constellation-border-control);",
    );
    expect(css).toContain('.mantine-Checkbox-input:where(:not([data-error]))');
    expect(css).not.toMatch(/\.mantine-Input-input\s*\{[^}]*border-color/);
  });

  // U27
  it('U27 has the rail rules', () => {
    expect(css).toContain('.mantine-NavLink-root[data-active]::before');
    expect(rule('.mantine-NavLink-root[data-active]::before')).toContain('width: 3px');
    expect(rule('.mantine-NavLink-root[data-active]::before')).toContain(
      'background: var(--constellation-rail)',
    );
    expect(rule('.constellation-rail')).toContain('--constellation-surface-raised');
    expect(rule('.constellation-rail')).toContain('inset 3px 0 0');
    for (const scheme of ['light', 'dark'] as const) {
      const rail =
        scheme === 'light' ? theme.colors.constellation?.[7] : theme.colors.constellation?.[4];
      for (const surface of SURFACES[scheme]) {
        expect(contrastRatio(rail ?? '', surface)).toBeGreaterThanOrEqual(3);
      }
    }
  });

  // U28
  it('U28 has the kit component styles of ID4', () => {
    expect(rule('.mantine-Button-root {')).toContain('font-weight: 600');
    expect(css).toContain('.mantine-Button-root:active');
    expect(rule('.mantine-Button-root:active,')).toContain('transform: none');
    const filled = rule(".mantine-Button-root:is([data-variant='filled'], :not([data-variant])) {");
    expect(filled).toContain('border-bottom-color');
    expect(rule(".mantine-Button-root[data-variant='default'],")).toContain(
      'border-bottom-color: var(--constellation-edge)',
    );
    expect(css).toContain('.mantine-Pagination-control[data-active]');
    expect(rule('.mantine-Table-th {')).toContain('--constellation-surface-raised');
    // D1: the raised header of `mantine-datatable`, which has its own header classes.
    const dataTableHeader = rule('.mantine-datatable-table .mantine-datatable-header th {');
    expect(dataTableHeader).toContain('background-color: var(--constellation-surface-raised)');
    expect(dataTableHeader).toContain('border-bottom-color: var(--constellation-border)');
    // R3: the ID4 rules are global selectors on the static Mantine class names (plan 009 step 5).
    for (const selector of [
      '.mantine-Button-root',
      '.mantine-ActionIcon-root',
      '.mantine-Input-input',
      '.mantine-Table-th',
      '.mantine-Pagination-control',
      '.mantine-Tabs-tab[data-active]',
      '.mantine-Alert-root',
    ]) {
      expect(css).toContain(selector);
    }
    expect(css).toContain('color-mix(in srgb, var(--badge-color) 26%, transparent)');
    expect(css).not.toMatch(/\.constellation-card[^{]*\{[^}]*box-shadow/);
  });

  // U-font: the font is a separate CSS entry
  it('has the font stack with Inter first and a font.css entry', () => {
    expect(theme.fontFamily.startsWith('"Inter Variable", system-ui')).toBe(true);
    expect(readFileSync('src/theme/font.css', 'utf8').trim()).toBe(
      "@import '@fontsource-variable/inter';",
    );
    const index = readFileSync('src/index.ts', 'utf8');
    expect(index).not.toMatch(/\.css'/);
  });

  it('renders a Badge and a Button with the kit defaults', () => {
    renderWithProviders(
      <>
        <Badge>Open</Badge>
        <Button>Save</Button>
      </>,
    );
    expect(screen.getByText('Open').closest('.mantine-Badge-root')).toHaveAttribute(
      'data-size',
      'sm',
    );
    render(<ConstellationProvider />);
  });
});
