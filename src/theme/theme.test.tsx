import { render, screen } from '@testing-library/react';
import {
  Checkbox,
  defaultVariantColorsResolver,
  Radio,
  Select,
  Switch,
  TextInput,
  useMantineEnv,
  useMantineTheme,
  virtualColor,
  type MantineTheme,
  type VariantColorResolverResult,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { act } from 'react';
import { ConstellationProvider } from './ConstellationProvider';
import { constellationTheme } from './theme';
import { constellationVariantResolver } from './variantResolver';
import { renderWithProviders } from '../testing';
import { mergeMantineTheme, DEFAULT_THEME } from '@mantine/core';
import { contrastRatio, minContrast, pickText, visibleBackgrounds } from './contrast';
import { getVariantTable } from './variantTable';
import { dataTableDefaults } from '../dataTable';
import { constellationCssVariablesResolver } from './ConstellationProvider';
import { defaultCssVariablesResolver, type MantineColorScheme } from '@mantine/core';

// #9-U8: the contrast functions keep their behavior. The wrappers count the calls.
vi.mock('./contrast', async (importOriginal) => {
  const original = await importOriginal<typeof import('./contrast')>();
  return {
    ...original,
    contrastRatio: vi.fn(original.contrastRatio),
    pickText: vi.fn(original.pickText),
  };
});

const theme: MantineTheme = mergeMantineTheme(DEFAULT_THEME, constellationTheme);

function defaults(name: string): Record<string, unknown> {
  return (theme.components[name]?.defaultProps ?? {}) as Record<string, unknown>;
}

describe('constellationTheme', () => {
  // A-U1
  it('A-U1 has the colors and the values of guideline section 3.1', () => {
    let read: MantineTheme | undefined;
    function Probe() {
      read = useMantineTheme();
      return null;
    }
    render(
      <ConstellationProvider>
        <Probe />
      </ConstellationProvider>,
    );
    expect(read?.colors.red[7]).toBe('#e31212');
    expect(read?.colors.green[7]).toBe('#288238');
    expect(read?.colors.orange[7]).toBe('#bf5005');
    expect(read?.autoContrast).toBe(true);
    expect(read?.luminanceThreshold).toBe(0.3);
    expect(read?.respectReducedMotion).toBe(true);
    expect(read?.cursorType).toBe('pointer');
    expect(read?.focusClassName).toBe('constellation-focus');
    expect(read?.headings.fontWeight).toBe('600');
    // U1: the font, the type scale, and the heading sizes of plan 009.
    expect(read?.fontFamily.startsWith('"Inter Variable", system-ui')).toBe(true);
    expect(read?.headings.fontFamily).toBe(read?.fontFamily);
    expect(read?.fontSizes).toEqual({ xs: '12px', sm: '14px', md: '14px', lg: '16px', xl: '18px' });
    expect(read?.headings.sizes.h1).toMatchObject({ fontSize: '24px', lineHeight: '32px' });
    expect(read?.headings.sizes.h2).toMatchObject({ fontSize: '18px', lineHeight: '26px' });
    expect(read?.headings.sizes.h3).toMatchObject({ fontSize: '15px', lineHeight: '22px' });
    expect(read?.headings.sizes.h4).toMatchObject({ fontSize: '14px', lineHeight: '20px' });
    // U20: h5 and h6 have the h4 values, `black`, and the tuples.
    for (const level of ['h5', 'h6'] as const) {
      expect(read?.headings.sizes[level]).toMatchObject({ fontSize: '14px', lineHeight: '20px' });
    }
    expect(read?.black).toBe('#191c23');
    expect(read?.colors.constellation?.[7]).toBe('#8e3071');
    expect(read?.colors.gray?.[5]).toBe('#838a99');
    expect(read?.colors.dark?.[7]).toBe('#1e2129');
    expect(read?.colors.dark?.[8]).toBe('#16181e');
    // U18: the line heights.
    expect(read?.lineHeights).toEqual({ xs: '1.4', sm: '1.45', md: '1.55', lg: '1.6', xl: '1.4' });
    // U6: the primary shade of each scheme.
    expect(read?.primaryShade).toEqual({ light: 7, dark: 6 });
    expect(read?.shadows).toEqual({
      xs: '0 1px 2px rgba(0, 0, 0, 0.06)',
      sm: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
      md: '0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.06)',
      lg: '0 12px 28px rgba(0, 0, 0, 0.12), 0 4px 8px rgba(0, 0, 0, 0.06)',
      xl: '0 24px 48px rgba(0, 0, 0, 0.16)',
    });
    expect(read?.variantColorResolver).toBe(constellationVariantResolver);
  });

  // A-U4
  it('A-U4 has the component defaults of guideline section 3.7', () => {
    expect(defaults('Badge')).toEqual({
      variant: 'light',
      size: 'sm',
      radius: 'sm',
      tt: 'none',
      fw: 500,
    });
    // U6
    expect(defaults('Checkbox')).toEqual({ radius: 'sm' });
    expect(defaults('NavLink')).toEqual({ variant: 'light' });
    expect(defaults('ThemeIcon')).toEqual({ variant: 'default', radius: 'md' });
    expect(defaults('ActionIcon')).toEqual({ variant: 'subtle' });
    expect(defaults('Card')).toEqual({ withBorder: true, padding: 'md' });
    expect(dataTableDefaults.verticalSpacing).toBe('xs');
    expect(defaults('Paper')).toEqual({ withBorder: true, p: 'md' });
    expect(defaults('Table')).toEqual({ highlightOnHover: true, verticalSpacing: 'xs' });
    expect(defaults('Tooltip')).toEqual({ withArrow: true, openDelay: 300 });
    expect(defaults('Modal')).toEqual({
      centered: true,
      overlayProps: { backgroundOpacity: 0.55 },
    });
    expect(defaults('Drawer')).toEqual({ position: 'right', size: 'lg' });
    expect(defaults('Menu')).toEqual({ withinPortal: true, shadow: 'md' });
    for (const name of ['Select', 'MultiSelect', 'Autocomplete']) {
      expect(defaults(name)).toEqual({ comboboxProps: { shadow: 'md' } });
    }
    // #13-U1
    expect(defaults('Notification')).toEqual({
      withBorder: true,
      closeButtonProps: { 'aria-label': 'Close notification' },
    });
    expect(
      (constellationTheme.components?.Notification as { classNames?: unknown }).classNames,
    ).toEqual({ description: 'constellation-notification-description' });
    expect(defaults('Loader')).toEqual({ type: 'oval' });
    expect(defaults('EmptyState')).toEqual({ size: 'md', align: 'center' });
  });

  // A-U5
  it('A-U5 puts the border-control class on the input parts', () => {
    renderWithProviders(
      <>
        <TextInput label="Name" />
        <Checkbox label="Agree" />
        <Radio label="One" />
        <Switch label="On" />
      </>,
    );
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveClass(
      'constellation-border-control',
    );
    expect(screen.getByRole('checkbox', { name: 'Agree' })).toHaveClass(
      'constellation-border-control',
    );
    expect(screen.getByRole('radio', { name: 'One' })).toHaveClass('constellation-border-control');
    const track = document.querySelector('.mantine-Switch-track');
    expect(track).toHaveClass('constellation-border-control');
  });
});

describe('constellationVariantResolver', () => {
  const input = { theme, gradient: undefined, autoContrast: undefined } as const;

  // A-U2 (changed by #9: the text comes from the contrast calculation)
  it('A-U2 gives a darker text for the light variant and keeps the background', () => {
    const result = constellationVariantResolver({ ...input, variant: 'light', color: 'red' });
    const base = defaultVariantColorsResolver({ ...input, variant: 'light', color: 'red' });
    expect(result.color).toBe('light-dark(var(--mantine-color-red-9), var(--mantine-color-red-3))');
    expect(result.background).toBe(base.background);
    expect(result.hover).toBe(base.hover);
  });

  // A-U3 (changed by #9 R1: the filled values are explicit, the colors do not change)
  it('A-U3 keeps the Mantine colors of the filled variant', () => {
    const result = constellationVariantResolver({ ...input, variant: 'filled', color: 'red' });
    const base = defaultVariantColorsResolver({ ...input, variant: 'filled', color: 'red' });
    for (const scheme of ['light', 'dark'] as const) {
      expect(resolveResult(theme, result, scheme)).toEqual(resolveResult(theme, base, scheme));
    }
    expect(result.border).toBe(base.border);
  });

  // A-U14 (changed by #9: the text comes from the contrast calculation)
  it('A-U14 changes the subtle variant and uses the primary color with no color', () => {
    const subtle = constellationVariantResolver({ ...input, variant: 'subtle', color: 'red' });
    expect(subtle.color).toBe('light-dark(var(--mantine-color-red-9), var(--mantine-color-red-3))');
    const noColor = constellationVariantResolver({
      ...input,
      variant: 'light',
      color: undefined as unknown as string,
    });
    expect(noColor.color).toBe(
      'light-dark(var(--mantine-color-constellation-8), var(--mantine-color-constellation-3))',
    );
    const shade = constellationVariantResolver({ ...input, variant: 'light', color: 'red.5' });
    expect(shade).toEqual(
      defaultVariantColorsResolver({ ...input, variant: 'light', color: 'red.5' }),
    );
  });
});

type Scheme = Exclude<MantineColorScheme, 'auto'>;
const VARIANTS = ['filled', 'light', 'subtle', 'outline', 'transparent', 'white'] as const;

/** The CSS variables of a scheme: the Mantine values and the values of the kit. */
function cssVariables(t: MantineTheme, scheme: Scheme): Record<string, string> {
  const base = defaultCssVariablesResolver(t);
  const kit = constellationCssVariablesResolver(t);
  return { ...base.variables, ...base[scheme], ...kit.variables, ...kit[scheme] };
}

/** Splits the arguments of a CSS function at the commas of the top level. */
function splitArgs(value: string): string[] {
  const args: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < value.length; i += 1) {
    if (value[i] === '(') depth += 1;
    if (value[i] === ')') depth -= 1;
    if (value[i] === ',' && depth === 0) {
      args.push(value.slice(start, i).trim());
      start = i + 1;
    }
  }
  args.push(value.slice(start).trim());
  return args;
}

