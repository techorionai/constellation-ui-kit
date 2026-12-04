import { toRgba } from '@mantine/core';

/**
 * Internal contrast functions of the variant resolver (WCAG 2.2, success criterion 1.4.3).
 * The public API of the kit does not export them.
 */

/** The minimum contrast of normal text (WCAG 2.2 AA). */
export const MIN_TEXT_CONTRAST = 4.5;

interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

function parse(color: string): Rgba {
  if (color === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };
  return toRgba(color);
}

function channel(value: number): number {
  const s = value / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

function hex(value: number): string {
  return Math.round(Math.min(255, Math.max(0, value)))
    .toString(16)
    .padStart(2, '0');
}

/** The WCAG relative luminance of an opaque hex or `rgb()` color. The alpha is ignored. */
export function relativeLuminance(color: string): number {
  const { r, g, b } = parse(color);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/** The WCAG contrast ratio of two opaque colors. The result is from 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Blends a color with alpha over an opaque surface. Returns a hex color. */
export function blend(color: string, surface: string): string {
  const top = parse(color);
  const bottom = parse(surface);
  const mix = (t: number, s: number) => t * top.a + s * (1 - top.a);
  return `#${hex(mix(top.r, bottom.r))}${hex(mix(top.g, bottom.g))}${hex(mix(top.b, bottom.b))}`;
}

/**
 * Gives the opaque colors that show behind a text. A `transparent` background shows each surface.
 * A background with alpha is blended over each surface.
 */
export function visibleBackgrounds(backgrounds: string[], surfaces: string[]): string[] {
  const result: string[] = [];
  for (const background of backgrounds) {
    if (parse(background).a >= 1) {
      result.push(background);
    } else {
      for (const surface of surfaces) result.push(blend(background, surface));
    }
  }
  return result;
}

/** The lowest contrast of a text on a set of opaque backgrounds. */
export function minContrast(text: string, backgrounds: string[]): number {
  return Math.min(...backgrounds.map((background) => contrastRatio(text, background)));
}

export interface PickedText {
  /** The index of the selected candidate. */
  index: number;
  /** The lowest contrast of the selected candidate on the backgrounds. */
  ratio: number;
}

/**
 * Selects the first candidate that has `min` contrast or more on each background. A background
 * with alpha is blended over each surface first. If no candidate passes, it selects the candidate
 * with the highest contrast.
 */
export function pickText(
  candidates: string[],
  backgrounds: string[],
  surfaces: string[] = [],
  min: number = MIN_TEXT_CONTRAST,
): PickedText {
  const visible = visibleBackgrounds(backgrounds, surfaces);
  let best: PickedText = { index: 0, ratio: -1 };
  for (const [index, candidate] of candidates.entries()) {
    const ratio = minContrast(candidate, visible);
    if (ratio >= min) return { index, ratio };
    if (ratio > best.ratio) best = { index, ratio };
  }
  return best;
}
