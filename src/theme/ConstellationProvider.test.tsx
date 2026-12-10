import { render, screen } from '@testing-library/react';
import {
  DEFAULT_THEME,
  mergeMantineTheme,
  useMantineTheme,
  type MantineTheme,
  type MantineThemeOverride,
} from '@mantine/core';
import { ConstellationProvider } from './ConstellationProvider';
import { constellationTheme } from './theme';
import { constellationVariantResolver } from './variantResolver';

function ThemeProbe() {
  const theme = useMantineTheme();
  return (
    <p data-testid="probe">
      {theme.primaryColor}|{theme.defaultRadius}
    </p>
  );
}

describe('ConstellationProvider', () => {
  // U1
  it('U1 sets the color scheme attribute and the kit primary color', () => {
    render(
      <ConstellationProvider>
        <ThemeProbe />
      </ConstellationProvider>,
    );
    expect(document.documentElement).toHaveAttribute('data-mantine-color-scheme');
    expect(screen.getByTestId('probe')).toHaveTextContent('constellation|md');
  });

  // U2
  it('U2 merges a theme override and keeps other kit values', () => {
    render(
      <ConstellationProvider theme={{ primaryColor: 'teal' }}>
        <ThemeProbe />
      </ConstellationProvider>,
    );
    expect(screen.getByTestId('probe')).toHaveTextContent('teal|md');
  });

  // #9-U8a
  it('#9-U8a keeps the same merged theme object between renders', () => {
    const override: MantineThemeOverride = { primaryColor: 'teal' };
    const seen: MantineTheme[] = [];
    function Collect() {
      seen.push(useMantineTheme());
      return null;
    }
    const { rerender } = render(
      <ConstellationProvider theme={override}>
        <Collect />
      </ConstellationProvider>,
    );
    rerender(
      <ConstellationProvider theme={override}>
        <Collect />
      </ConstellationProvider>,
    );
    expect(seen.length).toBeGreaterThanOrEqual(2);
    expect(seen[seen.length - 1]).toBe(seen[0]);
  });

  // #9-U9
  it('#9-U9 sets the variant CSS variables to the values of the resolver', () => {
    render(<ConstellationProvider />);
    const css = Array.from(document.querySelectorAll('style'))
      .map((style) => style.textContent ?? '')
      .join('\n');
    const block = (scheme: 'light' | 'dark') => {
      const match = new RegExp(
        `:root\\[data-mantine-color-scheme="${scheme}"\\][^{]*\\{([^}]*)\\}`,
      ).exec(css);
      return match?.[1] ?? '';
    };
    const read = (scheme: 'light' | 'dark', name: string) =>
      new RegExp(`${name}:\\s*([^;]+);`).exec(block(scheme))?.[1]?.trim();
    // Mantine does not repeat a dark value that is the same as the light value.
    const value = (scheme: 'light' | 'dark', name: string) =>
      read(scheme, name) ?? (scheme === 'dark' ? read('light', name) : undefined);

    const theme = mergeMantineTheme(DEFAULT_THEME, constellationTheme);
    const input = { theme, color: 'blue', gradient: undefined, autoContrast: undefined };
    const pickScheme = (cssValue: string, scheme: 'light' | 'dark') => {
      if (!cssValue.startsWith('light-dark(')) return cssValue;
      const inner = cssValue.slice('light-dark('.length, -1);
      let depth = 0;
      for (let i = 0; i < inner.length; i += 1) {
        if (inner[i] === '(') depth += 1;
        if (inner[i] === ')') depth -= 1;
        if (inner[i] === ',' && depth === 0) {
          return (scheme === 'light' ? inner.slice(0, i) : inner.slice(i + 1)).trim();
        }
      }
      return cssValue;
    };
    const light = constellationVariantResolver({ ...input, variant: 'light' });
    const outline = constellationVariantResolver({ ...input, variant: 'outline' });
    const filled = constellationVariantResolver({ ...input, variant: 'filled' });
    for (const scheme of ['light', 'dark'] as const) {
      expect(value(scheme, '--mantine-color-blue-light-color')).toBe(
        pickScheme(light.color ?? '', scheme),
      );
      expect(value(scheme, '--mantine-color-blue-outline')).toBe(
        pickScheme(outline.color ?? '', scheme),
      );
      expect(value(scheme, '--mantine-color-blue-filled')).toBe(
        pickScheme(filled.background ?? '', scheme),
      );
      expect(value(scheme, '--mantine-color-blue-filled-hover')).toBe(
        pickScheme(filled.hover ?? '', scheme),
      );
    }
    expect(value('light', '--mantine-color-dimmed')).toBe('#5b6271');
    expect(value('light', '--mantine-color-error')).toBe('var(--mantine-color-red-8)');
    // Mantine leaves out a dark value that is the same as its own default (`dark.2`).
    expect(read('dark', '--mantine-color-dimmed')).toBeUndefined();
    expect(read('light', '--mantine-color-anchor')).toBe('var(--mantine-color-constellation-7)');
    expect(read('dark', '--mantine-color-anchor')).toBe('var(--mantine-color-constellation-3)');
    expect(value('dark', '--mantine-color-error')).toBe('var(--mantine-color-red-3)');
  });
});