/** Resolves `light-dark()` and `var()` to a color value. */
function resolveCss(value: string, scheme: Scheme, vars: Record<string, string>): string {
  const text = value.trim();
  const lightDark = /^light-dark\((.*)\)$/.exec(text);
  if (lightDark) {
    const [light = '', dark = ''] = splitArgs(lightDark[1] ?? '');
    return resolveCss(scheme === 'light' ? light : dark, scheme, vars);
  }
  const variable = /^var\((--[\w-]+)\)$/.exec(text);
  if (variable) {
    const name = variable[1] ?? '';
    const resolved = vars[name];
    if (resolved === undefined) throw new Error(`No value for ${name}`);
    return resolveCss(resolved, scheme, vars);
  }
  return text;
}

/** The background, the hover background and the text of a resolver result, as color values. */
function resolveResult(t: MantineTheme, result: VariantColorResolverResult, scheme: Scheme) {
  const vars = cssVariables(t, scheme);
  return [result.background, result.hover, result.color].map((value) =>
    resolveCss(value ?? 'transparent', scheme, vars),
  );
}

function surfacesOf(t: MantineTheme, scheme: Scheme): string[] {
  // The canvas, the surface, and the raised surface of plan 009.
  return scheme === 'light'
    ? ['#f3f4f7', t.white, '#f8f9fb']
    : [t.colors.dark[8] ?? '', t.colors.dark[7] ?? '', t.colors.dark[6] ?? ''];
}

