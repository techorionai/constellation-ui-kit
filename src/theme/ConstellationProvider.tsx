import { useMemo, type ReactNode } from 'react';
import {
  MantineProvider,
  mergeThemeOverrides,
  type CSSVariablesResolver,
  type MantineProviderProps,
  type MantineThemeOverride,
} from '@mantine/core';
import type { DatesProviderSettings } from '@mantine/dates';
import { Notifications } from '@mantine/notifications';
import {
  DARK_BORDER_COLOR,
  LIGHT_BODY_COLOR,
  LIGHT_BORDER_COLOR,
  LIGHT_DIMMED_COLOR,
  LIGHT_TEXT_COLOR,
  constellationTheme,
} from './theme';
import { getVariantTable, lightBackgrounds } from './variantTable';

/**
 * Dimmed text and error text must have a contrast of 4.5:1 or more in both color schemes.
 * The error color is the `danger-text` token of guideline section 3.2 (`red.8` and `red.3`).
 * The variant CSS variables of each theme color get the values of the variant resolver
 * (guideline section 3.3). Components and app CSS that read these variables get the same values.
 */
export const constellationCssVariablesResolver: CSSVariablesResolver = (theme) => {
  const light: Record<string, string> = {
    '--mantine-color-text': LIGHT_TEXT_COLOR,
    '--mantine-color-body': LIGHT_BODY_COLOR,
    '--mantine-color-default-border': LIGHT_BORDER_COLOR,
    '--mantine-color-dimmed': LIGHT_DIMMED_COLOR,
    '--mantine-color-anchor': 'var(--mantine-color-constellation-7)',
    '--mantine-color-error': 'var(--mantine-color-red-8)',
  };
  const dark: Record<string, string> = {
    '--mantine-color-text': 'var(--mantine-color-dark-0)',
    '--mantine-color-body': 'var(--mantine-color-dark-7)',
    '--mantine-color-default-border': DARK_BORDER_COLOR,
    '--mantine-color-dimmed': 'var(--mantine-color-dark-2)',
    '--mantine-color-anchor': 'var(--mantine-color-constellation-3)',
    '--mantine-color-error': 'var(--mantine-color-red-3)',
  };
  const table = getVariantTable(theme, theme.autoContrast);
  for (const [name, entry] of Object.entries(table)) {
    for (const [scheme, target] of [
      ['light', light],
      ['dark', dark],
    ] as const) {
      target[`--mantine-color-${name}-light-color`] = entry.text[scheme];
      target[`--mantine-color-${name}-outline`] = entry.outline[scheme];
      target[`--mantine-color-${name}-filled`] = entry.filled[scheme].background;
      target[`--mantine-color-${name}-filled-hover`] = entry.filled[scheme].hover;
    }
  }
  // The `light` variant backgrounds of theme v2 (plan 009 decisions UD13 and UD14).
  for (const name of ['gray', 'constellation', 'red', 'green', 'orange']) {
    const tuple = theme.colors[name];
    if (!tuple) continue;
    for (const [scheme, target] of [
      ['light', light],
      ['dark', dark],
    ] as const) {
      if (scheme === 'light' && name !== 'gray') continue;
      const [background, hover] = lightBackgrounds(name, tuple, scheme, theme);
      if (background === undefined || hover === undefined) {
        throw new Error(`The ${name} color has no light variant value for the ${scheme} scheme.`);
      }
      target[`--mantine-color-${name}-light`] = background;
      target[`--mantine-color-${name}-light-hover`] = hover;
    }
  }
  return { variables: {}, light, dark };
};

/** The position of the notifications (guideline section 10.2). */
export const NOTIFICATIONS_POSITION = 'top-right';
/** The maximum number of notifications on the screen at the same time (guideline section 10.2). */
export const NOTIFICATIONS_LIMIT = 5;

/**
 * Settings for `DatesProvider` of `@mantine/dates` (guideline section 2.4).
 * Use `<DatesProvider settings={constellationDatesSettings}>`.
 */
export const constellationDatesSettings = {
  locale: 'en',
  firstDayOfWeek: 1,
} as const satisfies DatesProviderSettings;

export interface ConstellationProviderProps {
  children?: ReactNode;
  /**
   * Theme overrides. They merge with `constellationTheme`. Give a stable object (a module constant
   * or a `useMemo` value). A new object at each render causes a new merge and a new calculation
   * of the variant colors at each render.
   */
  theme?: MantineThemeOverride;
  /**
   * The Mantine environment. Use `test` in unit tests. It turns off transitions and portals.
   * The default is `default`.
   */
  env?: MantineProviderProps['env'];
}

/** Wraps `MantineProvider` with the kit theme, the color scheme `auto`, and notifications. */
export function ConstellationProvider({
  children,
  theme,
  env = 'default',
}: ConstellationProviderProps) {
  // The same theme object between renders, so the variant table is calculated one time (D6).
  const merged = useMemo(
    () => (theme ? mergeThemeOverrides(constellationTheme, theme) : constellationTheme),
    [theme],
  );
  return (
    <MantineProvider
      theme={merged}
      defaultColorScheme="auto"
      cssVariablesResolver={constellationCssVariablesResolver}
      env={env}
    >
      <Notifications position={NOTIFICATIONS_POSITION} limit={NOTIFICATIONS_LIMIT} />
      {children}
    </MantineProvider>
  );
}
