import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';
import { AccessibleSlider } from '@/components/AccessibleSlider';
import { SegmentedPicker } from '@/components/SegmentedPicker';
import { PrimaryButton } from '@/components/PrimaryButton';
import type { CookingFuel, Region } from '@/types';

export default function EnergyAssessment() {
  const router = useRouter();
  const { state, dispatch } = useApp();
  const e = state.assessment.energy;

  const setEnergy = (data: Partial<typeof e>) =>
    dispatch({ type: 'SET_CATEGORY_INPUT', category: 'energy', data });

  const finish = () => {
    dispatch({ type: 'CALCULATE_RESULT' });
    router.push('/dashboard');
  };

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.heading} accessibilityRole="header">
          Step 4 of 4
        </Text>
        <Text style={styles.subheading}>Home electricity and cooking.</Text>

        <SegmentedPicker<Region>
          label="Your grid region"
          value={e.region}
          options={[
            { value: 'IN', label: 'India' },
            { value: 'US', label: 'US' },
            { value: 'UK', label: 'UK' },
            { value: 'EU', label: 'EU' },
            { value: 'OTHER', label: 'Other' },
          ]}
          onChange={(v) => setEnergy({ region: v })}
        />

        <AccessibleSlider
          label="Electricity kWh / month"
          value={e.electricityKWhPerMonth}
          min={0}
          max={2000}
          step={10}
          unit="kWh"
          onChange={(v) => setEnergy({ electricityKWhPerMonth: v })}
        />

        <SegmentedPicker<CookingFuel>
          label="Primary cooking fuel"
          value={e.cookingFuel}
          options={[
            { value: 'electric', label: 'Electric', icon: '⚡' },
            { value: 'lpg', label: 'LPG', icon: '🔥' },
            { value: 'natural_gas', label: 'Gas', icon: '🟦' },
            { value: 'other', label: 'Other', icon: '❓' },
          ]}
          onChange={(v) => setEnergy({ cookingFuel: v })}
        />

        {(e.cookingFuel === 'lpg' || e.cookingFuel === 'natural_gas') && (
          <AccessibleSlider
            label={e.cookingFuel === 'lpg' ? 'LPG kg / month' : 'Natural gas m³ / month'}
            value={e.cookingFuelKgPerMonth}
            min={0}
            max={50}
            step={1}
            unit={e.cookingFuel === 'lpg' ? 'kg' : 'm³'}
            onChange={(v) => setEnergy({ cookingFuelKgPerMonth: v })}
          />
        )}

        <View style={styles.actions}>
          <PrimaryButton
            label="See my footprint →"
            onPress={finish}
            hint="Calculates your total and opens the dashboard"
          />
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
  actions: { marginTop: 24 },
});
