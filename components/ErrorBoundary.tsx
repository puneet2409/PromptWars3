import React, { Component, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/constants/colors';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

/**
 * Top-level error boundary. Catches render-time errors so the app degrades
 * gracefully instead of crashing to a white screen.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error): void {
    // No analytics — we deliberately do not transmit anything off-device.
    // eslint-disable-next-line no-console
    console.warn('ErrorBoundary caught:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.root} accessibilityRole="alert">
          <Text style={styles.title} accessibilityRole="header">
            Something went wrong
          </Text>
          <Text style={styles.body}>
            The app encountered an unexpected error. Reload the screen to continue.
          </Text>
          <Text style={styles.detail}>{this.state.message}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: { color: COLORS.textPrimary, fontSize: 22, fontWeight: '700', marginBottom: 12 },
  body: { color: COLORS.textSecondary, fontSize: 16, textAlign: 'center', marginBottom: 20 },
  detail: { color: COLORS.textTertiary, fontSize: 12, textAlign: 'center' },
});
