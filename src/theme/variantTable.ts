import {
  alpha,
  darken,
  getPrimaryShade,
  isLightColor,
  isVirtualColor,
  lighten,
  toRgba,
  type MantineColorsTuple,
  type MantineTheme,
} from '@mantine/core';
import { contrastRatio, MIN_TEXT_CONTRAST, pickText } from './contrast';

/**
 * Internal table of the variant colors (plan decisions D1 to D6, D9 and D10). The resolver and the
 * CSS variables of `ConstellationProvider` use the same values.
 */

export type Scheme = 'light' | 'dark';

/** One color value: the CSS value for the styles and the hex value for the calculation. */
interface Candidate {
  css: string;
  hex: string;
}

/** A value for each color scheme. */
export interface SchemeValues {
  light: string;
  dark: string;
}

export interface FilledColors {
  background: string;
  hover: string;
  color: string;
  /** True if the values are not the Mantine values (plan decision D4). */
  changed: boolean;
}

export interface VariantColorEntry {
  /** The text of the `light`, `subtle` and `transparent` variants (D3). */
  text: SchemeValues;
  /** The text and the border of the `outline` variant (D5). */
  outline: SchemeValues;
  /** The text of the `white` variant (D9). */
  white: SchemeValues;
  /** The `filled` variant (D4). */
  filled: { light: FilledColors; dark: FilledColors };
}

export type VariantTable = Record<string, VariantColorEntry>;

/** The search limit of plan decision D3. */
const STEPS = 20;
const STEP = 0.05;

/** An item of a list. A missing item is a programming error. */
function at<T>(list: readonly T[], index: number): T {
  const item = list[index];
  if (item === undefined) throw new Error(`No item at index ${index}`);
  return item;
}

function rgb(color: string): string {
  const { r, g, b } = toRgba(color);
  return `rgb(${r}, ${g}, ${b})`;
}

function shade(name: string, tuple: MantineColorsTuple, index: number): Candidate {
  return { css: `var(--mantine-color-${name}-${index})`, hex: at(tuple, index) };
}

/** Shades from `start` to 9, then `darken(shade 9, n * 0.05)` with n = 1 to 20. */
function darker(name: string, tuple: MantineColorsTuple, start: number): Candidate[] {
  const list: Candidate[] = [];
  for (let index = start; index <= 9; index += 1) list.push(shade(name, tuple, index));
  for (let n = 1; n <= STEPS; n += 1) {
    const value = rgb(darken(at(tuple, 9), Math.min(1, n * STEP)));
    list.push({ css: value, hex: value });
  }
  return list;
}

/** Shades from `start` down to 0, then `lighten(shade 0, n * 0.05)` with n = 1 to 20. */
function lighter(name: string, tuple: MantineColorsTuple, start: number): Candidate[] {
  const list: Candidate[] = [];
  for (let index = start; index >= 0; index -= 1) list.push(shade(name, tuple, index));
  for (let n = 1; n <= STEPS; n += 1) {
    const value = rgb(lighten(at(tuple, 0), Math.min(1, n * STEP)));
    list.push({ css: value, hex: value });
  }
  return list;
}

function pick(candidates: Candidate[], backgrounds: string[], surfaces: string[]): string {
  const picked = pickText(
    candidates.map((candidate) => candidate.hex),
    backgrounds,
    surfaces,
  );
  return at(candidates, picked.index).css;
}

/** The light canvas of theme v2 (plan 009). The dark canvas is `dark.8`. */
export const LIGHT_CANVAS = '#f3f4f7';

/**
 * The page surfaces that a text can sit on (plan 009): the canvas, the surface, and the raised
 * surface. The contrast search must pass on all three.
 */
export function surfaces(theme: MantineTheme, scheme: Scheme): string[] {
  return scheme === 'light'
    ? [LIGHT_CANVAS, theme.white, at(theme.colors.gray, 0)]
    : [at(theme.colors.dark, 8), at(theme.colors.dark, 7), at(theme.colors.dark, 6)];
}

