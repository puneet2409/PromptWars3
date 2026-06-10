/**
 * Real-world comparison engine. Converts kg CO2 into intuitive equivalents.
 * All constants live in constants/emissionFactors.ts (COMPARISON_FACTORS),
 * which lists their primary source (EPA Equivalencies Calculator).
 */

import type { Comparison } from '@/types';
import { COMPARISON_FACTORS } from '@/constants/emissionFactors';
import { round } from './formatters';

/** Equivalent kilometres driven by an average gasoline car. */
export function asCarKm(kg: number): Comparison {
  return {
    label: 'driving an average car',
    value: round(Math.max(0, kg) / COMPARISON_FACTORS.carKmKg, 0),
    unit: 'km',
    icon: '🚗',
  };
}

/** Number of urban trees needed to sequester this much CO2 in one year. */
export function asTreeYears(kg: number): Comparison {
  return {
    label: 'trees absorbing CO2 for a year',
    value: round(Math.max(0, kg) / COMPARISON_FACTORS.treeYearKg, 0),
    unit: 'trees',
    icon: '🌳',
  };
}

/** Equivalent smartphone full charges. */
export function asSmartphoneCharges(kg: number): Comparison {
  return {
    label: 'smartphone charges',
    value: round(Math.max(0, kg) / COMPARISON_FACTORS.smartphoneChargeKg, 0),
    unit: 'charges',
    icon: '📱',
  };
}

/**
 * Pick the most relatable comparison for a given magnitude. The thresholds
 * keep numbers in a humanly-graspable range (3–4 digit values).
 */
export function pickBestComparison(kg: number): Comparison {
  const safe = Math.max(0, kg);
  if (safe < 0.5) return asSmartphoneCharges(safe); // tiny values → many charges
  if (safe < 50) return asCarKm(safe); // moderate → km of driving
  return asTreeYears(safe); // large → trees needed
}

/** Return all comparisons at once for richer UI display. */
export function allComparisons(kg: number): Comparison[] {
  return [asCarKm(kg), asTreeYears(kg), asSmartphoneCharges(kg)];
}
