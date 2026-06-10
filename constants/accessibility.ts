/**
 * Accessibility constants. Touch targets follow Material Design's 48dp
 * minimum guideline (WCAG 2.1 SC 2.5.5 Target Size).
 */

export const A11Y = {
  MIN_TOUCH_TARGET: 48,
  MIN_TOUCH_TARGET_LARGE: 56,
  // WCAG 2.1 AA contrast thresholds, used by the contrast meta-test.
  CONTRAST_AA_NORMAL: 4.5,
  CONTRAST_AA_LARGE: 3.0,
} as const;
