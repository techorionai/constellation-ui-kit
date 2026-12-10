import {
  ICON_LG,
  ICON_MD,
  ICON_SM,
  ICON_STROKE,
  ICON_STROKE_LG,
  ICON_STROKE_SM,
  ICON_XL,
  ICON_XS,
} from './icons';

describe('icon constants', () => {
  // A-U15 and U23
  it('U23 have the sizes and strokes of guideline section 11.2', () => {
    expect([ICON_XS, ICON_SM, ICON_MD, ICON_LG]).toEqual([14, 16, 18, 20]);
    expect(ICON_STROKE).toBe(1.5);
    // The deprecated constants.
    expect(ICON_XL).toBe(32);
    expect(ICON_STROKE_SM).toBe(1.5);
    expect(ICON_STROKE_LG).toBe(1.5);
  });
});
