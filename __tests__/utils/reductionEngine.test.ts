import { generateTips } from '../../utils/reductionEngine';
import type { AssessmentData } from '../../types';

function data(overrides: {
  digital?: Partial<AssessmentData['digital']>;
  transport?: Partial<AssessmentData['transport']>;
  diet?: Partial<AssessmentData['diet']>;
  energy?: Partial<AssessmentData['energy']>;
}): AssessmentData {
  return {
    digital: {
      streamingHoursPerWeek: 0,
      streamingResolution: 'hd',
      videoCallHoursPerWeek: 0,
      cameraOffShare: 0,
      cloudStorageGB: 0,
      ...overrides.digital,
    },
    transport: {
      carType: 'none',
      carKmPerWeek: 0,
      busKmPerWeek: 0,
      railKmPerWeek: 0,
      flightsPerYear: 0,
      avgFlightKm: 0,
      ...overrides.transport,
    },
    diet: { type: 'vegan', ...overrides.diet },
    energy: {
      region: 'IN',
      electricityKWhPerMonth: 0,
      cookingFuel: 'electric',
      cookingFuelKgPerMonth: 0,
      ...overrides.energy,
    },
  };
}

describe('reductionEngine', () => {
  it('returns stream-SD tip when user streams HD heavily', () => {
    const tips = generateTips(data({ digital: { streamingHoursPerWeek: 20, streamingResolution: 'hd' } }));
    expect(tips.some((t) => t.id === 'stream-sd')).toBe(true);
  });

  it('does NOT return stream-SD tip when user already streams in SD', () => {
    const tips = generateTips(data({ digital: { streamingHoursPerWeek: 20, streamingResolution: 'sd' } }));
    expect(tips.some((t) => t.id === 'stream-sd')).toBe(false);
  });

  it('returns transit tip for heavy car users', () => {
    const tips = generateTips(data({ transport: { carType: 'petrol', carKmPerWeek: 200 } }));
    expect(tips.some((t) => t.id === 'transit-once')).toBe(true);
  });

  it('does NOT return transit tip for non-drivers', () => {
    const tips = generateTips(data({ transport: { carType: 'none' } }));
    expect(tips.some((t) => t.id === 'transit-once')).toBe(false);
  });

  it('NEVER returns diet tips for vegans', () => {
    const tips = generateTips(data({ diet: { type: 'vegan' } }));
    expect(tips.some((t) => t.category === 'diet')).toBe(false);
  });

  it('returns meat-free-day tip for high meat eaters', () => {
    const tips = generateTips(data({ diet: { type: 'high_meat' } }));
    expect(tips.some((t) => t.id === 'meat-free-day')).toBe(true);
  });

  it('returns at most 5 tips', () => {
    const tips = generateTips(
      data({
        digital: { streamingHoursPerWeek: 20, streamingResolution: '4k', videoCallHoursPerWeek: 10, cameraOffShare: 0 },
        transport: { carType: 'petrol', carKmPerWeek: 300, flightsPerYear: 5, avgFlightKm: 2000 },
        diet: { type: 'high_meat' },
        energy: { region: 'IN', electricityKWhPerMonth: 500, cookingFuel: 'lpg', cookingFuelKgPerMonth: 15 },
      })
    );
    expect(tips.length).toBeLessThanOrEqual(5);
  });

  it('ranks tips by savings descending', () => {
    const tips = generateTips(
      data({
        transport: { carType: 'petrol', carKmPerWeek: 300, flightsPerYear: 3, avgFlightKm: 2000 },
        diet: { type: 'high_meat' },
      })
    );
    for (let i = 1; i < tips.length; i++) {
      expect(tips[i].potentialSavingsKgPerYear).toBeLessThanOrEqual(tips[i - 1].potentialSavingsKgPerYear);
    }
  });

  it('computes savings using user actual inputs (heavy streamer saves more)', () => {
    const light = generateTips(data({ digital: { streamingHoursPerWeek: 5, streamingResolution: 'hd' } })).find(
      (t) => t.id === 'stream-sd'
    );
    const heavy = generateTips(data({ digital: { streamingHoursPerWeek: 30, streamingResolution: 'hd' } })).find(
      (t) => t.id === 'stream-sd'
    );
    expect(heavy?.potentialSavingsKgPerYear).toBeGreaterThan(light?.potentialSavingsKgPerYear ?? 0);
  });
});
