import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/constants/colors';
import type { Comparison } from '@/types';

interface Props {
  comparison: Comparison;
}

export const ComparisonBadge = memo(function ComparisonBadge({ comparison }: Props) {
  return (
    <View
      style={styles.root}
      accessibilityRole="summary"
      accessibilityLabel={`Equivalent to ${comparison.value} ${comparison.unit} of ${comparison.label}`}
    >
      <Text style={styles.icon}>{comparison.icon}</Text>
      <View style={styles.body}>
        <Text style={styles.value}>
          {comparison.value} {comparison.unit}
        </Text>
        <Text style={styles.label}>{comparison.label}</Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: 10,
    padding: 12,
    gap: 10,
    flex: 1,
    minWidth: 140,
  },
  icon: { fontSize: 24 },
  body: { flex: 1 },
  value: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '700' },
  label: { color: COLORS.textSecondary, fontSize: 11, marginTop: 2 },
});
