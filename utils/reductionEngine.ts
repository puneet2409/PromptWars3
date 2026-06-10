/**
 * Reduction engine — evaluates every tip template against the user's data,
 * keeps only those that apply, ranks by potential savings, returns top N.
 */

import type { AssessmentData, ReductionTip } from '@/types';
import { TIP_TEMPLATES } from '@/constants/tips';

const MAX_TIPS = 5;
const MIN_SAVINGS_KG = 0.5; // Below this, the tip is too trivial to surface.

export function generateTips(data: AssessmentData): ReductionTip[] {
  const applicable = TIP_TEMPLATES.filter((t) => t.applies(data))
    .map((t) => {
      const savings = t.savingsKgPerYear(data);
      return {
        id: t.id,
        category: t.category,
        title: t.title,
        description: t.description(data),
        potentialSavingsKgPerYear: Math.max(0, savings),
        difficulty: t.difficulty,
        icon: t.icon,
        source: t.source,
      } satisfies ReductionTip;
    })
    .filter((t) => t.potentialSavingsKgPerYear >= MIN_SAVINGS_KG)
    .sort((a, b) => b.potentialSavingsKgPerYear - a.potentialSavingsKgPerYear);

  return applicable.slice(0, MAX_TIPS);
}
