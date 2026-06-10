import { asCarKm, asTreeYears, asSmartphoneCharges, pickBestComparison, allComparisons } from '../../utils/comparisons';

describe('comparisons', () => {
  it('converts kg to car km using EPA factor (~0.404)', () => {
    const r = asCarKm(40.4);
    expect(r.value).toBe(100); // 40.4 / 0.404 = 100
    expect(r.unit).toBe('km');
    expect(r.icon).toBe('🚗');
  });

  it('converts kg to tree-years (22 kg/tree/yr)', () => {
    const r = asTreeYears(220);
    expect(r.value).toBe(10);
    expect(r.unit).toBe('trees');
  });

  it('converts kg to smartphone charges', () => {
    const r = asSmartphoneCharges(0.822);
    // 0.822 / 0.00822 = 100
    expect(r.value).toBe(100);
  });

  it('pickBestComparison uses charges for tiny values', () => {
    expect(pickBestComparison(0.1).unit).toBe('charges');
  });

  it('pickBestComparison uses car km for moderate values', () => {
    expect(pickBestComparison(20).unit).toBe('km');
  });

  it('pickBestComparison uses trees for large values', () => {
    expect(pickBestComparison(500).unit).toBe('trees');
  });

  it('handles 0 and negative defensively', () => {
    expect(asCarKm(0).value).toBe(0);
    expect(asCarKm(-5).value).toBe(0);
  });

  it('allComparisons returns all three', () => {
    const r = allComparisons(100);
    expect(r).toHaveLength(3);
    expect(r.map((c) => c.unit)).toEqual(['km', 'trees', 'charges']);
  });
});
