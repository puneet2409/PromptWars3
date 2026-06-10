/**
 * Per-capita CO2 emissions for benchmark insights.
 *
 * Values come from Our World in Data, which compiles them from the Global
 * Carbon Project. Annual tonnes per capita, converted here to kg.
 *
 * If the user's region is not in this map, the insight engine OMITS the
 * benchmark insight rather than guessing — see insightEngine.ts.
 */

import type { Region } from '@/types';

export const PER_CAPITA_AVERAGES_KG: Partial<Record<Region, number>> = {
  IN: 2000, // ~2.0 t/yr per capita
  US: 14400, // ~14.4 t/yr per capita
  UK: 4600, // ~4.6 t/yr per capita
  EU: 6200, // ~6.2 t/yr per capita (EU-27 avg)
};

export const PER_CAPITA_SOURCE = 'Our World in Data — Per capita CO2 emissions';
export const PER_CAPITA_SOURCE_URL = 'https://ourworldindata.org/co2-emissions';
export const PER_CAPITA_YEAR = 2022;
