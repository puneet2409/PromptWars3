/**
 * Insight engine — turns an EmissionResult into 0-3 contextual insights
 * that adapt to the user's specific numbers. This is what makes the app
 * an "assistant" rather than a calculator.
 *
 * Design rule: if a piece of data is not available (e.g., no per-capita
 * average for the user's region), the corresponding insight is OMITTED.
 * We do not fabricate benchmarks.
 */

import type { Category, EmissionResult, Insight } from '@/types';
import { PER_CAPITA_AVERAGES_KG } from '@/constants/averages';
import { formatMultiple, formatPercent, safeRatio } from './formatters';

const MAX_INSIGHTS = 3;

interface CategoryShare {
  category: Category;
  label: string;
  value: number;
  share: number;
}

function categoryLabel(c: Category): string {
  switch (c) {
    case 'digital':
      return 'Digital';
    case 'transport':
      return 'Transport';
    case 'diet':
      return 'Diet';
    case 'energy':
      return 'Home energy';
  }
}

export function findDominantCategory(result: EmissionResult): CategoryShare {
  const items: CategoryShare[] = (['digital', 'transport', 'diet', 'energy'] as Category[]).map(
    (c) => ({
      category: c,
      label: categoryLabel(c),
      value: result[c],
      share: safeRatio(result[c], result.total),
    })
  );
  return items.reduce((a, b) => (b.value > a.value ? b : a));
}

/** Build the cross-category "surprise" insight if one category dwarfs another. */
function buildSurpriseInsight(result: EmissionResult): Insight | null {
  const { digital, transport, diet, energy } = result;
  // Transport vs digital (commute revelation)
  if (digital > 0 && transport > digital * 10) {
    return {
      id: 'transport-vs-digital',
      type: 'surprise',
      icon: '🤯',
      text: `Your transport produces ${formatMultiple(safeRatio(transport, digital))} more CO2 than all your streaming and video calls combined.`,
    };
  }
  // Diet vs digital (food revelation)
  if (digital > 0 && diet > digital * 20) {
    return {
      id: 'diet-vs-digital',
      type: 'surprise',
      icon: '🍽️',
      text: `Your diet contributes ${formatMultiple(safeRatio(diet, digital))} more CO2 than your entire digital life.`,
    };
  }
  // Energy vs everything else
  if (energy > digital + transport + diet) {
    return {
      id: 'energy-dominant',
      type: 'surprise',
      icon: '⚡',
      text: 'Your home energy use is larger than digital, transport, and diet combined.',
    };
  }
  return null;
}

/** Build the benchmark insight if we have a per-capita average for this region. */
function buildBenchmarkInsight(result: EmissionResult): Insight | null {
  const avg = PER_CAPITA_AVERAGES_KG[result.region];
  if (avg === undefined) return null; // No data → omit, do not guess.

  const ratio = safeRatio(result.total, avg);
  if (ratio < 0.7) {
    return {
      id: 'benchmark-low',
      type: 'positive',
      icon: '🌱',
      text: `You are ${formatPercent(1 - ratio)} below the per-capita average for your region.`,
    };
  }
  if (ratio > 1.3) {
    return {
      id: 'benchmark-high',
      type: 'benchmark',
      icon: '📈',
      text: `Your footprint is ${formatPercent(ratio - 1)} above the per-capita average for your region.`,
    };
  }
  return {
    id: 'benchmark-on-par',
    type: 'benchmark',
    icon: '⚖️',
    text: 'Your footprint is close to the per-capita average for your region.',
  };
}

/** Build the focus insight pointing at the dominant category. */
function buildFocusInsight(result: EmissionResult): Insight | null {
  if (result.total <= 0) return null;
  const dom = findDominantCategory(result);
  if (dom.share < 0.25) return null; // No clear winner
  return {
    id: 'focus-dominant',
    type: 'focus',
    icon: '🎯',
    text: `${dom.label} is ${formatPercent(dom.share)} of your footprint — that is where small changes matter most.`,
  };
}

/** Generate up to 3 insights from a result, ordered by priority. */
export function generateInsights(result: EmissionResult): Insight[] {
  const candidates: Array<Insight | null> = [
    buildSurpriseInsight(result),
    buildBenchmarkInsight(result),
    buildFocusInsight(result),
  ];
  return candidates.filter((i): i is Insight => i !== null).slice(0, MAX_INSIGHTS);
}
