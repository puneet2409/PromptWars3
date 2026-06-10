import {
  makeSnapshot,
  appendSnapshot,
  sortByDateDesc,
  weekOverWeekChange,
  biggestMover,
  weekLabel,
  loadHistory,
  saveHistory,
  HISTORY_STORAGE_KEY,
  type StorageLike,
} from '../../utils/tracking';
import type { EmissionResult, WeeklySnapshot } from '../../types';
import { LIMITS } from '../../constants/limits';

function fakeResult(total: number, iso: string, breakdown?: Partial<EmissionResult>): EmissionResult {
  return {
    digital: total * 0.1,
    transport: total * 0.4,
    diet: total * 0.3,
    energy: total * 0.2,
    total,
    region: 'IN',
    computedAt: iso,
    ...breakdown,
  };
}

class MemoryStorage implements StorageLike {
  private store = new Map<string, string>();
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

describe('tracking', () => {
  it('weekLabel produces a "Week N, YYYY" string', () => {
    const label = weekLabel('2026-06-11T12:00:00Z');
    expect(label).toMatch(/^Week \d+, 2026$/);
  });

  it('weekLabel handles invalid ISO defensively', () => {
    expect(weekLabel('not-a-date')).toBe('Unknown week');
  });

  it('makeSnapshot copies breakdown from result', () => {
    const r = fakeResult(1000, '2026-06-11T00:00:00Z');
    const snap = makeSnapshot(r, 'id1');
    expect(snap.totalKgCO2).toBe(1000);
    expect(snap.breakdown.transport).toBeCloseTo(400, 4);
  });

  it('appendSnapshot prunes to MAX_SNAPSHOTS', () => {
    const history: WeeklySnapshot[] = Array.from({ length: LIMITS.MAX_SNAPSHOTS }, (_, i) => {
      const day = String(((i % 27) + 1)).padStart(2, '0');
      return makeSnapshot(fakeResult(100 + i, `2025-01-${day}T00:00:00Z`), `id${i}`);
    });
    const next = makeSnapshot(fakeResult(999, '2026-06-11T00:00:00Z'), 'newest');
    const out = appendSnapshot(history, next);
    expect(out.length).toBe(LIMITS.MAX_SNAPSHOTS);
    expect(out[0].id).toBe('newest');
  });

  it('sortByDateDesc orders most recent first', () => {
    const a = makeSnapshot(fakeResult(1, '2025-01-01T00:00:00Z'), 'a');
    const b = makeSnapshot(fakeResult(2, '2026-06-01T00:00:00Z'), 'b');
    expect(sortByDateDesc([a, b])[0].id).toBe('b');
  });

  it('weekOverWeekChange = 0 for empty or single-entry history', () => {
    expect(weekOverWeekChange([])).toBe(0);
    expect(weekOverWeekChange([makeSnapshot(fakeResult(100, '2026-01-01T00:00:00Z'), 'x')])).toBe(0);
  });

  it('weekOverWeekChange signed correctly', () => {
    const older = makeSnapshot(fakeResult(100, '2026-01-01T00:00:00Z'), 'a');
    const newer = makeSnapshot(fakeResult(80, '2026-02-01T00:00:00Z'), 'b');
    expect(weekOverWeekChange([older, newer])).toBeCloseTo(-0.2, 3);
  });

  it('biggestMover identifies the category with largest absolute delta', () => {
    const older: WeeklySnapshot = {
      id: 'a',
      timestamp: '2026-01-01T00:00:00Z',
      weekLabel: 'Week 1, 2026',
      totalKgCO2: 100,
      breakdown: { digital: 10, transport: 50, diet: 30, energy: 10 },
    };
    const newer: WeeklySnapshot = {
      id: 'b',
      timestamp: '2026-02-01T00:00:00Z',
      weekLabel: 'Week 5, 2026',
      totalKgCO2: 110,
      breakdown: { digital: 10, transport: 30, diet: 60, energy: 10 },
    };
    const mover = biggestMover([older, newer]);
    expect(mover?.category).toBe('diet');
    expect(mover?.deltaKg).toBe(30);
  });

  it('biggestMover returns null for single-entry history', () => {
    const only = makeSnapshot(fakeResult(100, '2026-01-01T00:00:00Z'), 'a');
    expect(biggestMover([only])).toBeNull();
  });

  it('saveHistory and loadHistory round-trip via storage', async () => {
    const storage = new MemoryStorage();
    const snap = makeSnapshot(fakeResult(123, '2026-01-01T00:00:00Z'), 'a');
    await saveHistory(storage, [snap]);
    const loaded = await loadHistory(storage);
    expect(loaded[0].totalKgCO2).toBe(123);
    expect(loaded[0].id).toBe('a');
  });

  it('loadHistory returns [] for empty storage', async () => {
    const storage = new MemoryStorage();
    expect(await loadHistory(storage)).toEqual([]);
  });

  it('loadHistory returns [] on corrupt JSON', async () => {
    const storage = new MemoryStorage();
    await storage.setItem(HISTORY_STORAGE_KEY, '{not json');
    expect(await loadHistory(storage)).toEqual([]);
  });
});
