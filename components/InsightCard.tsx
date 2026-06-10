import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/constants/colors';
import type { Insight } from '@/types';

interface Props {
  insight: Insight;
}

const ACCENT: Record<Insight['type'], string> = {
  surprise: COLORS.accentAmber,
  benchmark: COLORS.accentBlue,
  focus: COLORS.accentGreen,
  positive: COLORS.accentGreen,
};

export const InsightCard = memo(function InsightCard({ insight }: Props) {
  return (
    <View
      style={[styles.card, { borderLeftColor: ACCENT[insight.type] }]}
      accessibilityRole="summary"
      accessibilityLabel={`Insight: ${insight.text}`}
    >
      <Text style={styles.icon}>{insight.icon}</Text>
      <Text style={styles.text} allowFontScaling>
        {insight.text}
      </Text>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    borderLeftWidth: 4,
    marginVertical: 6,
    gap: 12,
  },
  icon: { fontSize: 22 },
  text: { color: COLORS.textPrimary, fontSize: 15, flex: 1, lineHeight: 21 },
});
