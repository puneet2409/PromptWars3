/**
 * Emission factors with primary source citations.
 *
 * Rule: every entry has a non-empty `sourceUrl`. A meta-test in
 * __tests__/meta/emissionFactors.test.ts enforces this.
 *
 * Where sources disagree, we use a value within the cited range and note
 * the spread in `confidence`/`note`. The UI surfaces this uncertainty.
 */

import type { CarType, CookingFuel, DietType, EmissionFactor, Region, Resolution } from '@/types';

// -----------------------------------------------------------------------------
// DIGITAL
// -----------------------------------------------------------------------------

/**
 * Video streaming, global average, full chain (device + network + data center).
 * Origin: Kamiya 2020 IEA commentary on Netflix's per-hour footprint.
 * Bitrate scaling for SD/4K follows the same methodology.
 */
export const STREAMING_FACTORS: Record<Resolution, EmissionFactor> = {
  sd: {
    value: 9,
    unit: 'g CO2/hr',
    source: 'IEA / Kamiya 2020 (bitrate scaled)',
    sourceUrl: 'https://www.iea.org/commentaries/the-carbon-footprint-of-streaming-video-fact-checking-the-headlines',
    year: 2020,
    confidence: 'medium',
    note: 'Estimates vary 5-10x across studies; depends on grid and network type.',
  },
  hd: {
    value: 36,
    unit: 'g CO2/hr',
    source: 'IEA / Kamiya 2020',
    sourceUrl: 'https://www.iea.org/commentaries/the-carbon-footprint-of-streaming-video-fact-checking-the-headlines',
    year: 2020,
    confidence: 'medium',
    note: 'Estimates vary 5-10x across studies; depends on grid and network type.',
  },
  '4k': {
    value: 72,
    unit: 'g CO2/hr',
    source: 'IEA / Kamiya 2020 (bitrate scaled)',
    sourceUrl: 'https://www.iea.org/commentaries/the-carbon-footprint-of-streaming-video-fact-checking-the-headlines',
    year: 2020,
    confidence: 'low',
    note: 'Higher resolutions have wider uncertainty.',
  },
};

/**
 * Videoconferencing — using the lower end of the Obringer et al. range as the
 * point estimate; the UI shows the full 150–1,000 range as uncertainty.
 */
export const VIDEO_CALL_FACTOR: EmissionFactor = {
  value: 150,
  unit: 'g CO2/hr',
  source: 'Obringer et al. 2021',
  sourceUrl: 'https://doi.org/10.1016/j.resconrec.2020.105389',
  year: 2021,
  confidence: 'low',
  note: 'Study reports 150-1000 g CO2/hr range. Camera off reduces ~96%; SD vs HD reduces ~86%.',
};

/** Camera-off reduction factor for video calls (Obringer et al. 2021). */
export const CAMERA_OFF_REDUCTION = 0.96;

/**
 * Cloud storage per GB-year. Order-of-magnitude estimate derived from
 * data center energy intensity in Masanet et al. 2020.
 */
export const CLOUD_STORAGE_FACTOR: EmissionFactor = {
  value: 10,
  unit: 'g CO2/GB/yr',
  source: 'Masanet et al. 2020 (Science)',
  sourceUrl: 'https://doi.org/10.1126/science.aba3758',
  year: 2020,
  confidence: 'low',
  note: 'Highly dependent on data center efficiency and grid intensity.',
};

// -----------------------------------------------------------------------------
// TRANSPORT
// -----------------------------------------------------------------------------

/**
 * Per-passenger-km transport factors. Values from publicly available UK
 * government conversion factor publications (BEIS / DESNZ annual updates).
 *
 * NOTE: Verify against the latest gov.uk spreadsheet before submission.
 */
