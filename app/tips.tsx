import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';
import { TipCard } from '@/components/TipCard';

export default function TipsScreen() {
  const { state } = useApp();
  const { tips, result } = state;

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.lead} accessibilityRole="header">
          Top {tips.length} ways to shrink your footprint
        </Text>
        <Text style={styles.subtitle}>
          Ranked by how much CO₂ they would save based on your inputs.
        </Text>

        {tips.length === 0 ? (
          <View style={styles.empty} accessibilityRole="summary">
            <Text style={styles.emptyText}>
              {result
                ? 'No high-impact tips apply to your profile — you are already doing well.'
                : 'Run the assessment first to see personalized tips.'}
            </Text>
          </View>
        ) : (
          tips.map((t) => <TipCard key={t.id} tip={t} />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 20, gap: 4 },
  lead: { color: COLORS.textPrimary, fontSize: 20, fontWeight: '700', marginTop: 8 },
  subtitle: { color: COLORS.textSecondary, fontSize: 14, marginBottom: 16 },
  empty: { padding: 24, alignItems: 'center' },
  emptyText: { color: COLORS.textSecondary, fontSize: 15, textAlign: 'center' },
});
