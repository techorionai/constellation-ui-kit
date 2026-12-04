import { ICON_LG, ICON_MD, ICON_SM, ICON_STROKE_LG, ICON_STROKE_SM, ICON_XL } from './icons';

describe('icon constants', () => {
  // A-U15
  it('A-U15 have the sizes and strokes of guideline section 11.2', () => {
    expect([ICON_SM, ICON_MD, ICON_LG, ICON_XL]).toEqual([16, 20, 24, 32]);
    expect(ICON_STROKE_SM).toBe(1.75);
    expect(ICON_STROKE_LG).toBe(1.5);
  });
});
