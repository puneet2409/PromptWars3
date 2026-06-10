import { appReducer, INITIAL_STATE, type AppAction } from '../../context/appReducer';

describe('appReducer', () => {
  it('SET_CATEGORY_INPUT merges category data shallowly', () => {
    const next = appReducer(INITIAL_STATE, {
      type: 'SET_CATEGORY_INPUT',
      category: 'digital',
      data: { streamingHoursPerWeek: 20 },
    });
    expect(next.assessment.digital.streamingHoursPerWeek).toBe(20);
    expect(next.assessment.digital.streamingResolution).toBe(INITIAL_STATE.assessment.digital.streamingResolution);
  });

  it('CALCULATE_RESULT populates result, insights, and tips', () => {
    const next = appReducer(INITIAL_STATE, { type: 'CALCULATE_RESULT' });
    expect(next.result).not.toBeNull();
    expect(next.result?.total).toBeGreaterThan(0);
    expect(Array.isArray(next.insights)).toBe(true);
    expect(Array.isArray(next.tips)).toBe(true);
  });

  it('SAVE_SNAPSHOT is a no-op when result is null', () => {
    const next = appReducer(INITIAL_STATE, { type: 'SAVE_SNAPSHOT', id: 'x' });
    expect(next.history).toEqual([]);
  });

  it('SAVE_SNAPSHOT appends to history when result exists', () => {
    const withResult = appReducer(INITIAL_STATE, { type: 'CALCULATE_RESULT' });
    const next = appReducer(withResult, { type: 'SAVE_SNAPSHOT', id: 'snap1', iso: '2026-06-11T00:00:00Z' });
    expect(next.history).toHaveLength(1);
    expect(next.history[0].id).toBe('snap1');
  });

  it('LOAD_HISTORY replaces history', () => {
    const next = appReducer(INITIAL_STATE, {
      type: 'LOAD_HISTORY',
      history: [
        {
          id: 'h1',
          timestamp: '2026-01-01T00:00:00Z',
          weekLabel: 'Week 1, 2026',
          totalKgCO2: 100,
          breakdown: { digital: 10, transport: 40, diet: 30, energy: 20 },
        },
      ],
    });
    expect(next.history).toHaveLength(1);
  });

  it('SET_PREFERENCES merges partial preferences', () => {
    const next = appReducer(INITIAL_STATE, { type: 'SET_PREFERENCES', prefs: { region: 'US' } });
    expect(next.preferences.region).toBe('US');
    expect(next.preferences.units).toBe(INITIAL_STATE.preferences.units);
  });

  it('RESET_ASSESSMENT clears result/insights/tips', () => {
    const withResult = appReducer(INITIAL_STATE, { type: 'CALCULATE_RESULT' });
    const reset = appReducer(withResult, { type: 'RESET_ASSESSMENT' });
    expect(reset.result).toBeNull();
    expect(reset.insights).toEqual([]);
    expect(reset.tips).toEqual([]);
  });

  it('returns same state for unknown action types', () => {
    const unknown = { type: 'UNKNOWN' } as unknown as AppAction;
    expect(appReducer(INITIAL_STATE, unknown)).toBe(INITIAL_STATE);
  });
});
