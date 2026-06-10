import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/constants/colors';
import type { ReductionTip } from '@/types';
import { formatKgCO2 } from '@/utils/formatters';

interface Props {
  tip: ReductionTip;
}

const DIFFICULTY_LABEL: Record<ReductionTip['difficulty'], string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Harder',
};

export const TipCard = memo(function TipCard({ tip }: Props) {
  return (
    <View
      style={styles.card}
      accessibilityRole="summary"
      accessibilityLabel={`Tip: ${tip.title}. Could save ${formatKgCO2(tip.potentialSavingsKgPerYear)} per year. Difficulty: ${DIFFICULTY_LABEL[tip.difficulty]}.`}
    >
      <View style={styles.header}>
        <Text style={styles.icon}>{tip.icon}</Text>
        <Text style={styles.title} allowFontScaling>
          {tip.title}
        </Text>
      </View>
      <Text style={styles.description} allowFontScaling>
        {tip.description}
      </Text>
      <View style={styles.footer}>
        <Text style={styles.savings}>
          Could save {formatKgCO2(tip.potentialSavingsKgPerYear)}/year
        </Text>
        <View style={styles.tag}>
          <Text style={styles.tagText}>{DIFFICULTY_LABEL[tip.difficulty]}</Text>
        </View>
      </View>
      {tip.source ? <Text style={styles.source}>Source: {tip.source}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    marginVertical: 6,
    gap: 8,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { fontSize: 24 },
  title: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '700', flex: 1 },
  description: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 20 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  savings: { color: COLORS.accentGreen, fontSize: 14, fontWeight: '600' },
  tag: { backgroundColor: COLORS.surfaceElevated, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  tagText: { color: COLORS.textTertiary, fontSize: 12, fontWeight: '500' },
  source: { color: COLORS.textTertiary, fontSize: 11, fontStyle: 'italic', marginTop: 4 },
});
