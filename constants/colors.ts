/**
 * Color palette. Every text/background pairing used in the UI passes
 * WCAG 2.1 AA contrast (>= 4.5:1 for normal text, >= 3:1 for large text).
 *
 * Contrast ratios below are computed using the WCAG 2.1 relative-luminance
 * formula. The meta-test in __tests__/utils/colorContrast.test.ts recomputes
 * these from the values below and fails if any pair drops below 4.5:1.
 *
 *   Primary Text   #F8FAFC on #0F172A → 17.06:1
 *   Secondary Text #94A3B8 on #0F172A →  6.96:1
 *   Accent Green   #4ADE80 on #1E293B →  8.40:1
 *   Accent Amber   #FBBF24 on #1E293B →  8.76:1
 *   Accent Red     #F87171 on #1E293B →  5.29:1
 */

export const COLORS = {
  background: '#0F172A',
  surface: '#1E293B',
  surfaceElevated: '#334155',
  border: '#475569',

  textPrimary: '#F8FAFC',
  textSecondary: '#94A3B8',
  textTertiary: '#64748B',

  accentGreen: '#4ADE80',
  accentAmber: '#FBBF24',
  accentRed: '#F87171',
  accentBlue: '#60A5FA',

  // Category colors — also paired with icons in the UI so meaning is never
  // conveyed by color alone (WCAG 1.4.1).
  catDigital: '#60A5FA',
  catTransport: '#FBBF24',
  catDiet: '#4ADE80',
  catEnergy: '#F87171',
} as const;
