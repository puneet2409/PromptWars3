/**
 * Numeric limits used by input validation and rolling-window storage.
 * No magic numbers anywhere else in the codebase.
 */

export const LIMITS = {
  MAX_HOURS_PER_WEEK: 168, // 24 * 7
  MAX_KM_PER_WEEK: 5000,
  MAX_FLIGHTS_PER_YEAR: 200,
  MAX_FLIGHT_KM: 20000,
  MAX_KWH_PER_MONTH: 10000,
  MAX_LPG_KG_PER_MONTH: 100,
  MAX_CLOUD_GB: 100000,
  MAX_SNAPSHOTS: 52, // rolling 1-year window
  MIN_VALUE: 0,
} as const;
