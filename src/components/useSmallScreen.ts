import { useMediaQuery } from '@mantine/hooks';

/** The media query below the `sm` breakpoint of the theme (48em). */
export const SMALL_SCREEN_QUERY = '(max-width: 47.99em)';

/** Returns `true` below the `sm` breakpoint. The value is `false` before the first effect. */
export function useSmallScreen(): boolean {
  return useMediaQuery(SMALL_SCREEN_QUERY) ?? false;
}
