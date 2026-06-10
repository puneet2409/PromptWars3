import React, { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View, AccessibilityInfo } from 'react-native';
import { COLORS } from '@/constants/colors';
import { A11Y } from '@/constants/accessibility';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (next: number) => void;
  hint?: string;
}

/**
 * Stepper-based accessible numeric input. We use +/- buttons instead of a
 * native Slider to (a) avoid an extra dependency, and (b) give every change
 * a discrete, accessibility-friendly event.
 *
 * Both buttons meet the 48dp minimum touch target. The container has role
 * "adjustable" so screen readers announce it as a stepper.
 */
export function AccessibleSlider({ label, value, min, max, step, unit, onChange, hint }: Props) {
  const clamp = useCallback((n: number) => Math.min(Math.max(min, n), max), [min, max]);

  const dec = useCallback(() => {
    const next = clamp(value - step);
    onChange(next);
    AccessibilityInfo.announceForAccessibility(`${label}: ${next}${unit ?? ''}`);
  }, [value, step, clamp, onChange, label, unit]);

  const inc = useCallback(() => {
    const next = clamp(value + step);
    onChange(next);
    AccessibilityInfo.announceForAccessibility(`${label}: ${next}${unit ?? ''}`);
  }, [value, step, clamp, onChange, label, unit]);

  return (
    <View style={styles.root} accessibilityRole="summary" accessible={true}>
      <View style={styles.row}>
        <Text style={styles.label} accessibilityRole="text">
          {label}
        </Text>
        <Text style={styles.value} accessibilityLiveRegion="polite">
          {value}
          {unit ? ` ${unit}` : ''}
        </Text>
      </View>
      <View style={styles.controls}>
        <Pressable
          onPress={dec}
          disabled={value <= min}
          style={({ pressed }) => [styles.btn, pressed && styles.btnPressed, value <= min && styles.btnDisabled]}
          accessibilityRole="button"
          accessibilityLabel={`Decrease ${label}`}
          accessibilityHint={hint ?? `Decreases ${label} by ${step}`}
        >
          <Text style={styles.btnText}>−</Text>
        </Pressable>
        <View
          style={styles.track}
          accessibilityRole="adjustable"
          accessibilityValue={{ min, max, now: value }}
        >
          <View style={[styles.fill, { width: `${((value - min) / Math.max(1, max - min)) * 100}%` }]} />
        </View>
        <Pressable
          onPress={inc}
          disabled={value >= max}
          style={({ pressed }) => [styles.btn, pressed && styles.btnPressed, value >= max && styles.btnDisabled]}
          accessibilityRole="button"
          accessibilityLabel={`Increase ${label}`}
          accessibilityHint={hint ?? `Increases ${label} by ${step}`}
        >
          <Text style={styles.btnText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { marginVertical: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 },
  label: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '500' },
  value: { color: COLORS.accentGreen, fontSize: 18, fontWeight: '600' },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  btn: {
    width: A11Y.MIN_TOUCH_TARGET,
    height: A11Y.MIN_TOUCH_TARGET,
    borderRadius: 8,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPressed: { opacity: 0.7 },
  btnDisabled: { opacity: 0.3 },
  btnText: { color: COLORS.textPrimary, fontSize: 24, fontWeight: '600' },
  track: { flex: 1, height: 6, borderRadius: 3, backgroundColor: COLORS.surface, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: COLORS.accentGreen },
});
