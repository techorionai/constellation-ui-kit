import { createTheme, type MantineColorsTuple } from '@mantine/core';
import { constellationComponentDefaults } from './defaults';
import { constellationVariantResolver } from './variantResolver';
import './global.css';

const constellation: MantineColorsTuple = [
  '#eef3ff',
  '#dce4f5',
  '#b9c7e2',
  '#94a8d0',
  '#748dc1',
  '#5f7cb8',
  '#5474b4',
  '#44639f',
  '#39588f',
  '#2d4b81',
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

const SYSTEM_FONT_STACK =
  'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "Noto Sans", sans-serif';
const MONO_FONT_STACK =
  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace';

/** The focus class of guideline section 3.6. The kit `styles.css` defines it. */
export const FOCUS_CLASS = 'constellation-focus';

/** Mantine theme of the Constellation platform (guideline section 3.1). It uses system fonts only. */
export const constellationTheme = createTheme({
  primaryColor: 'constellation',
  primaryShade: 7,
  colors: { constellation, red, green, orange },
  autoContrast: true,
  luminanceThreshold: 0.3,
  variantColorResolver: constellationVariantResolver,
  defaultRadius: 'md',
  focusRing: 'auto',
  focusClassName: FOCUS_CLASS,
  respectReducedMotion: true,
  cursorType: 'pointer',
  fontFamily: SYSTEM_FONT_STACK,
  fontFamilyMonospace: MONO_FONT_STACK,
  headings: { fontFamily: SYSTEM_FONT_STACK, fontWeight: '700' },
  shadows: {
    xs: '0 1px 2px rgba(0, 0, 0, 0.06)',
    sm: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
    md: '0 4px 12px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0, 0, 0, 0.06)',
    lg: '0 12px 28px rgba(0, 0, 0, 0.12), 0 4px 8px rgba(0, 0, 0, 0.06)',
    xl: '0 24px 48px rgba(0, 0, 0, 0.16)',
  },
  components: constellationComponentDefaults,
});
