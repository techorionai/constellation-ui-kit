import type { ReactNode } from 'react';
import {
  MantineProvider,
  mergeThemeOverrides,
  type CSSVariablesResolver,
  type MantineProviderProps,
  type MantineThemeOverride,
} from '@mantine/core';
import type { DatesProviderSettings } from '@mantine/dates';
import { Notifications } from '@mantine/notifications';
import { constellationTheme } from './theme';

/**
 * Dimmed text and error text must have a contrast of 4.5:1 or more in both color schemes.
 * The error color is the `danger-text` token of guideline section 3.2 (`red.8` and `red.3`).
 */
const cssVariablesResolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    '--mantine-color-dimmed': 'var(--mantine-color-gray-7)',
    '--mantine-color-error': 'var(--mantine-color-red-8)',
  },
  dark: {
    '--mantine-color-dimmed': 'var(--mantine-color-dark-1)',
    '--mantine-color-error': 'var(--mantine-color-red-3)',
  },
});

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
  /** Theme overrides. They merge with `constellationTheme`. */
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
  const merged = theme ? mergeThemeOverrides(constellationTheme, theme) : constellationTheme;
  return (
    <MantineProvider
      theme={merged}
      defaultColorScheme="auto"
      cssVariablesResolver={cssVariablesResolver}
      env={env}
    >
      <Notifications position={NOTIFICATIONS_POSITION} limit={NOTIFICATIONS_LIMIT} />
      {children}
    </MantineProvider>
  );
}
