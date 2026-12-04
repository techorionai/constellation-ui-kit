import { defaultVariantColorsResolver, type VariantColorsResolver } from '@mantine/core';

/**
 * Variant colors of guideline section 3.3. The `light` and `subtle` variants get a darker text
 * in the light scheme and a lighter text in the dark scheme. Mantine keeps the background.
 * With no color, the resolver uses the primary color of the theme. A color that is not a key of
 * `theme.colors` (for example `red.5` or a CSS color) keeps the Mantine result.
 */
export const constellationVariantResolver: VariantColorsResolver = (input) => {
  const color = input.color ?? input.theme.primaryColor;
  const result = defaultVariantColorsResolver({ ...input, color });
  if ((input.variant === 'light' || input.variant === 'subtle') && color in input.theme.colors) {
    return {
      ...result,
      color: `light-dark(var(--mantine-color-${color}-8), var(--mantine-color-${color}-3))`,
    };
  }
  return result;
};
