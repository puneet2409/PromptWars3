/**
 * Tracking — weekly snapshot history. Pure operations on arrays live here;
 * the AsyncStorage adapter is isolated at the bottom so the pure logic can
 * be unit-tested without a storage layer.
 */

import type { EmissionResult, WeeklySnapshot } from '@/types';
import { LIMITS } from '@/constants/limits';

const STORAGE_KEY = '@shadow/history/v1';

/** Build a label like "Week 24, 2026" from an ISO timestamp. */
export function weekLabel(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Unknown week';
  const start = new Date(d.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((d.getTime() - start.getTime()) / 86_400_000) + 1;
  const week = Math.ceil(dayOfYear / 7);
  return `Week ${week}, ${d.getFullYear()}`;
}

/** Create a snapshot from a calculation result (pure). */
export function makeSnapshot(result: EmissionResult, id: string, iso?: string): WeeklySnapshot {
  const timestamp = iso ?? result.computedAt ?? new Date().toISOString();
  return {
    id,
    timestamp,
    weekLabel: weekLabel(timestamp),
    totalKgCO2: result.total,
    breakdown: {
      digital: result.digital,
      transport: result.transport,
      diet: result.diet,
      energy: result.energy,
    },
  };
}

/** Append a snapshot to history with rolling-window pruning (pure). */
export function appendSnapshot(history: WeeklySnapshot[], next: WeeklySnapshot): WeeklySnapshot[] {
  const combined = [...history, next].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  return combined.slice(0, LIMITS.MAX_SNAPSHOTS);
}

/** Sort history by date descending (most recent first). */
export function sortByDateDesc(history: WeeklySnapshot[]): WeeklySnapshot[] {
  return [...history].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

/** Week-over-week percentage change, signed. Returns 0 on empty/single. */
export function weekOverWeekChange(history: WeeklySnapshot[]): number {
  const sorted = sortByDateDesc(history);
  if (sorted.length < 2) return 0;
  const latest = sorted[0].totalKgCO2;
  const prev = sorted[1].totalKgCO2;
  if (prev === 0) return 0;
  return (latest - prev) / prev;
}

/** Identify which category drove the most change between latest and previous. */
export function biggestMover(history: WeeklySnapshot[]): {
  category: keyof WeeklySnapshot['breakdown'];
  deltaKg: number;
} | null {
  const sorted = sortByDateDesc(history);
  if (sorted.length < 2) return null;
  const latest = sorted[0].breakdown;
  const prev = sorted[1].breakdown;
  const cats: Array<keyof WeeklySnapshot['breakdown']> = ['digital', 'transport', 'diet', 'energy'];
  let best: { category: keyof WeeklySnapshot['breakdown']; deltaKg: number } | null = null;
  for (const c of cats) {
    const delta = latest[c] - prev[c];
    if (best === null || Math.abs(delta) > Math.abs(best.deltaKg)) {
      best = { category: c, deltaKg: delta };
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// Storage adapter — isolated so unit tests can import pure functions above
// without dragging AsyncStorage into the test environment.
// ---------------------------------------------------------------------------

/**
 * Minimal interface so we can swap AsyncStorage with an in-memory mock in
 * tests, and avoid importing react-native into the logic-project tests.
 */
export interface StorageLike {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

export async function loadHistory(storage: StorageLike): Promise<WeeklySnapshot[]> {
  try {
    const raw = await storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sortByDateDesc(parsed as WeeklySnapshot[]);
  } catch {
    return [];
  }
}

export async function saveHistory(
  storage: StorageLike,
  history: WeeklySnapshot[]
): Promise<void> {
  const trimmed = history.slice(0, LIMITS.MAX_SNAPSHOTS);
  await storage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
}

export const HISTORY_STORAGE_KEY = STORAGE_KEY;
