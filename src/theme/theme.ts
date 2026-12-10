import { createTheme, type MantineColorsTuple } from '@mantine/core';
import { constellationComponentDefaults } from './defaults';
import { constellationVariantResolver } from './variantResolver';
import './global.css';

// Mulberry (CIELAB hue 340, plan 009 decision ID2). White text on shade 7 has 7.47:1, on shade 8
// 9.68:1, and on shade 6 (the dark filled shade) 5.75:1 (guideline section 3.1).
const constellation: MantineColorsTuple = [
  '#fdf4f9',
  '#f8e2ef',
  '#edc3dc',
  '#de9dc5',
  '#cd77af',
  '#ba5599',
  '#a63e85',
  '#8e3071',
  '#73275b',
  '#591e46',
];

/** Cool-tinted gray (guideline section 3.2). */
const gray: MantineColorsTuple = [
  '#f8f9fb',
  '#f0f2f5',
  '#e4e7ec',
  '#d1d6de',
  '#aeb5c1',
  '#838a99',
  '#6b7383',
  '#4e5564',
  '#363c48',
  '#1f232b',
];

/** The dark scheme surfaces. Shade 7 is the surface, shade 8 is the canvas. */
const dark: MantineColorsTuple = [
  '#d5d9e1',
  '#b9bfca',
  '#9ba2b0',
  '#717888',
  '#3b404c',
  '#30343f',
  '#272b34',
  '#1e2129',
  '#16181e',
  '#0f1115',
];

// Shades 0 to 4 are the Mantine defaults. Shades 5 to 9 are darker, so that white text on
// shade 7 has a contrast of 4.5:1 or more (guideline section 3.1).
const red: MantineColorsTuple = [
  '#fff5f5',
  '#ffe3e3',
  '#ffc9c9',
  '#ffa8a8',
  '#ff8787',
  '#ff5757',
  '#f93f3f',
  '#e31212',
  '#c21d1d',
  '#a22222',
];

const green: MantineColorsTuple = [
  '#ebfbee',
  '#d3f9d8',
  '#b2f2bb',
  '#8ce99a',
  '#69db7c',
  '#2ea742',
  '#339945',
  '#288238',
  '#227131',
  '#1e612b',
];

const orange: MantineColorsTuple = [
  '#fff4e6',
  '#ffe8cc',
  '#ffd8a8',
  '#ffc078',
  '#ffa94d',
  '#e77000',
  '#da6402',
  '#bf5005',
  '#aa4109',
  '#98320b',
];

/** The self-hosted font. The consumer imports `@techorionai/constellation-ui-kit/font.css`. */
const INTER = '"Inter Variable"';
const SYSTEM_FONT_STACK =
  'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif';
const MONO_FONT_STACK =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

/** The light scheme values of text, body, border, and dimmed text. One source for the theme and the resolver. */
export const LIGHT_TEXT_COLOR = '#191c23';
export const LIGHT_BODY_COLOR = '#ffffff';
export const LIGHT_BORDER_COLOR = '#e2e5eb';
export const LIGHT_DIMMED_COLOR = '#5b6271';
export const DARK_BORDER_COLOR = '#353a45';

/** The focus class of guideline section 3.6. The kit `styles.css` defines it. */
export const FOCUS_CLASS = 'constellation-focus';

const FONT_STACK = `${INTER}, ${SYSTEM_FONT_STACK}`;

/**
 * Mantine theme of the Constellation platform (guideline section 3.1). The font is Inter from
 * `font.css`. If the app does not import it, the system font stack shows.
 */
export const constellationTheme = createTheme({
  primaryColor: 'constellation',
  primaryShade: { light: 7, dark: 6 },
  colors: { constellation, gray, dark, red, green, orange },
  black: LIGHT_TEXT_COLOR,
  autoContrast: true,
  luminanceThreshold: 0.3,
  variantColorResolver: constellationVariantResolver,
  defaultRadius: 'md',
  focusRing: 'auto',
  focusClassName: FOCUS_CLASS,
  respectReducedMotion: true,
  cursorType: 'pointer',
  fontFamily: FONT_STACK,
  fontFamilyMonospace: MONO_FONT_STACK,
  fontSizes: { xs: '12px', sm: '14px', md: '14px', lg: '16px', xl: '18px' },
  lineHeights: { xs: '1.4', sm: '1.45', md: '1.55', lg: '1.6', xl: '1.4' },
  headings: {
    fontFamily: FONT_STACK,
    fontWeight: '600',
    sizes: {
      h1: { fontSize: '24px', lineHeight: '32px' },
      h2: { fontSize: '18px', lineHeight: '26px' },
      h3: { fontSize: '15px', lineHeight: '22px' },
      h4: { fontSize: '14px', lineHeight: '20px' },
      h5: { fontSize: '14px', lineHeight: '20px' },
      h6: { fontSize: '14px', lineHeight: '20px' },
    },
  },
  shadows: {
    xs: '0 1px 2px rgba(0, 0, 0, 0.06)',
    sm: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
    md: '0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.06)',
    lg: '0 12px 28px rgba(0, 0, 0, 0.12), 0 4px 8px rgba(0, 0, 0, 0.06)',
    xl: '0 24px 48px rgba(0, 0, 0, 0.16)',
  },
  components: constellationComponentDefaults,
});
