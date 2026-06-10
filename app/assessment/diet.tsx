import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';
import { SegmentedPicker } from '@/components/SegmentedPicker';
import { PrimaryButton } from '@/components/PrimaryButton';
import type { DietType } from '@/types';

export default function DietAssessment() {
  const router = useRouter();
  const { state, dispatch } = useApp();
  const d = state.assessment.diet;

  const setDiet = (data: Partial<typeof d>) =>
    dispatch({ type: 'SET_CATEGORY_INPUT', category: 'diet', data });

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.heading} accessibilityRole="header">
          Step 3 of 4
        </Text>
        <Text style={styles.subheading}>What you typically eat.</Text>

        <SegmentedPicker<DietType>
          label="Your usual diet"
          value={d.type}
          options={[
            { value: 'high_meat', label: 'High meat', icon: '🥩' },
            { value: 'medium_meat', label: 'Medium meat', icon: '🍗' },
            { value: 'low_meat', label: 'Low meat', icon: '🥓' },
            { value: 'fish', label: 'Pescatarian', icon: '🐟' },
            { value: 'vegetarian', label: 'Vegetarian', icon: '🥗' },
            { value: 'vegan', label: 'Vegan', icon: '🌱' },
          ]}
          onChange={(v) => setDiet({ type: v })}
        />

        <View style={styles.source} accessibilityRole="summary">
          <Text style={styles.sourceText}>
            Diet estimates are based on Scarborough et al. 2014, which measured the average kg CO2 per
            day for each diet group in a large UK sample.
          </Text>
        </View>

        <View style={styles.actions}>
          <PrimaryButton label="Next: Home energy →" onPress={() => router.push('/assessment/energy')} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 20, gap: 4 },
  heading: { color: COLORS.textSecondary, fontSize: 13, fontWeight: '600', textTransform: 'uppercase' },
  subheading: { color: COLORS.textPrimary, fontSize: 18, marginBottom: 16 },
  source: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accentBlue,
    marginTop: 8,
  },
  sourceText: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19 },
  actions: { marginTop: 24 },
});
