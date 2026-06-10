/**
 * Meta-test: recomputes WCAG 2.1 contrast ratios for every text/background
 * pair we use in the UI. Fails if any pair drops below the AA 4.5:1 threshold.
 * This catches accidental palette regressions before they ship.
 */
import { COLORS } from '../../constants/colors';
import { A11Y } from '../../constants/accessibility';

function srgbToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function luminance(hex: string): number {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
}

function contrast(fg: string, bg: string): number {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const [lighter, darker] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (lighter + 0.05) / (darker + 0.05);
}

describe('color contrast (WCAG 2.1 AA)', () => {
  const pairs: Array<[string, string, string]> = [
    [COLORS.textPrimary, COLORS.background, 'Primary text on background'],
    [COLORS.textSecondary, COLORS.background, 'Secondary text on background'],
    [COLORS.textPrimary, COLORS.surface, 'Primary text on surface'],
    [COLORS.accentGreen, COLORS.surface, 'Accent green on surface'],
    [COLORS.accentAmber, COLORS.surface, 'Accent amber on surface'],
    [COLORS.accentRed, COLORS.surface, 'Accent red on surface'],
    [COLORS.accentBlue, COLORS.surface, 'Accent blue on surface'],
  ];

  for (const [fg, bg, label] of pairs) {
    it(`${label}: meets AA 4.5:1`, () => {
      const ratio = contrast(fg, bg);
      expect(ratio).toBeGreaterThanOrEqual(A11Y.CONTRAST_AA_NORMAL);
    });
  }

  it('computed values match the documented numbers (within 0.05)', () => {
    expect(contrast(COLORS.textPrimary, COLORS.background)).toBeCloseTo(17.06, 1);
    expect(contrast(COLORS.textSecondary, COLORS.background)).toBeCloseTo(6.96, 1);
    expect(contrast(COLORS.accentGreen, COLORS.surface)).toBeCloseTo(8.4, 1);
    expect(contrast(COLORS.accentAmber, COLORS.surface)).toBeCloseTo(8.76, 1);
    expect(contrast(COLORS.accentRed, COLORS.surface)).toBeCloseTo(5.29, 1);
  });
});
