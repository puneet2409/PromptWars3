/**
 * Shared TypeScript interfaces for the Shadow app.
 * Every module imports types from here — single source of truth.
 */

export type Category = 'digital' | 'transport' | 'diet' | 'energy';

export type Confidence = 'high' | 'medium' | 'low';

export type Resolution = 'sd' | 'hd' | '4k';

export type DietType = 'high_meat' | 'medium_meat' | 'low_meat' | 'fish' | 'vegetarian' | 'vegan';

export type Region = 'IN' | 'US' | 'UK' | 'EU' | 'OTHER';

export type CarType = 'petrol' | 'diesel' | 'electric' | 'none';

export type CookingFuel = 'electric' | 'lpg' | 'natural_gas' | 'other';

/** A single emission factor entry — every entry in emissionFactors.ts conforms to this. */
export interface EmissionFactor {
  /** Numeric value of the factor. */
  value: number;
  /** Unit string (e.g., 'g CO2/hr', 'kg CO2/km', 'kg CO2/kWh'). */
  unit: string;
  /** Human-readable source name (e.g., 'Scarborough et al. 2014'). */
  source: string;
  /** Direct URL to the primary source. Asserted non-empty by meta-test. */
  sourceUrl: string;
  /** Year of the dataset edition this value was taken from. */
  year: number;
  /** Confidence rating exposed to the UI. */
  confidence: Confidence;
  /** Optional note shown in the uncertainty disclosure UI. */
  note?: string;
}

/** Raw input collected from the user across the four assessment screens. */
export interface AssessmentData {
  digital: {
    streamingHoursPerWeek: number;
    streamingResolution: Resolution;
    videoCallHoursPerWeek: number;
    cameraOffShare: number; // 0–1
    cloudStorageGB: number;
  };
  transport: {
    carType: CarType;
    carKmPerWeek: number;
    busKmPerWeek: number;
    railKmPerWeek: number;
    flightsPerYear: number;
    avgFlightKm: number;
  };
  diet: {
    type: DietType;
  };
  energy: {
    region: Region;
    electricityKWhPerMonth: number;
    cookingFuel: CookingFuel;
    cookingFuelKgPerMonth: number;
  };
}

/** Per-category result and total — produced by emissionsCalculator. */
export interface EmissionResult {
  /** Annual kg CO2 for each category. */
  digital: number;
  transport: number;
  diet: number;
  energy: number;
  /** Sum of all categories. */
  total: number;
  /** Region carried through for benchmarking. */
  region: Region;
  /** ISO timestamp of when this result was produced. */
  computedAt: string;
}

/** A surprising / motivating insight derived from the user's actual numbers. */
export interface Insight {
  id: string;
  type: 'surprise' | 'benchmark' | 'focus' | 'positive';
  text: string;
  icon: string;
}

/** A personalized reduction tip with per-user savings estimate. */
export interface ReductionTip {
  id: string;
  category: Category;
  title: string;
  description: string;
  potentialSavingsKgPerYear: number;
  difficulty: 'easy' | 'medium' | 'hard';
  icon: string;
  /** Optional citation shown in the UI when the underlying claim is from a study. */
  source?: string;
}

/** One persisted weekly snapshot — stored in AsyncStorage rolling window. */
export interface WeeklySnapshot {
  id: string;
  timestamp: string;
  weekLabel: string;
  totalKgCO2: number;
  breakdown: {
    digital: number;
    transport: number;
    diet: number;
    energy: number;
  };
}

export interface UserPreferences {
  region: Region;
  units: 'metric' | 'imperial';
}

/** Result-style return value used by validation utilities (never throws). */
export type ValidationResult<T> =
  | { valid: true; data: T }
  | { valid: false; error: string };

/** A real-world equivalence (e.g., "X km by car", "Y trees for a year"). */
export interface Comparison {
  label: string;
  value: number;
  unit: string;
  icon: string;
}
