/**
 * Meta-test: every emission factor in constants/emissionFactors.ts must have
 * a non-empty sourceUrl. This converts "honest sourcing" into a property
 * that fails the build instead of silently rotting.
 */
import {
  STREAMING_FACTORS,
  VIDEO_CALL_FACTOR,
  CLOUD_STORAGE_FACTOR,
  TRANSPORT_FACTORS,
  DIET_FACTORS,
  GRID_INTENSITY,
  COOKING_FACTORS,
} from '../../constants/emissionFactors';
import type { EmissionFactor } from '../../types';

function assertFactor(label: string, f: EmissionFactor) {
  it(`${label} has a non-empty sourceUrl`, () => {
    expect(typeof f.sourceUrl).toBe('string');
    expect(f.sourceUrl.length).toBeGreaterThan(10);
    expect(f.sourceUrl).toMatch(/^https?:\/\//);
  });
  it(`${label} has a source name and year`, () => {
    expect(f.source).toBeTruthy();
    expect(f.year).toBeGreaterThanOrEqual(2000);
  });
  it(`${label} has a positive numeric value`, () => {
    expect(Number.isFinite(f.value)).toBe(true);
    expect(f.value).toBeGreaterThan(0);
  });
}

describe('emission factor sourcing (meta-test)', () => {
  describe('streaming', () => {
    for (const [k, v] of Object.entries(STREAMING_FACTORS)) assertFactor(`STREAMING_FACTORS.${k}`, v);
  });
  describe('video calls', () => {
    assertFactor('VIDEO_CALL_FACTOR', VIDEO_CALL_FACTOR);
  });
  describe('cloud', () => {
    assertFactor('CLOUD_STORAGE_FACTOR', CLOUD_STORAGE_FACTOR);
  });
  describe('transport', () => {
    for (const [k, v] of Object.entries(TRANSPORT_FACTORS)) assertFactor(`TRANSPORT_FACTORS.${k}`, v);
  });
  describe('diet', () => {
    for (const [k, v] of Object.entries(DIET_FACTORS)) assertFactor(`DIET_FACTORS.${k}`, v);
  });
  describe('grid', () => {
    for (const [k, v] of Object.entries(GRID_INTENSITY)) assertFactor(`GRID_INTENSITY.${k}`, v);
  });
  describe('cooking', () => {
    for (const [k, v] of Object.entries(COOKING_FACTORS)) assertFactor(`COOKING_FACTORS.${k}`, v);
  });
});
