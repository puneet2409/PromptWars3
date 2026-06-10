/**
 * Integration test for the full assessment flow. We exercise the reducer end
 * to end (no React rendering needed for the data flow), which keeps the test
 * fast and deterministic. UI rendering is covered by component tests.
 */

import { appReducer, INITIAL_STATE } from '../../context/appReducer';
import { loadHistory, saveHistory, type StorageLike } from '../../utils/tracking';

class MemoryStorage implements StorageLike {
  store = new Map<string, string>();
  async getItem(key: string) {
    return this.store.get(key) ?? null;
  }
  async setItem(key: string, value: string) {
    this.store.set(key, value);
  }
  async removeItem(key: string) {
    this.store.delete(key);
  }
}

describe('assessment flow integration', () => {
  it('completing all four assessment steps yields a valid total', () => {
    let s = INITIAL_STATE;

    // Step 1: Digital
    s = appReducer(s, {
      type: 'SET_CATEGORY_INPUT',
      category: 'digital',
      data: { streamingHoursPerWeek: 10, streamingResolution: 'hd', videoCallHoursPerWeek: 5, cameraOffShare: 0.3, cloudStorageGB: 20 },
    });
    // Step 2: Transport
    s = appReducer(s, {
      type: 'SET_CATEGORY_INPUT',
      category: 'transport',
      data: { carType: 'petrol', carKmPerWeek: 150, busKmPerWeek: 10, railKmPerWeek: 20, flightsPerYear: 2, avgFlightKm: 1500 },
    });
    // Step 3: Diet
    s = appReducer(s, { type: 'SET_CATEGORY_INPUT', category: 'diet', data: { type: 'medium_meat' } });
    // Step 4: Energy
    s = appReducer(s, {
      type: 'SET_CATEGORY_INPUT',
      category: 'energy',
      data: { region: 'IN', electricityKWhPerMonth: 250, cookingFuel: 'lpg', cookingFuelKgPerMonth: 15 },
    });

    // Calculate
    s = appReducer(s, { type: 'CALCULATE_RESULT' });

    expect(s.result).not.toBeNull();
    expect(s.result!.total).toBeGreaterThan(0);
    // Dashboard total must equal sum of categories.
    const sum = s.result!.digital + s.result!.transport + s.result!.diet + s.result!.energy;
    expect(s.result!.total).toBeCloseTo(sum, 6);
  });

  it('insights and tips are produced when result exists', () => {
    let s = appReducer(INITIAL_STATE, { type: 'CALCULATE_RESULT' });
    expect(Array.isArray(s.insights)).toBe(true);
    expect(Array.isArray(s.tips)).toBe(true);
    // Default state has petrol car + medium_meat — should generate at least one tip
    expect(s.tips.length).toBeGreaterThan(0);
    // Tips should be ranked descending
    for (let i = 1; i < s.tips.length; i++) {
      expect(s.tips[i].potentialSavingsKgPerYear).toBeLessThanOrEqual(s.tips[i - 1].potentialSavingsKgPerYear);
    }
    // void variable warning workaround
    s = s;
  });

  it('changing a category input does not affect other categories', () => {
    const s1 = appReducer(INITIAL_STATE, {
      type: 'SET_CATEGORY_INPUT',
      category: 'diet',
      data: { type: 'vegan' },
    });
    expect(s1.assessment.diet.type).toBe('vegan');
    expect(s1.assessment.transport).toEqual(INITIAL_STATE.assessment.transport);
    expect(s1.assessment.digital).toEqual(INITIAL_STATE.assessment.digital);
    expect(s1.assessment.energy).toEqual(INITIAL_STATE.assessment.energy);
  });

  it('snapshot persistence cycle: save -> serialize -> load', async () => {
    const storage = new MemoryStorage();
    let s = appReducer(INITIAL_STATE, { type: 'CALCULATE_RESULT' });
    s = appReducer(s, { type: 'SAVE_SNAPSHOT', id: 'snap_1', iso: '2026-06-11T00:00:00Z' });
    expect(s.history).toHaveLength(1);

    await saveHistory(storage, s.history);
    const loaded = await loadHistory(storage);
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe('snap_1');
    expect(loaded[0].totalKgCO2).toBeCloseTo(s.history[0].totalKgCO2, 6);
  });

  it('saving an unchanged result twice produces two history entries', () => {
    let s = appReducer(INITIAL_STATE, { type: 'CALCULATE_RESULT' });
    s = appReducer(s, { type: 'SAVE_SNAPSHOT', id: 's1', iso: '2026-06-01T00:00:00Z' });
    s = appReducer(s, { type: 'SAVE_SNAPSHOT', id: 's2', iso: '2026-06-08T00:00:00Z' });
    expect(s.history).toHaveLength(2);
    expect(s.history.map((h) => h.id).sort()).toEqual(['s1', 's2']);
  });

  it('RESET_ASSESSMENT clears result but preserves history', () => {
    let s = appReducer(INITIAL_STATE, { type: 'CALCULATE_RESULT' });
    s = appReducer(s, { type: 'SAVE_SNAPSHOT', id: 's1' });
    s = appReducer(s, { type: 'RESET_ASSESSMENT' });
    expect(s.result).toBeNull();
    expect(s.history).toHaveLength(1); // preserved
  });
});
