import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/colors';
import { PrimaryButton } from '@/components/PrimaryButton';

export default function Index() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <Text style={styles.brand}>🌍 Shadow</Text>
          <Text style={styles.tagline} accessibilityRole="header">
            See your carbon footprint.{'\n'}Shrink it on purpose.
          </Text>
        </View>

        <View style={styles.pillars}>
          <Pillar icon="🔍" title="Understand" body="Calculate your impact across digital, transport, diet, and home energy." />
          <Pillar icon="📊" title="Track" body="Save weekly snapshots and watch your number go down over time." />
          <Pillar icon="💡" title="Reduce" body="Get tips ranked by how much you would save based on your actual habits." />
        </View>

        <PrimaryButton
          label="Start assessment"
          onPress={() => router.push('/assessment/digital')}
          hint="Begins a 4-step assessment of your habits"
          style={styles.cta}
        />

        <View style={styles.note} accessibilityRole="summary">
          <Text style={styles.noteText}>
            Everything is calculated on your device. No accounts, no tracking, no data leaves your phone.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Pillar({ icon, title, body }: { icon: string; title: string; body: string }) {
  return (
    <View style={styles.pillar} accessibilityRole="summary" accessibilityLabel={`${title}: ${body}`}>
      <Text style={styles.pillarIcon}>{icon}</Text>
      <View style={styles.pillarBody}>
        <Text style={styles.pillarTitle}>{title}</Text>
        <Text style={styles.pillarText}>{body}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: 24, gap: 24 },
  hero: { paddingVertical: 32, alignItems: 'center' },
  brand: { color: COLORS.textPrimary, fontSize: 28, fontWeight: '800', marginBottom: 16 },
  tagline: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '700', textAlign: 'center', lineHeight: 32 },
  pillars: { gap: 12 },
  pillar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    gap: 14,
    alignItems: 'flex-start',
  },
  pillarIcon: { fontSize: 30 },
  pillarBody: { flex: 1 },
  pillarTitle: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '700', marginBottom: 4 },
  pillarText: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 20 },
  cta: { marginTop: 12 },
  note: {
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.accentGreen,
  },
  noteText: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 19 },
});
