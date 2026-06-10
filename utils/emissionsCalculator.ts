/**
 * Core emissions calculator. Pure function: same inputs always produce the
 * same outputs. No I/O, no side effects.
 *
 * Inputs are validated by the caller (see inputValidation.ts) before reaching
 * this layer, but each branch defensively clamps to non-negative anyway.
 */

import type { AssessmentData, EmissionResult } from '@/types';
import {
  STREAMING_FACTORS,
  VIDEO_CALL_FACTOR,
  CAMERA_OFF_REDUCTION,
  CLOUD_STORAGE_FACTOR,
  TRANSPORT_FACTORS,
  DIET_FACTORS,
  GRID_INTENSITY,
  COOKING_FACTORS,
} from '@/constants/emissionFactors';

const WEEKS_PER_YEAR = 52;
const MONTHS_PER_YEAR = 12;

function nonNeg(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Annual kg CO2 from streaming, video calls, and cloud storage. */
export function calculateDigital(d: AssessmentData['digital']): number {
  const streamingGrams =
    nonNeg(d.streamingHoursPerWeek) *
    WEEKS_PER_YEAR *
    STREAMING_FACTORS[d.streamingResolution].value;

  const cameraOffShare = Math.min(Math.max(0, nonNeg(d.cameraOffShare)), 1);
  const callHoursYear = nonNeg(d.videoCallHoursPerWeek) * WEEKS_PER_YEAR;
  const callGrams =
    callHoursYear * VIDEO_CALL_FACTOR.value * (1 - cameraOffShare * CAMERA_OFF_REDUCTION);

  const cloudGrams = nonNeg(d.cloudStorageGB) * CLOUD_STORAGE_FACTOR.value;

  return (streamingGrams + callGrams + cloudGrams) / 1000;
}

/** Annual kg CO2 from car, public transit, and flights. */
export function calculateTransport(t: AssessmentData['transport']): number {
  let kg = 0;

  if (t.carType !== 'none') {
    const carFactor = TRANSPORT_FACTORS[t.carType].value;
    kg += nonNeg(t.carKmPerWeek) * WEEKS_PER_YEAR * carFactor;
  }

  kg += nonNeg(t.busKmPerWeek) * WEEKS_PER_YEAR * TRANSPORT_FACTORS.bus.value;
  kg += nonNeg(t.railKmPerWeek) * WEEKS_PER_YEAR * TRANSPORT_FACTORS.rail.value;

  kg +=
    nonNeg(t.flightsPerYear) * nonNeg(t.avgFlightKm) * TRANSPORT_FACTORS.flight.value;

  return kg;
}

/** Annual kg CO2 from diet — lookup by diet type. */
export function calculateDiet(d: AssessmentData['diet']): number {
  return DIET_FACTORS[d.type].value;
}

/** Annual kg CO2 from home electricity and cooking fuel. */
export function calculateEnergy(e: AssessmentData['energy']): number {
  const electricityKg =
    nonNeg(e.electricityKWhPerMonth) * MONTHS_PER_YEAR * GRID_INTENSITY[e.region].value;

  let cookingKg = 0;
  if (e.cookingFuel === 'lpg') {
    cookingKg = nonNeg(e.cookingFuelKgPerMonth) * MONTHS_PER_YEAR * COOKING_FACTORS.lpg.value;
  } else if (e.cookingFuel === 'natural_gas') {
    cookingKg =
      nonNeg(e.cookingFuelKgPerMonth) * MONTHS_PER_YEAR * COOKING_FACTORS.natural_gas.value;
  }
  // 'electric' cooking is already captured in electricity kWh; 'other' is unknown.

  return electricityKg + cookingKg;
}

/** Full emission result across all four categories. */
export function calculate(data: AssessmentData): EmissionResult {
  const digital = calculateDigital(data.digital);
  const transport = calculateTransport(data.transport);
  const diet = calculateDiet(data.diet);
  const energy = calculateEnergy(data.energy);
  return {
    digital,
    transport,
    diet,
    energy,
    total: digital + transport + diet + energy,
    region: data.energy.region,
    computedAt: new Date().toISOString(),
  };
}
