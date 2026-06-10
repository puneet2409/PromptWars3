import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';
import { AccessibleSlider } from '@/components/AccessibleSlider';
import { SegmentedPicker } from '@/components/SegmentedPicker';
import { PrimaryButton } from '@/components/PrimaryButton';
import type { CarType } from '@/types';

export default function TransportAssessment() {
  const router = useRouter();
  const { state, dispatch } = useApp();
  const t = state.assessment.transport;

  const setTransport = (data: Partial<typeof t>) =>
    dispatch({ type: 'SET_CATEGORY_INPUT', category: 'transport', data });

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.heading} accessibilityRole="header">
          Step 2 of 4
        </Text>
        <Text style={styles.subheading}>How you get around.</Text>

        <SegmentedPicker<CarType>
          label="Primary car type"
          value={t.carType}
          options={[
            { value: 'none', label: 'None', icon: '🚫' },
            { value: 'petrol', label: 'Petrol', icon: '⛽' },
            { value: 'diesel', label: 'Diesel', icon: '🛢️' },
            { value: 'electric', label: 'Electric', icon: '🔌' },
          ]}
          onChange={(v) => setTransport({ carType: v })}
        />

        {t.carType !== 'none' && (
          <AccessibleSlider
            label="Car km / week"
            value={t.carKmPerWeek}
            min={0}
            max={1000}
            step={10}
            unit="km"
            onChange={(v) => setTransport({ carKmPerWeek: v })}
          />
        )}

        <AccessibleSlider
          label="Bus km / week"
          value={t.busKmPerWeek}
          min={0}
          max={500}
          step={5}
          unit="km"
          onChange={(v) => setTransport({ busKmPerWeek: v })}
        />

        <AccessibleSlider
          label="Train / metro km / week"
          value={t.railKmPerWeek}
          min={0}
          max={500}
          step={5}
          unit="km"
          onChange={(v) => setTransport({ railKmPerWeek: v })}
        />

        <AccessibleSlider
          label="Flights / year"
          value={t.flightsPerYear}
          min={0}
          max={50}
          step={1}
          unit=""
          onChange={(v) => setTransport({ flightsPerYear: v })}
        />

        {t.flightsPerYear > 0 && (
          <AccessibleSlider
            label="Average flight distance (km)"
            value={t.avgFlightKm}
            min={300}
            max={15000}
            step={100}
            unit="km"
            onChange={(v) => setTransport({ avgFlightKm: v })}
          />
        )}

        <View style={styles.actions}>
          <PrimaryButton label="Next: Diet →" onPress={() => router.push('/assessment/diet')} />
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
