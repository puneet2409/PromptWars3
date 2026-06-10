/**
 * Pure formatting helpers. No side effects, no UI imports.
 */

/** Round to a given number of decimal places. */
export function round(value: number, decimals = 1): number {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

/**
 * Format a kg CO2 value with adaptive units:
 *   < 1 kg → "X g"
 *   < 1000 kg → "X kg"
 *   >= 1000 kg → "X t" (tonnes)
 */
export function formatKgCO2(kg: number): string {
  if (!Number.isFinite(kg) || kg < 0) return '0 kg';
  if (kg < 1) return `${Math.round(kg * 1000)} g`;
  if (kg < 1000) return `${round(kg, 1)} kg`;
  return `${round(kg / 1000, 2)} t`;
}

/** Format a 0–1 share as a "XX%" string (rounded). */
export function formatPercent(share: number): string {
  if (!Number.isFinite(share)) return '0%';
  return `${Math.round(share * 100)}%`;
}

/** Format a multiplier ("3x", "12x"). */
export function formatMultiple(ratio: number): string {
  if (!Number.isFinite(ratio) || ratio <= 0) return '0x';
  if (ratio < 10) return `${round(ratio, 1)}x`;
  return `${Math.round(ratio)}x`;
}

/** Safe ratio that returns 0 if denominator is 0. */
export function safeRatio(numerator: number, denominator: number): number {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator === 0) return 0;
  return numerator / denominator;
}