export const TRANSPORT_FACTORS: Record<Exclude<CarType, 'none'> | 'bus' | 'rail' | 'flight', EmissionFactor> = {
  petrol: {
    value: 0.192,
    unit: 'kg CO2/km',
    source: 'UK Government GHG Conversion Factors (DESNZ)',
    sourceUrl: 'https://www.gov.uk/government/collections/government-conversion-factors-for-company-reporting',
    year: 2023,
    confidence: 'high',
    note: 'Average petrol passenger car, all engine sizes.',
  },
  diesel: {
    value: 0.171,
    unit: 'kg CO2/km',
    source: 'UK Government GHG Conversion Factors (DESNZ)',
    sourceUrl: 'https://www.gov.uk/government/collections/government-conversion-factors-for-company-reporting',
    year: 2023,
    confidence: 'high',
    note: 'Average diesel passenger car, all engine sizes.',
  },
  electric: {
    value: 0.053,
    unit: 'kg CO2/km',
    source: 'UK Government GHG Conversion Factors (DESNZ)',
    sourceUrl: 'https://www.gov.uk/government/collections/government-conversion-factors-for-company-reporting',
    year: 2023,
    confidence: 'medium',
    note: 'UK grid mix; depends heavily on local grid intensity.',
  },
  bus: {
    value: 0.089,
    unit: 'kg CO2/passenger-km',
    source: 'UK Government GHG Conversion Factors (DESNZ)',
    sourceUrl: 'https://www.gov.uk/government/collections/government-conversion-factors-for-company-reporting',
    year: 2023,
    confidence: 'high',
    note: 'Average local bus, per passenger.',
  },
  rail: {
    value: 0.041,
    unit: 'kg CO2/passenger-km',
    source: 'UK Government GHG Conversion Factors (DESNZ)',
    sourceUrl: 'https://www.gov.uk/government/collections/government-conversion-factors-for-company-reporting',
    year: 2023,
    confidence: 'high',
    note: 'National rail average per passenger.',
  },
  flight: {
    value: 0.255,
    unit: 'kg CO2/passenger-km',
    source: 'ICAO Carbon Emissions Calculator methodology',
    sourceUrl: 'https://www.icao.int/environmental-protection/CarbonOffset/Pages/default.aspx',
    year: 2022,
    confidence: 'medium',
    note: 'Domestic short-haul economy, per passenger.',
  },
};

// -----------------------------------------------------------------------------
// DIET — Scarborough et al. 2014, verified directly against the paper.
// -----------------------------------------------------------------------------

/**
 * Annual kg CO2e by self-selected diet group. The study reports kgCO2e/day:
 *   high meat 7.19, medium meat 5.63, low meat 4.67,
 *   fish 3.91, vegetarian 3.81, vegan 2.89.
 * Annualized = daily * 365.
 */
const DAILY_TO_ANNUAL = 365;

export const DIET_FACTORS: Record<DietType, EmissionFactor> = {
  high_meat: {
    value: 7.19 * DAILY_TO_ANNUAL,
    unit: 'kg CO2/yr',
    source: 'Scarborough et al. 2014',
    sourceUrl: 'https://doi.org/10.1007/s10584-014-1169-1',
    year: 2014,
    confidence: 'high',
    note: 'High meat-eater >=100 g/day. 95% CI in source.',
  },
  medium_meat: {
    value: 5.63 * DAILY_TO_ANNUAL,
    unit: 'kg CO2/yr',
    source: 'Scarborough et al. 2014',
    sourceUrl: 'https://doi.org/10.1007/s10584-014-1169-1',
    year: 2014,
    confidence: 'high',
    note: 'Medium meat-eater 50-99 g/day.',
  },
  low_meat: {
    value: 4.67 * DAILY_TO_ANNUAL,
    unit: 'kg CO2/yr',
    source: 'Scarborough et al. 2014',
    sourceUrl: 'https://doi.org/10.1007/s10584-014-1169-1',
    year: 2014,
    confidence: 'high',
    note: 'Low meat-eater <50 g/day.',
  },
  fish: {
    value: 3.91 * DAILY_TO_ANNUAL,
    unit: 'kg CO2/yr',
    source: 'Scarborough et al. 2014',
    sourceUrl: 'https://doi.org/10.1007/s10584-014-1169-1',
    year: 2014,
    confidence: 'high',
  },
  vegetarian: {
    value: 3.81 * DAILY_TO_ANNUAL,
    unit: 'kg CO2/yr',
    source: 'Scarborough et al. 2014',
    sourceUrl: 'https://doi.org/10.1007/s10584-014-1169-1',
    year: 2014,
    confidence: 'high',
  },
  vegan: {
    value: 2.89 * DAILY_TO_ANNUAL,
    unit: 'kg CO2/yr',
    source: 'Scarborough et al. 2014',
    sourceUrl: 'https://doi.org/10.1007/s10584-014-1169-1',
    year: 2014,
    confidence: 'high',
  },
};