/** The colors with the dark `light` background of theme v2 (15 and 20 percent of shade 6). */
const TINTED_DARK_COLORS = new Set(['constellation', 'red', 'green', 'orange']);

/** A mix of two opaque colors. `amount` is the share of `top`. */
export function mixColors(surface: string, top: string, amount: number): string {
  const a = toRgba(surface);
  const b = toRgba(top);
  const m = (x: number, y: number) =>
    Math.round(x + (y - x) * amount)
      .toString(16)
      .padStart(2, '0');
  return `#${m(a.r, b.r)}${m(a.g, b.g)}${m(a.b, b.b)}`;
}

/** The Mantine 9 shade of the `outline` variant. */
export function outlineShade(theme: MantineTheme, scheme: Scheme): number {
  const primary = getPrimaryShade(theme, scheme);
  return scheme === 'light' ? primary : Math.max(primary - 4, 0);
}

/**
 * The backgrounds of the `light` variant (normal and hover) of theme v2 (plan 009 decisions UD13
 * and UD14). Gray is `gray.2` and `gray.3` in light, and `dark.5` and `dark.4` in dark. In dark,
 * `constellation`, `red`, `green`, and `orange` are 15 and 20 percent of shade 6 on the surface.
 * The other colors keep the Mantine 9 values.
 */
export function lightBackgrounds(
  name: string,
  tuple: MantineColorsTuple,
  scheme: Scheme,
  theme: MantineTheme,
): string[] {
  if (name === 'gray') {
    return scheme === 'light'
      ? [at(tuple, 2), at(tuple, 3)]
      : [at(theme.colors.dark, 5), at(theme.colors.dark, 4)];
  }
  if (scheme === 'light') return [at(tuple, 1), at(tuple, 2)];
  if (TINTED_DARK_COLORS.has(name)) {
    const surface = at(theme.colors.dark, 7);
    return [mixColors(surface, at(tuple, 6), 0.15), mixColors(surface, at(tuple, 6), 0.2)];
  }
  return [darken(at(tuple, 9), 0.5), darken(at(tuple, 9), 0.3)];
}

/**
 * One text for the `light`, `subtle` and `transparent` variants, because Mantine uses one CSS
 * variable (`--mantine-color-<color>-light-color`) for the three variants. The text must pass on
 * the `light` background, the hover background, and the page surfaces.
 */
function textEntry(name: string, tuple: MantineColorsTuple, theme: MantineTheme): SchemeValues {
  const result = {} as SchemeValues;
  for (const scheme of ['light', 'dark'] as const) {
    const list = scheme === 'light' ? darker(name, tuple, 8) : lighter(name, tuple, 3);
    const page = surfaces(theme, scheme);
    result[scheme] = pick(list, [...lightBackgrounds(name, tuple, scheme, theme), ...page], page);
  }
  return result;
}

function outlineEntry(name: string, tuple: MantineColorsTuple, theme: MantineTheme): SchemeValues {
  const result = {} as SchemeValues;
  for (const scheme of ['light', 'dark'] as const) {
    const start = outlineShade(theme, scheme);
    const list = scheme === 'light' ? darker(name, tuple, start) : lighter(name, tuple, start);
    const page = surfaces(theme, scheme);
    result[scheme] = pick(list, [...page, alpha(at(tuple, start), 0.05)], page);
  }
  return result;
}

function whiteEntry(name: string, tuple: MantineColorsTuple, theme: MantineTheme): SchemeValues {
  const backgrounds = [theme.white, darken(theme.white, 0.01)];
  const result = {} as SchemeValues;
  for (const scheme of ['light', 'dark'] as const) {
    result[scheme] = pick(darker(name, tuple, getPrimaryShade(theme, scheme)), backgrounds, []);
  }
  return result;
}

