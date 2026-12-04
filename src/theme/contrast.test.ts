import { blend, contrastRatio, pickText } from './contrast';

describe('contrast functions (#9)', () => {
  // #9-U1
  it('#9-U1 calculates the WCAG contrast ratio', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 2);
    // WCAG example: #767676 on white is 4.54:1.
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2);
    expect(contrastRatio('#ffffff', '#767676')).toBeCloseTo(4.54, 2);
  });

  // #9-U1a
  it('#9-U1a blends a color with alpha over a surface', () => {
    const mixed = blend('rgba(0, 0, 0, 0.5)', '#ffffff');
    for (const index of [1, 3, 5]) {
      expect(Math.abs(parseInt(mixed.slice(index, index + 2), 16) - 0x80)).toBeLessThanOrEqual(1);
    }
    expect(blend('#123456', '#ffffff')).toBe('#123456');
  });

  // #9-U1b
  it('#9-U1b selects the candidate with the highest contrast if no candidate passes', () => {
    const picked = pickText(['#bbbbbb', '#999999', '#aaaaaa'], ['#ffffff']);
    expect(picked.index).toBe(1);
    expect(picked.ratio).toBeLessThan(4.5);
  });
});
