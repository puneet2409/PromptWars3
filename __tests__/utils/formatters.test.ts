import { round, formatKgCO2, formatPercent, formatMultiple, safeRatio } from '../../utils/formatters';

describe('formatters', () => {
  describe('round', () => {
    it('rounds to 1 decimal by default', () => {
      expect(round(1.234)).toBe(1.2);
    });
    it('respects decimal places', () => {
      expect(round(1.2345, 2)).toBe(1.23);
    });
    it('returns 0 for non-finite input', () => {
      expect(round(NaN)).toBe(0);
      expect(round(Infinity)).toBe(0);
    });
  });

  describe('formatKgCO2', () => {
    it('uses grams below 1 kg', () => {
      expect(formatKgCO2(0.5)).toBe('500 g');
    });
    it('uses kg between 1 and 1000', () => {
      expect(formatKgCO2(15.4)).toBe('15.4 kg');
    });
    it('uses tonnes above 1000 kg', () => {
      expect(formatKgCO2(1500)).toBe('1.5 t');
    });
    it('handles 0 and negative defensively', () => {
      expect(formatKgCO2(0)).toBe('0 g');
      expect(formatKgCO2(-5)).toBe('0 kg');
    });
  });

  describe('formatPercent', () => {
    it('rounds to a whole percent', () => {
      expect(formatPercent(0.456)).toBe('46%');
    });
    it('handles 0 and NaN', () => {
      expect(formatPercent(0)).toBe('0%');
      expect(formatPercent(NaN)).toBe('0%');
    });
  });

  describe('formatMultiple', () => {
    it('shows 1 decimal under 10x', () => {
      expect(formatMultiple(3.456)).toBe('3.5x');
    });
    it('rounds to integer above 10x', () => {
      expect(formatMultiple(12.7)).toBe('13x');
    });
    it('handles 0 and negative', () => {
      expect(formatMultiple(0)).toBe('0x');
      expect(formatMultiple(-5)).toBe('0x');
    });
  });

  describe('safeRatio', () => {
    it('divides normally', () => {
      expect(safeRatio(10, 4)).toBe(2.5);
    });
    it('returns 0 for divide-by-zero', () => {
      expect(safeRatio(10, 0)).toBe(0);
    });
    it('returns 0 for NaN', () => {
      expect(safeRatio(NaN, 5)).toBe(0);
    });
  });
});