/** The text and the visible backgrounds (normal and hover) of a variant. */
function variantColors(
  t: MantineTheme,
  variant: (typeof VARIANTS)[number],
  color: string,
  scheme: Scheme,
  autoContrast?: boolean,
) {
  const vars = cssVariables(t, scheme);
  const result = constellationVariantResolver({
    theme: t,
    variant,
    color,
    gradient: undefined,
    autoContrast,
  });
  const surfaces = surfacesOf(t, scheme);
  const backgrounds = [result.background, result.hover].map((value) =>
    resolveCss(value ?? 'transparent', scheme, vars),
  );
  return {
    text: resolveCss(result.color ?? '', scheme, vars),
    backgrounds: visibleBackgrounds(backgrounds, surfaces),
    raw: backgrounds,
  };
}

describe('variant contrast (#9)', () => {
  const input = { theme, gradient: undefined, autoContrast: undefined } as const;

  // #9-U2. R1: theme `autoContrast` false with component `autoContrast` true. R3: a different
  // primary shade in each scheme. R5: a virtual color.
  const themes: Record<string, MantineTheme> = {
    kit: theme,
    'theme autoContrast false': mergeMantineTheme(theme, { autoContrast: false }),
    'primaryShade light 5 dark 8': mergeMantineTheme(theme, {
      primaryShade: { light: 5, dark: 8 },
    }),
    'virtual color': mergeMantineTheme(theme, {
      colors: { brand: virtualColor({ name: 'brand', light: 'blue', dark: 'yellow' }) },
    }),
  };
  it('#9-U2 gives each variant text 4.5:1 or more on the background and the hover background', () => {
    const failures: string[] = [];
    for (const [label, t] of Object.entries(themes)) {
      for (const color of Object.keys(t.colors)) {
        for (const variant of VARIANTS) {
          for (const scheme of ['light', 'dark'] as const) {
            for (const autoContrast of [undefined, false, true]) {
              const { text, backgrounds } = variantColors(t, variant, color, scheme, autoContrast);
              const ratio = minContrast(text, backgrounds);
              if (!(ratio >= 4.5)) {
                failures.push(
                  `${label}: ${color} ${variant} ${scheme} ${String(autoContrast)}: ${ratio}`,
                );
              }
            }
          }
        }
      }
    }
    expect(failures).toEqual([]);
  });

  // #9-U2a (R1)
  it('#9-U2a takes the filled text and background of yellow from one table', () => {
    const t = themes['theme autoContrast false'] as MantineTheme;
    for (const scheme of ['light', 'dark'] as const) {
      const { text, backgrounds } = variantColors(t, 'filled', 'yellow', scheme, true);
      expect(text.toLowerCase()).toMatch(/^#(000(000)?|191c23)$/);
      expect(backgrounds[0]).toBe(t.colors.yellow?.[scheme === 'light' ? 7 : 6]);
      expect(minContrast(text, backgrounds)).toBeGreaterThanOrEqual(4.5);
    }
  });

  // #9-U2b (R3)
  it('#9-U2b calculates the filled text with the primary shade of each scheme', () => {
    const t = themes['primaryShade light 5 dark 8'] as MantineTheme;
    for (const color of ['gray', 'pink', 'blue']) {
      const { text, backgrounds } = variantColors(t, 'filled', color, 'dark');
      expect(minContrast(text, backgrounds)).toBeGreaterThanOrEqual(4.5);
    }
  });

  // #9-U2c (R5)
  it('#9-U2c gives a virtual color the values of its source color in each scheme', () => {
    const t = themes['virtual color'] as MantineTheme;
    for (const variant of VARIANTS) {
      for (const [scheme, source] of [
        ['light', 'blue'],
        ['dark', 'yellow'],
      ] as const) {
        expect(variantColors(t, variant, 'brand', scheme).text).toBe(
          variantColors(t, variant, source, scheme).text,
        );
      }
    }
  });

  // #9-U3
  it('#9-U3 changes the light text of blue in the light scheme', () => {
    const result = constellationVariantResolver({ ...input, variant: 'light', color: 'blue' });
    expect(result.color).not.toContain('var(--mantine-color-blue-8)');
    const { text } = variantColors(theme, 'light', 'blue', 'light');
    expect(contrastRatio(text, theme.colors.blue?.[1] ?? '')).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(text, theme.colors.blue?.[2] ?? '')).toBeGreaterThanOrEqual(4.5);
  });

  // #9-U4
  it('#9-U4 keeps shade 8 for the light text of green and orange in the light scheme', () => {
    for (const color of ['green', 'orange']) {
      const result = constellationVariantResolver({ ...input, variant: 'light', color });
      expect(result.color).toMatch(
        new RegExp(`^light-dark\\(var\\(--mantine-color-${color}-8\\),`),
      );
    }
  });

  // #9-U5
  it('#9-U5 keeps the Mantine filled colors of constellation', () => {
    const result = constellationVariantResolver({
      ...input,
      variant: 'filled',
      color: 'constellation',
    });
    const base = defaultVariantColorsResolver({
      ...input,
      variant: 'filled',
      color: 'constellation',
    });
    for (const scheme of ['light', 'dark'] as const) {
      expect(resolveResult(theme, result, scheme)).toEqual(resolveResult(theme, base, scheme));
    }
    const { text, raw } = variantColors(theme, 'filled', 'constellation', 'light');
    expect(raw[0]).toBe(theme.colors.constellation?.[7]);
    expect(text.toLowerCase()).toMatch(/^#fff(fff)?$/);
  });

  // #9-U6
  it('#9-U6 gives cyan a darker filled background with white text', () => {
    for (const scheme of ['light', 'dark'] as const) {
      const { text, backgrounds } = variantColors(theme, 'filled', 'cyan', scheme);
      // In the dark scheme, shade 6 of cyan is light, so the text is dark and passes with no change.
      if (scheme === 'light') {
        expect(text.toLowerCase()).toMatch(/^#fff(fff)?$/);
        expect(contrastRatio(backgrounds[0] ?? '', '#000000')).toBeLessThan(
          contrastRatio(theme.colors.cyan?.[7] ?? '', '#000000'),
        );
      }
      expect(minContrast(text, backgrounds)).toBeGreaterThanOrEqual(4.5);
    }
  });

  // #9-U6a
  it('#9-U6a gives yellow white text that passes with autoContrast false', () => {
    for (const scheme of ['light', 'dark'] as const) {
      const { text, backgrounds } = variantColors(theme, 'filled', 'yellow', scheme, false);
      expect(text.toLowerCase()).toMatch(/^#fff(fff)?$/);
      expect(minContrast(text, backgrounds)).toBeGreaterThanOrEqual(4.5);
    }
  });

  // #9-U7
  it('#9-U7 keeps the Mantine result for a color with a shade and a CSS color', () => {
    for (const color of ['red.5', '#ff0000']) {
      for (const variant of VARIANTS) {
        expect(constellationVariantResolver({ ...input, variant, color })).toEqual(
          defaultVariantColorsResolver({ ...input, variant, color }),
        );
      }
    }
  });

  // #9-U8
  it('#9-U8 calculates the table one time for each theme object', () => {
    const fresh = mergeMantineTheme(DEFAULT_THEME, constellationTheme);
    const calls = () =>
      vi.mocked(pickText).mock.calls.length + vi.mocked(contrastRatio).mock.calls.length;
    const before = calls();
    const first = getVariantTable(fresh, true);
    constellationVariantResolver({
      theme: fresh,
      variant: 'light',
      color: 'blue',
      gradient: undefined,
    });
    const afterFirst = calls();
    expect(afterFirst).toBeGreaterThan(before);
    const second = getVariantTable(fresh, true);
    constellationVariantResolver({
      theme: fresh,
      variant: 'light',
      color: 'blue',
      gradient: undefined,
    });
    expect(calls()).toBe(afterFirst);
    expect(second).toBe(first);
  });
});

describe('ConstellationProvider props', () => {
  // A-U11
  it('A-U11 passes env="test" to MantineProvider', () => {
    let env: string | undefined;
    function Probe() {
      env = useMantineEnv();
      return null;
    }
    render(
      <ConstellationProvider env="test">
        <Probe />
      </ConstellationProvider>,
    );
    expect(env).toBe('test');
  });

  // A-U13
  it('A-U13 shows notifications at the top right with a limit of 5', () => {
    render(<ConstellationProvider env="test" />);
    act(() => {
      for (let i = 1; i <= 7; i += 1) {
        notifications.show({ message: `Message ${i}`, autoClose: false });
      }
    });
    const container = document.querySelector('[data-position="top-right"]');
    expect(container).not.toBeNull();
    expect(container?.querySelectorAll('.mantine-Notification-root')).toHaveLength(5);
    act(() => notifications.clean());
  });

  // #13-U2
  it('#13-U2 gives the notification close button a name and the description class', async () => {
    render(<ConstellationProvider env="test" />);
    act(() => {
      notifications.show({ color: 'green', title: 'Saved', message: 'Done', autoClose: false });
    });
    expect(await screen.findByRole('button', { name: 'Close notification' })).toBeInTheDocument();
    expect(document.querySelector('.constellation-notification-description')).not.toBeNull();
    act(() => notifications.clean());
  });

  // #13-U3
  it('#13-U3 puts the border-control class on the Select input', () => {
    renderWithProviders(<Select label="Status" data={['Open']} />);
    expect(screen.getByRole('combobox', { name: 'Status' })).toHaveClass(
      'constellation-border-control',
    );
  });
});
