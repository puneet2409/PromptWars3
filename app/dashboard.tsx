import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';
import { CategoryCard } from '@/components/CategoryCard';
import { InsightCard } from '@/components/InsightCard';
import { ComparisonBadge } from '@/components/ComparisonBadge';
import { BreakdownBar } from '@/components/BreakdownBar';
import { PrimaryButton } from '@/components/PrimaryButton';
import { allComparisons } from '@/utils/comparisons';
import { formatKgCO2, safeRatio } from '@/utils/formatters';

export default function Dashboard() {
  const router = useRouter();
  const { state, dispatch } = useApp();
  const { result, insights } = state;

  // Memoize comparison computation — pure function, only re-run when total changes.
  const comparisons = useMemo(() => (result ? allComparisons(result.total) : []), [result]);

  if (!result) {
    return (
      <SafeAreaView style={styles.root} edges={['bottom']}>
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No result yet. Run the assessment first.</Text>
          <PrimaryButton label="Start assessment" onPress={() => router.push('/assessment/digital')} />
        </View>
      </SafeAreaView>
    );
  }

  const saveSnapshot = () => {
    dispatch({ type: 'SAVE_SNAPSHOT', id: `snap_${Date.now()}` });
  };

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.totalCard} accessibilityRole="summary">
          <Text style={styles.totalLabel}>Annual footprint</Text>
          <Text style={styles.totalValue} accessibilityLiveRegion="polite">
            {formatKgCO2(result.total)}
          </Text>
          <Text style={styles.totalSubtitle}>CO₂ equivalent per year</Text>
        </View>

        <BreakdownBar result={result} />

        <SectionHeading text="Insights" />
        {insights.length === 0 ? (
          <Text style={styles.muted}>No standout insights — your footprint is balanced across categories.</Text>
        ) : (
          insights.map((i) => <InsightCard key={i.id} insight={i} />)
        )}

        <SectionHeading text="By category" />
        <CategoryCard
          icon="📱"
          label="Digital"
          kgCO2={result.digital}
          share={safeRatio(result.digital, result.total)}
          accent={COLORS.catDigital}
        />
        <CategoryCard
          icon="🚗"
          label="Transport"
          kgCO2={result.transport}
          share={safeRatio(result.transport, result.total)}
          accent={COLORS.catTransport}
        />
        <CategoryCard
          icon="🍽️"
          label="Diet"
          kgCO2={result.diet}
          share={safeRatio(result.diet, result.total)}
          accent={COLORS.catDiet}
        />
        <CategoryCard
          icon="🏠"
          label="Home energy"
          kgCO2={result.energy}
          share={safeRatio(result.energy, result.total)}
          accent={COLORS.catEnergy}
        />

        <SectionHeading text="That is equivalent to" />
        <View style={styles.badgeRow}>
          {comparisons.map((c, idx) => (
            <ComparisonBadge key={idx} comparison={c} />
          ))}
        </View>

        <View style={styles.actions}>
          <PrimaryButton
            label="See personalized tips"
            onPress={() => router.push('/tips')}
            hint="Opens ranked reduction tips based on your data"
          />
          <PrimaryButton
            label="Save this week"
            variant="secondary"
            onPress={saveSnapshot}
            hint="Saves a snapshot to your history"
            style={styles.spacedBtn}
          />
          <PrimaryButton
            label="View trends"
            variant="secondary"
            onPress={() => router.push('/trends')}
            style={styles.spacedBtn}
          />
        </View>

        <View style={styles.uncertainty} accessibilityRole="summary">
          <Text style={styles.uncertaintyText}>
            Digital and energy estimates vary between studies. Factors used here come from
            peer-reviewed or government sources, cited in the README. Treat results as directional.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeading({ text }: { text: string }) {
  return (
    <Text style={styles.section} accessibilityRole="header">
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 20, gap: 4 },
  empty: { flex: 1, justifyContent: 'center', padding: 24, gap: 16 },
  emptyText: { color: COLORS.textPrimary, fontSize: 16, textAlign: 'center' },
  totalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 8,
  },
  totalLabel: { color: COLORS.textSecondary, fontSize: 13, textTransform: 'uppercase', fontWeight: '600' },
  totalValue: { color: COLORS.accentGreen, fontSize: 44, fontWeight: '800', marginVertical: 6 },
  totalSubtitle: { color: COLORS.textTertiary, fontSize: 13 },
  section: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '700', marginTop: 24, marginBottom: 8 },
  muted: { color: COLORS.textSecondary, fontSize: 14, fontStyle: 'italic' },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actions: { marginTop: 24, gap: 0 },
  spacedBtn: { marginTop: 12 },
  uncertainty: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accentAmber,
    marginTop: 24,
  },
  uncertaintyText: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 18 },
});
