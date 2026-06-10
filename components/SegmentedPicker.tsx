import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/constants/colors';
import { A11Y } from '@/constants/accessibility';

interface Option<T extends string> {
  value: T;
  label: string;
  icon?: string;
}

interface Props<T extends string> {
  label: string;
  value: T;
  options: Option<T>[];
  onChange: (next: T) => void;
}

/**
 * Accessible segmented picker. Each option is a button with role/state.
 * Color is never the sole indicator of selection — we also bold the label
 * and add a check icon, in line with WCAG 1.4.1 (Use of Color).
 */
export function SegmentedPicker<T extends string>({ label, value, options, onChange }: Props<T>) {
  return (
    <View style={styles.root} accessibilityRole="summary">
      <Text style={styles.label} accessibilityRole="header">
        {label}
      </Text>
      <View style={styles.row}>
        {options.map((opt) => {
          const selected = opt.value === value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => onChange(opt.value)}
              style={({ pressed }) => [styles.opt, selected && styles.optSelected, pressed && styles.optPressed]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={`${opt.label}${selected ? ', selected' : ''}`}
            >
              {opt.icon ? <Text style={styles.icon}>{opt.icon}</Text> : null}
              <Text style={[styles.optLabel, selected && styles.optLabelSelected]}>
                {selected ? '✓ ' : ''}
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { marginVertical: 12 },
  label: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '500', marginBottom: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opt: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: A11Y.MIN_TOUCH_TARGET,
    minWidth: A11Y.MIN_TOUCH_TARGET,
    borderRadius: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  optSelected: { backgroundColor: COLORS.surfaceElevated, borderColor: COLORS.accentGreen },
  optPressed: { opacity: 0.8 },
  icon: { fontSize: 16 },
  optLabel: { color: COLORS.textSecondary, fontSize: 14 },
  optLabelSelected: { color: COLORS.textPrimary, fontWeight: '600' },
});
