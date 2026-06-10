import {
  validateHours,
  validateKm,
  validateFlights,
  validateShare,
  validateDietType,
  validateRegion,
  validateResolution,
  validateCarType,
  validateCookingFuel,
} from '../../utils/inputValidation';
import { LIMITS } from '../../constants/limits';

describe('inputValidation', () => {
  describe('numeric validators', () => {
    it('clamps negatives to zero', () => {
      expect(validateHours(-5)).toEqual({ valid: true, data: 0 });
    });

    it('clamps over-max to the limit', () => {
      const result = validateHours(500);
      expect(result).toEqual({ valid: true, data: LIMITS.MAX_HOURS_PER_WEEK });
    });

    it('accepts decimals in range', () => {
      expect(validateHours(2.5)).toEqual({ valid: true, data: 2.5 });
    });

    it('rejects NaN', () => {
      const r = validateHours(NaN);
      expect(r.valid).toBe(false);
    });

    it('rejects non-numeric input', () => {
      const r = validateHours('5' as unknown);
      expect(r.valid).toBe(false);
      expect(r.valid === false && r.error).toBeTruthy();
    });

    it('rejects Infinity', () => {
      expect(validateKm(Infinity).valid).toBe(false);
    });

    it('validates flights within range', () => {
      expect(validateFlights(3)).toEqual({ valid: true, data: 3 });
    });

    it('clamps share to 0–1 range', () => {
      expect(validateShare(1.5)).toEqual({ valid: true, data: 1 });
      expect(validateShare(-0.2)).toEqual({ valid: true, data: 0 });
      expect(validateShare(0.45)).toEqual({ valid: true, data: 0.45 });
    });
  });

  describe('enum validators', () => {
    it('accepts known diet types', () => {
      expect(validateDietType('vegan').valid).toBe(true);
    });
    it('rejects unknown diet types', () => {
      expect(validateDietType('carnivore').valid).toBe(false);
    });
    it('accepts known regions', () => {
      expect(validateRegion('IN').valid).toBe(true);
    });
    it('rejects unknown regions', () => {
      expect(validateRegion('ZZ').valid).toBe(false);
    });
    it('accepts known resolutions', () => {
      expect(validateResolution('4k').valid).toBe(true);
    });
    it('accepts known car types including none', () => {
      expect(validateCarType('none').valid).toBe(true);
      expect(validateCarType('electric').valid).toBe(true);
    });
    it('accepts known cooking fuels', () => {
      expect(validateCookingFuel('lpg').valid).toBe(true);
      expect(validateCookingFuel('electric').valid).toBe(true);
    });
  });

  it('never throws on adversarial input', () => {
    expect(() => validateHours({})).not.toThrow();
    expect(() => validateDietType(null)).not.toThrow();
    expect(() => validateShare(undefined)).not.toThrow();
  });
});
