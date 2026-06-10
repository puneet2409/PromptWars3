import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '@/context/AppContext';
import { COLORS } from '@/constants/colors';
import { AccessibleSlider } from '@/components/AccessibleSlider';
import { SegmentedPicker } from '@/components/SegmentedPicker';
import { PrimaryButton } from '@/components/PrimaryButton';
import type { Resolution } from '@/types';

export default function DigitalAssessment() {
  const router = useRouter();
  const { state, dispatch } = useApp();
  const d = state.assessment.digital;

  const setDigital = (data: Partial<typeof d>) =>
    dispatch({ type: 'SET_CATEGORY_INPUT', category: 'digital', data });

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.heading} accessibilityRole="header">
          Step 1 of 4
        </Text>
        <Text style={styles.subheading}>Streaming, video calls, cloud storage.</Text>

        <AccessibleSlider
          label="Streaming hours / week"
          value={d.streamingHoursPerWeek}
          min={0}
          max={50}
          step={1}
          unit="hr"
          onChange={(v) => setDigital({ streamingHoursPerWeek: v })}
        />

        <SegmentedPicker<Resolution>
          label="Default streaming quality"
          value={d.streamingResolution}
          options={[
            { value: 'sd', label: 'SD' },
            { value: 'hd', label: 'HD' },
            { value: '4k', label: '4K' },
          ]}
          onChange={(v) => setDigital({ streamingResolution: v })}
        />

        <AccessibleSlider
          label="Video call hours / week"
          value={d.videoCallHoursPerWeek}
          min={0}
          max={40}
          step={1}
          unit="hr"
          onChange={(v) => setDigital({ videoCallHoursPerWeek: v })}
        />

        <AccessibleSlider
          label="Camera-off share of calls (%)"
          value={Math.round(d.cameraOffShare * 100)}
          min={0}
          max={100}
          step={10}
          unit="%"
          onChange={(v) => setDigital({ cameraOffShare: v / 100 })}
        />

        <AccessibleSlider
          label="Cloud storage used (GB)"
          value={d.cloudStorageGB}
          min={0}
          max={500}
          step={5}
          unit="GB"
          onChange={(v) => setDigital({ cloudStorageGB: v })}
        />

        <View style={styles.actions}>
          <PrimaryButton
            label="Next: Transport →"
            onPress={() => router.push('/assessment/transport')}
            hint="Goes to the transport step"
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
