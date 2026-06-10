/**
 * Input validation. All functions return a `ValidationResult<T>` — they never
 * throw. Out-of-range numbers are clamped to safe bounds rather than rejected,
 * because the UI clamps slider ranges already and a hostile input should be
 * treated defensively.
 */

import type { DietType, Region, Resolution, ValidationResult, CarType, CookingFuel } from '@/types';
import { LIMITS } from '@/constants/limits';

function clampNumber(raw: unknown, max: number): ValidationResult<number> {
  if (typeof raw !== 'number' || Number.isNaN(raw) || !Number.isFinite(raw)) {
    return { valid: false, error: 'Input must be a finite number' };
  }
  const clamped = Math.min(Math.max(LIMITS.MIN_VALUE, raw), max);
  return { valid: true, data: clamped };
}

export function validateHours(raw: unknown): ValidationResult<number> {
  return clampNumber(raw, LIMITS.MAX_HOURS_PER_WEEK);
}

export function validateKm(raw: unknown): ValidationResult<number> {
  return clampNumber(raw, LIMITS.MAX_KM_PER_WEEK);
}

export function validateFlights(raw: unknown): ValidationResult<number> {
  return clampNumber(raw, LIMITS.MAX_FLIGHTS_PER_YEAR);
}

export function validateFlightKm(raw: unknown): ValidationResult<number> {
  return clampNumber(raw, LIMITS.MAX_FLIGHT_KM);
}

export function validateKWh(raw: unknown): ValidationResult<number> {
  return clampNumber(raw, LIMITS.MAX_KWH_PER_MONTH);
}

export function validateLpgKg(raw: unknown): ValidationResult<number> {
  return clampNumber(raw, LIMITS.MAX_LPG_KG_PER_MONTH);
}

export function validateCloudGB(raw: unknown): ValidationResult<number> {
  return clampNumber(raw, LIMITS.MAX_CLOUD_GB);
}

export function validateShare(raw: unknown): ValidationResult<number> {
  if (typeof raw !== 'number' || Number.isNaN(raw) || !Number.isFinite(raw)) {
    return { valid: false, error: 'Share must be a finite number between 0 and 1' };
  }
  return { valid: true, data: Math.min(Math.max(0, raw), 1) };
}

const VALID_DIETS: DietType[] = ['high_meat', 'medium_meat', 'low_meat', 'fish', 'vegetarian', 'vegan'];
const VALID_REGIONS: Region[] = ['IN', 'US', 'UK', 'EU', 'OTHER'];
const VALID_RESOLUTIONS: Resolution[] = ['sd', 'hd', '4k'];
const VALID_CAR_TYPES: CarType[] = ['petrol', 'diesel', 'electric', 'none'];
const VALID_COOKING_FUELS: CookingFuel[] = ['electric', 'lpg', 'natural_gas', 'other'];

export function validateDietType(raw: unknown): ValidationResult<DietType> {
  if (typeof raw !== 'string' || !VALID_DIETS.includes(raw as DietType)) {
    return { valid: false, error: `Diet must be one of: ${VALID_DIETS.join(', ')}` };
  }
  return { valid: true, data: raw as DietType };
}

export function validateRegion(raw: unknown): ValidationResult<Region> {
  if (typeof raw !== 'string' || !VALID_REGIONS.includes(raw as Region)) {
    return { valid: false, error: `Region must be one of: ${VALID_REGIONS.join(', ')}` };
  }
  return { valid: true, data: raw as Region };
}

export function validateResolution(raw: unknown): ValidationResult<Resolution> {
  if (typeof raw !== 'string' || !VALID_RESOLUTIONS.includes(raw as Resolution)) {
    return { valid: false, error: `Resolution must be one of: ${VALID_RESOLUTIONS.join(', ')}` };
  }
  return { valid: true, data: raw as Resolution };
}

export function validateCarType(raw: unknown): ValidationResult<CarType> {
  if (typeof raw !== 'string' || !VALID_CAR_TYPES.includes(raw as CarType)) {
    return { valid: false, error: `Car type must be one of: ${VALID_CAR_TYPES.join(', ')}` };
  }
  return { valid: true, data: raw as CarType };
}

export function validateCookingFuel(raw: unknown): ValidationResult<CookingFuel> {
  if (typeof raw !== 'string' || !VALID_COOKING_FUELS.includes(raw as CookingFuel)) {
    return { valid: false, error: `Cooking fuel must be one of: ${VALID_COOKING_FUELS.join(', ')}` };
  }
  return { valid: true, data: raw as CookingFuel };
}
