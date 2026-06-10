import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/constants/colors';
import type { EmissionResult } from '@/types';

interface Props {
  result: EmissionResult;
}

export const BreakdownBar = memo(function BreakdownBar({ result }: Props) {
  const total = Math.max(0.0001, result.total);
  const segments = [
    { key: 'digital', value: result.digital, color: COLORS.catDigital, label: 'Digital' },
    { key: 'transport', value: result.transport, color: COLORS.catTransport, label: 'Transport' },
    { key: 'diet', value: result.diet, color: COLORS.catDiet, label: 'Diet' },
    { key: 'energy', value: result.energy, color: COLORS.catEnergy, label: 'Energy' },
  ];
  return (
    <View
      style={styles.root}
      accessibilityRole="summary"
      accessibilityLabel={`Breakdown: ${segments
        .map((s) => `${s.label} ${Math.round((s.value / total) * 100)}%`)
        .join(', ')}`}
    >
      <View style={styles.bar}>
        {segments.map((s) => (
          <View
            key={s.key}
            style={{ flex: Math.max(0.001, s.value / total), backgroundColor: s.color }}
          />
        ))}
      </View>
      <View style={styles.legend}>
        {segments.map((s) => (
          <View key={s.key} style={styles.legendItem}>
            <View style={[styles.dot, { backgroundColor: s.color }]} />
            <Text style={styles.legendText}>{s.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  root: { marginVertical: 12 },
  bar: { flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', backgroundColor: COLORS.surface },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { color: COLORS.textSecondary, fontSize: 12 },
});
