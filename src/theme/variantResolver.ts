import { defaultVariantColorsResolver, rem, type VariantColorsResolver } from '@mantine/core';
import { getVariantTable, type SchemeValues } from './variantTable';

function lightDark(values: SchemeValues): string {
  return values.light === values.dark
    ? values.light
    : `light-dark(${values.light}, ${values.dark})`;
}

/**
 * Variant colors of guideline section 3.3. Each variant text has a contrast of 4.5:1 or more on
 * its background and on its hover background, in the two color schemes (WCAG 2.2, 1.4.3). The
 * resolver calculates the text of the `filled`, `light`, `subtle`, `outline`, `transparent` and
 * `white` variants for each color of `theme.colors`. Mantine keeps the backgrounds, except a
 * `filled` background where white text does not pass. With no color, the resolver uses the
 * primary color of the theme. A virtual color uses the values of its source color in each scheme.
 * A color that is not a key of `theme.colors` (for example `red.5` or a CSS color) keeps the
 * Mantine result.
 *
 * The `filled` background, hover and text are explicit values of one table: the table of the
 * effective `autoContrast` value. They do not read the `--mantine-color-<color>-filled` CSS
 * variables, because these variables use the table of `theme.autoContrast`. The text is
 * calculated with the primary shade of each scheme.
 */
export const constellationVariantResolver: VariantColorsResolver = (input) => {
  const color = input.color ?? input.theme.primaryColor;
  const result = defaultVariantColorsResolver({ ...input, color });
  if (!(color in input.theme.colors)) return result;
  const autoContrast =
    typeof input.autoContrast === 'boolean' ? input.autoContrast : input.theme.autoContrast;
  const entry = getVariantTable(input.theme, autoContrast)[color];
  if (!entry) return result;

  switch (input.variant) {
    case 'light':
    case 'subtle':
    case 'transparent':
      return { ...result, color: lightDark(entry.text) };
    case 'outline': {
      const outline = lightDark(entry.outline);
      return { ...result, color: outline, border: `${rem(1)} solid ${outline}` };
    }
    case 'white':
      return { ...result, color: lightDark(entry.white) };
    case 'filled': {
      const { light, dark } = entry.filled;
      return {
        ...result,
        background: lightDark({ light: light.background, dark: dark.background }),
        hover: lightDark({ light: light.hover, dark: dark.hover }),
        color: lightDark({ light: light.color, dark: dark.color }),
      };
    }
    default:
      return result;
  }
};
