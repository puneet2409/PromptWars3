import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';
import { biggestMover, sortByDateDesc, weekOverWeekChange } from '@/utils/tracking';
import { formatKgCO2, formatPercent } from '@/utils/formatters';

const CATEGORY_LABEL: Record<'digital' | 'transport' | 'diet' | 'energy', string> = {
  digital: 'Digital',
  transport: 'Transport',
  diet: 'Diet',
  energy: 'Home energy',
};

export default function TrendsScreen() {
  const { state } = useApp();
  const history = state.history;

  const sorted = useMemo(() => sortByDateDesc(history), [history]);
  const wow = useMemo(() => weekOverWeekChange(history), [history]);
  const mover = useMemo(() => biggestMover(history), [history]);

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.lead} accessibilityRole="header">
          {history.length === 0 ? 'No history yet' : `${history.length} snapshot${history.length === 1 ? '' : 's'}`}
        </Text>
        <Text style={styles.subtitle}>
          {history.length === 0
            ? 'Save a snapshot from the dashboard to start tracking week over week.'
            : 'Most recent first.'}
        </Text>

        {sorted.length >= 2 && (
          <View
            style={[
              styles.summary,
              { borderLeftColor: wow <= 0 ? COLORS.accentGreen : COLORS.accentAmber },
            ]}
            accessibilityRole="summary"
            accessibilityLabel={`Week over week change: ${formatPercent(Math.abs(wow))} ${wow <= 0 ? 'lower' : 'higher'} than last snapshot.`}
          >
            <Text style={styles.summaryText}>
              {wow <= 0 ? '↓' : '↑'} {formatPercent(Math.abs(wow))} vs previous snapshot
            </Text>
            {mover && Math.abs(mover.deltaKg) > 0.1 && (
              <Text style={styles.summaryDetail}>
                Biggest mover: {CATEGORY_LABEL[mover.category]} ({mover.deltaKg > 0 ? '+' : ''}
                {formatKgCO2(Math.abs(mover.deltaKg))})
              </Text>
            )}
          </View>
        )}

        {sorted.map((snap) => (
          <View key={snap.id} style={styles.row} accessibilityRole="summary" accessibilityLabel={`${snap.weekLabel}: ${formatKgCO2(snap.totalKgCO2)}`}>
            <View style={styles.rowHeader}>
              <Text style={styles.rowLabel}>{snap.weekLabel}</Text>
              <Text style={styles.rowValue}>{formatKgCO2(snap.totalKgCO2)}</Text>
            </View>
            <View style={styles.rowBreakdown}>
              <Mini label="Dig" v={snap.breakdown.digital} color={COLORS.catDigital} />
              <Mini label="Tra" v={snap.breakdown.transport} color={COLORS.catTransport} />
              <Mini label="Die" v={snap.breakdown.diet} color={COLORS.catDiet} />
              <Mini label="Ene" v={snap.breakdown.energy} color={COLORS.catEnergy} />
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

function Mini({ label, v, color }: { label: string; v: number; color: string }) {
  return (
    <View style={miniStyles.box}>
      <View style={[miniStyles.dot, { backgroundColor: color }]} />
      <Text style={miniStyles.label}>{label}</Text>
      <Text style={miniStyles.value}>{formatKgCO2(v)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 20, gap: 4 },
  lead: { color: COLORS.textPrimary, fontSize: 20, fontWeight: '700', marginTop: 8 },
  subtitle: { color: COLORS.textSecondary, fontSize: 14, marginBottom: 16 },
  summary: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 14,
    borderLeftWidth: 3,
    marginBottom: 12,
  },
  summaryText: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '600' },
  summaryDetail: { color: COLORS.textSecondary, fontSize: 13, marginTop: 4 },
  row: { backgroundColor: COLORS.surface, borderRadius: 10, padding: 14, marginVertical: 4 },
  rowHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  rowLabel: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '600' },
  rowValue: { color: COLORS.accentGreen, fontSize: 16, fontWeight: '700' },
  rowBreakdown: { flexDirection: 'row', gap: 12, marginTop: 8, flexWrap: 'wrap' },
});

const miniStyles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { color: COLORS.textTertiary, fontSize: 11 },
  value: { color: COLORS.textSecondary, fontSize: 12, fontWeight: '500' },
});