function filledEntry(
  name: string,
  tuple: MantineColorsTuple,
  theme: MantineTheme,
  scheme: Scheme,
  autoContrast: boolean,
): FilledColors {
  const primary = getPrimaryShade(theme, scheme);
  const hoverShade = primary === 9 ? 8 : primary + 1;
  const isLight = isLightColor(at(tuple, primary), theme.luminanceThreshold);
  const black = autoContrast && isLight;
  const text = black ? theme.black : theme.white;
  const textCss = black ? 'var(--mantine-color-black)' : 'var(--mantine-color-white)';
  const mantine: FilledColors = {
    background: `var(--mantine-color-${name}-${primary})`,
    hover: `var(--mantine-color-${name}-${hoverShade})`,
    color: textCss,
    changed: false,
  };
  const ratio = Math.min(
    contrastRatio(text, at(tuple, primary)),
    contrastRatio(text, at(tuple, hoverShade)),
  );
  if (ratio >= MIN_TEXT_CONTRAST) return mantine;

  // The first darker background where white text passes. The hover is 10% darker.
  const list = darker(name, tuple, Math.min(primary + 1, 9));
  let best = { index: 0, ratio: -1 };
  for (let index = 0; index < list.length; index += 1) {
    const candidate = at(list, index);
    const hover = darken(candidate.hex, 0.1);
    const value = Math.min(
      contrastRatio(theme.white, candidate.hex),
      contrastRatio(theme.white, hover),
    );
    if (value > best.ratio) best = { index, ratio: value };
    if (value >= MIN_TEXT_CONTRAST) break;
  }
  const background = at(list, best.index);
  return {
    background: background.css,
    hover: rgb(darken(background.hex, 0.1)),
    color: 'var(--mantine-color-white)',
    changed: true,
  };
}

/** The source colors of a virtual color (Mantine `virtualColor`). */
interface VirtualSource {
  light: string;
  dark: string;
}

/**
 * The entry of a virtual color. Mantine uses the source color `light` in the light scheme and the
 * source color `dark` in the dark scheme, so each scheme gets the values of its source color.
 */
function virtualEntry(source: VirtualSource, table: VariantTable): VariantColorEntry | undefined {
  const light = table[source.light];
  const dark = table[source.dark];
  if (!light || !dark) return undefined;
  return {
    text: { light: light.text.light, dark: dark.text.dark },
    outline: { light: light.outline.light, dark: dark.outline.dark },
    white: { light: light.white.light, dark: dark.white.dark },
    filled: { light: light.filled.light, dark: dark.filled.dark },
  };
}

function calculate(theme: MantineTheme, autoContrast: boolean): VariantTable {
  const table: VariantTable = {};
  const virtual: [string, VirtualSource][] = [];
  for (const [name, tuple] of Object.entries(theme.colors)) {
    if (isVirtualColor(tuple)) {
      virtual.push([name, tuple as unknown as VirtualSource]);
      continue;
    }
    if (!Array.isArray(tuple) || tuple.length < 10) continue;
    table[name] = {
      text: textEntry(name, tuple, theme),
      outline: outlineEntry(name, tuple, theme),
      white: whiteEntry(name, tuple, theme),
      filled: {
        light: filledEntry(name, tuple, theme, 'light', autoContrast),
        dark: filledEntry(name, tuple, theme, 'dark', autoContrast),
      },
    };
  }
  for (const [name, source] of virtual) {
    const entry = virtualEntry(source, table);
    if (entry) table[name] = entry;
  }
  return table;
}

const cache = new WeakMap<MantineTheme, Map<boolean, VariantTable>>();

/**
 * The variant table of a theme and an effective `autoContrast` value. The table is calculated one
 * time for each theme object and each `autoContrast` value (plan decision D6).
 */
export function getVariantTable(theme: MantineTheme, autoContrast: boolean): VariantTable {
  let byAuto = cache.get(theme);
  if (!byAuto) {
    byAuto = new Map();
    cache.set(theme, byAuto);
  }
  let table = byAuto.get(autoContrast);
  if (!table) {
    table = calculate(theme, autoContrast);
    byAuto.set(autoContrast, table);
  }
  return table;
}
