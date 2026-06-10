import { generateInsights, findDominantCategory } from '../../utils/insightEngine';
import type { EmissionResult } from '../../types';

function result(partial: Partial<EmissionResult>): EmissionResult {
  const base: EmissionResult = {
    digital: 0,
    transport: 0,
    diet: 0,
    energy: 0,
    total: 0,
    region: 'IN',
    computedAt: new Date().toISOString(),
  };
  const merged = { ...base, ...partial };
  merged.total = merged.digital + merged.transport + merged.diet + merged.energy;
  return merged;
}

describe('insightEngine', () => {
  it('surfaces surprise insight when transport dwarfs digital', () => {
    const insights = generateInsights(result({ digital: 10, transport: 500, diet: 100, energy: 100 }));
    expect(insights.some((i) => i.type === 'surprise')).toBe(true);
  });

  it('does NOT surface transport surprise when digital is zero', () => {
    const insights = generateInsights(result({ digital: 0, transport: 500 }));
    const surprise = insights.find((i) => i.id === 'transport-vs-digital');
    expect(surprise).toBeUndefined();
  });

  it('returns at most 3 insights', () => {
    const insights = generateInsights(result({ digital: 10, transport: 500, diet: 5000, energy: 10000 }));
    expect(insights.length).toBeLessThanOrEqual(3);
  });

  it('finds the dominant category', () => {
    const dom = findDominantCategory(result({ digital: 100, transport: 500, diet: 200, energy: 50 }));
    expect(dom.category).toBe('transport');
    expect(dom.share).toBeCloseTo(500 / 850, 3);
  });

  it('positive benchmark insight when well below average (IN avg = 2000)', () => {
    const insights = generateInsights(result({ digital: 50, transport: 100, diet: 1000, energy: 100, region: 'IN' }));
    expect(insights.some((i) => i.type === 'positive')).toBe(true);
  });

  it('high benchmark when well above average', () => {
    const insights = generateInsights(result({ digital: 100, transport: 5000, diet: 5000, energy: 5000, region: 'IN' }));
    expect(insights.some((i) => i.id === 'benchmark-high')).toBe(true);
  });

  it('OMITS benchmark insight when region has no average data', () => {
    const insights = generateInsights(result({ digital: 100, transport: 100, diet: 1000, energy: 100, region: 'OTHER' }));
    expect(insights.some((i) => i.id?.startsWith('benchmark') || i.type === 'positive')).toBe(false);
  });

  it('produces no insights for an all-zero result', () => {
    const insights = generateInsights(result({ region: 'OTHER' }));
    expect(insights).toEqual([]);
  });

  it('focus insight names a category with share over 25%', () => {
    const insights = generateInsights(result({ digital: 100, transport: 100, diet: 800, energy: 100, region: 'OTHER' }));
    const focus = insights.find((i) => i.type === 'focus');
    expect(focus).toBeDefined();
    expect(focus?.text.toLowerCase()).toContain('diet');
  });
});
