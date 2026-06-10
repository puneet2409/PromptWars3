import React from 'react';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { COLORS } from '@/constants/colors';
import { A11Y } from '@/constants/accessibility';

interface Props {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  hint?: string;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
}

export function PrimaryButton({ label, onPress, variant = 'primary', hint, style, disabled }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        variant === 'primary' ? styles.primary : styles.secondary,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={{ disabled: !!disabled }}
    >
      <Text style={[styles.text, variant === 'secondary' && styles.textSecondary]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    minHeight: A11Y.MIN_TOUCH_TARGET_LARGE,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: COLORS.accentGreen },
  secondary: { backgroundColor: COLORS.surfaceElevated, borderWidth: 1, borderColor: COLORS.border },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.4 },
  text: { color: COLORS.background, fontSize: 16, fontWeight: '700' },
  textSecondary: { color: COLORS.textPrimary },
});
