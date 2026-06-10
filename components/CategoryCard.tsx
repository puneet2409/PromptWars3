import React, { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/constants/colors';
import { formatKgCO2 } from '@/utils/formatters';

interface Props {
  label: string;
  icon: string;
  kgCO2: number;
  share?: number; // 0-1
  accent: string;
}

export const CategoryCard = memo(function CategoryCard({ label, icon, kgCO2, share, accent }: Props) {
  const sharePct = share !== undefined ? `${Math.round(share * 100)}%` : '';
  return (
    <View
      style={[styles.card, { borderLeftColor: accent }]}
      accessible={true}
      accessibilityRole="summary"
      accessibilityLabel={`${label}: ${formatKgCO2(kgCO2)}${share !== undefined ? `, ${sharePct} of total` : ''}`}
    >
      <Text style={styles.icon}>{icon}</Text>
      <View style={styles.body}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{formatKgCO2(kgCO2)}</Text>
      </View>
      {share !== undefined ? <Text style={styles.share}>{sharePct}</Text> : null}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    marginVertical: 6,
    gap: 12,
  },
  icon: { fontSize: 28 },
  body: { flex: 1 },
  label: { color: COLORS.textSecondary, fontSize: 13, marginBottom: 2 },
  value: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '700' },
  share: { color: COLORS.textTertiary, fontSize: 14, fontWeight: '600' },
});
