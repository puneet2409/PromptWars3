import {
  calculate,
  calculateDigital,
  calculateTransport,
  calculateDiet,
  calculateEnergy,
} from '../../utils/emissionsCalculator';
import { DIET_FACTORS, STREAMING_FACTORS } from '../../constants/emissionFactors';
import type { AssessmentData } from '../../types';

const baseline: AssessmentData = {
  digital: {
    streamingHoursPerWeek: 0,
    streamingResolution: 'hd',
    videoCallHoursPerWeek: 0,
    cameraOffShare: 0,
    cloudStorageGB: 0,
  },
  transport: {
    carType: 'none',
    carKmPerWeek: 0,
    busKmPerWeek: 0,
    railKmPerWeek: 0,
    flightsPerYear: 0,
    avgFlightKm: 0,
  },
  diet: { type: 'vegan' },
  energy: {
    region: 'IN',
    electricityKWhPerMonth: 0,
    cookingFuel: 'electric',
    cookingFuelKgPerMonth: 0,
  },
};

describe('emissionsCalculator', () => {
  it('returns ~1.87 kg/yr for 1 hr/week Netflix HD streaming', () => {
    const d = { ...baseline.digital, streamingHoursPerWeek: 1, streamingResolution: 'hd' as const };
    // 36 g/hr * 52 weeks = 1872 g = 1.872 kg
    expect(calculateDigital(d)).toBeCloseTo(1.872, 2);
  });

  it('scales linearly with streaming hours', () => {
    const oneHour = calculateDigital({
      ...baseline.digital,
      streamingHoursPerWeek: 1,
      streamingResolution: 'hd',
    });
    const tenHours = calculateDigital({
      ...baseline.digital,
      streamingHoursPerWeek: 10,
      streamingResolution: 'hd',
    });
    expect(tenHours).toBeCloseTo(oneHour * 10, 4);
  });

  it('SD streaming has lower footprint than HD', () => {
    const sd = calculateDigital({ ...baseline.digital, streamingHoursPerWeek: 5, streamingResolution: 'sd' });
    const hd = calculateDigital({ ...baseline.digital, streamingHoursPerWeek: 5, streamingResolution: 'hd' });
    expect(sd).toBeLessThan(hd);
    // SD should be roughly 1/4 of HD (9 vs 36 g/hr)
    expect(sd / hd).toBeCloseTo(STREAMING_FACTORS.sd.value / STREAMING_FACTORS.hd.value, 3);
  });

  it('camera-off reduces video call emissions', () => {
    const cameraOn = calculateDigital({
      ...baseline.digital,
      videoCallHoursPerWeek: 5,
      cameraOffShare: 0,
    });
    const cameraOff = calculateDigital({
      ...baseline.digital,
      videoCallHoursPerWeek: 5,
      cameraOffShare: 1,
    });
    expect(cameraOff).toBeLessThan(cameraOn);
    expect(cameraOff / cameraOn).toBeLessThan(0.1); // ~96% reduction
  });

  it('returns 0 emissions for all-zero baseline', () => {
    const r = calculate(baseline);
    // Diet baseline is vegan = nonzero; everything else is zero.
    expect(r.digital).toBe(0);
    expect(r.transport).toBe(0);
    expect(r.energy).toBe(0);
    expect(r.diet).toBeGreaterThan(0); // vegan still emits
  });

  it('clamps negative inputs to zero', () => {
    const d = { ...baseline.digital, streamingHoursPerWeek: -10 };
    expect(calculateDigital(d)).toBe(0);
  });

  it('handles very large input without overflow', () => {
    const d = { ...baseline.digital, streamingHoursPerWeek: 168 };
    const result = calculateDigital(d);
    expect(Number.isFinite(result)).toBe(true);
    expect(result).toBeGreaterThan(0);
  });

  it('transport: car + bus + rail + flights aggregate correctly', () => {
    const r = calculateTransport({
      carType: 'petrol',
      carKmPerWeek: 100,
      busKmPerWeek: 50,
      railKmPerWeek: 20,
      flightsPerYear: 2,
      avgFlightKm: 1000,
    });
    // 100*52*0.192 + 50*52*0.089 + 20*52*0.041 + 2*1000*0.255
    // = 998.4 + 231.4 + 42.64 + 510 ≈ 1782.44
    expect(r).toBeCloseTo(1782.44, 0);
  });

  it('transport: carType "none" excludes car kilometers', () => {
    const withCar = calculateTransport({
      carType: 'petrol',
      carKmPerWeek: 100,
      busKmPerWeek: 0,
      railKmPerWeek: 0,
      flightsPerYear: 0,
      avgFlightKm: 0,
    });
    const noCar = calculateTransport({
      carType: 'none',
      carKmPerWeek: 100,
      busKmPerWeek: 0,
      railKmPerWeek: 0,
      flightsPerYear: 0,
      avgFlightKm: 0,
    });
    expect(noCar).toBe(0);
    expect(withCar).toBeGreaterThan(0);
  });

  it('diet uses the Scarborough value for high meat', () => {
    expect(calculateDiet({ type: 'high_meat' })).toBeCloseTo(DIET_FACTORS.high_meat.value, 4);
  });

  it('diet ranking matches the source ordering', () => {
    // high > medium > low > fish > vegetarian > vegan
    expect(calculateDiet({ type: 'high_meat' })).toBeGreaterThan(calculateDiet({ type: 'medium_meat' }));
    expect(calculateDiet({ type: 'medium_meat' })).toBeGreaterThan(calculateDiet({ type: 'low_meat' }));
    expect(calculateDiet({ type: 'low_meat' })).toBeGreaterThan(calculateDiet({ type: 'fish' }));
    expect(calculateDiet({ type: 'vegetarian' })).toBeGreaterThan(calculateDiet({ type: 'vegan' }));
  });

  it('energy: India grid factor (0.82) applied correctly', () => {
    // 200 kWh/month * 12 months * 0.82 = 1968 kg
    const r = calculateEnergy({
      region: 'IN',
      electricityKWhPerMonth: 200,
      cookingFuel: 'electric',
      cookingFuelKgPerMonth: 0,
    });
    expect(r).toBeCloseTo(1968, 0);
  });

  it('energy: LPG cooking adds correctly', () => {
    const electric = calculateEnergy({
      region: 'IN',
      electricityKWhPerMonth: 100,
      cookingFuel: 'electric',
      cookingFuelKgPerMonth: 0,
    });
    const lpg = calculateEnergy({
      region: 'IN',
      electricityKWhPerMonth: 100,
      cookingFuel: 'lpg',
      cookingFuelKgPerMonth: 10,
    });
    // LPG adds 10 * 12 * 2.98 = 357.6 kg
    expect(lpg - electric).toBeCloseTo(357.6, 0);
  });

  it('full calculate returns total = sum of categories', () => {
    const r = calculate(baseline);
    expect(r.total).toBeCloseTo(r.digital + r.transport + r.diet + r.energy, 6);
  });

  it('full calculate includes region and ISO timestamp', () => {
    const r = calculate(baseline);
    expect(r.region).toBe('IN');
    expect(() => new Date(r.computedAt)).not.toThrow();
    expect(Number.isNaN(new Date(r.computedAt).getTime())).toBe(false);
  });
});