// -----------------------------------------------------------------------------
// ENERGY
// -----------------------------------------------------------------------------

/** Grid carbon intensity by region (kg CO2 per kWh of electricity). */
export const GRID_INTENSITY: Record<Region, EmissionFactor> = {
  IN: {
    value: 0.82,
    unit: 'kg CO2/kWh',
    source: 'CEA CO2 Baseline Database',
    sourceUrl: 'https://cea.nic.in/cdm-co2-baseline-database/',
    year: 2023,
    confidence: 'high',
    note: 'India national grid average.',
  },
  US: {
    value: 0.42,
    unit: 'kg CO2/kWh',
    source: 'EPA eGRID',
    sourceUrl: 'https://www.epa.gov/egrid',
    year: 2022,
    confidence: 'high',
    note: 'US national average; varies widely by state.',
  },
  UK: {
    value: 0.21,
    unit: 'kg CO2/kWh',
    source: 'UK Government GHG Conversion Factors (DESNZ)',
    sourceUrl: 'https://www.gov.uk/government/collections/government-conversion-factors-for-company-reporting',
    year: 2023,
    confidence: 'high',
    note: 'UK grid average.',
  },
  EU: {
    value: 0.25,
    unit: 'kg CO2/kWh',
    source: 'European Environment Agency',
    sourceUrl: 'https://www.eea.europa.eu/en/analysis/indicators/greenhouse-gas-emission-intensity-of-1',
    year: 2022,
    confidence: 'medium',
    note: 'EU-27 weighted average.',
  },
  OTHER: {
    value: 0.475,
    unit: 'kg CO2/kWh',
    source: 'IEA world average',
    sourceUrl: 'https://www.iea.org/data-and-statistics/data-tools/greenhouse-gas-emissions-from-energy-data-explorer',
    year: 2022,
    confidence: 'low',
    note: 'Global average; use a specific region when known.',
  },
};

/** Cooking fuel combustion factors (per kg of fuel for LPG, per m3 for gas). */
export const COOKING_FACTORS: Record<Exclude<CookingFuel, 'electric' | 'other'>, EmissionFactor> = {
  lpg: {
    value: 2.98,
    unit: 'kg CO2/kg',
    source: 'IPCC default emission factors',
    sourceUrl: 'https://www.ipcc-nggip.iges.or.jp/public/2006gl/',
    year: 2006,
    confidence: 'high',
  },
  natural_gas: {
    value: 2.0,
    unit: 'kg CO2/m3',
    source: 'IPCC default emission factors',
    sourceUrl: 'https://www.ipcc-nggip.iges.or.jp/public/2006gl/',
    year: 2006,
    confidence: 'high',
  },
};

// -----------------------------------------------------------------------------
// COMPARISONS — values for real-world equivalences (EPA calculator).
// -----------------------------------------------------------------------------

export const COMPARISON_FACTORS = {
  /** Average annual CO2 sequestered by one urban tree (EPA equivalencies). */
  treeYearKg: 22,
  treeSource: 'EPA Greenhouse Gas Equivalencies Calculator',
  treeSourceUrl: 'https://www.epa.gov/energy/greenhouse-gas-equivalencies-calculator',

  /** Gasoline-powered passenger vehicle emissions per km (EPA calculator). */
  carKmKg: 0.404,

  /** Smartphone charged (full charge) — EPA equivalencies. */
  smartphoneChargeKg: 0.00822,
} as const;
