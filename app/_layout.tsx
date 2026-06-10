import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppProvider } from '@/context/AppContext';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { COLORS } from '@/constants/colors';

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <AppProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: COLORS.background },
              headerTitleStyle: { color: COLORS.textPrimary, fontWeight: '700' },
              headerTintColor: COLORS.textPrimary,
              contentStyle: { backgroundColor: COLORS.background },
            }}
          >
            <Stack.Screen name="index" options={{ title: 'Shadow', headerShown: false }} />
            <Stack.Screen name="assessment/digital" options={{ title: 'Digital life' }} />
            <Stack.Screen name="assessment/transport" options={{ title: 'Transport' }} />
            <Stack.Screen name="assessment/diet" options={{ title: 'Diet' }} />
            <Stack.Screen name="assessment/energy" options={{ title: 'Home energy' }} />
            <Stack.Screen name="dashboard" options={{ title: 'Your footprint' }} />
            <Stack.Screen name="tips" options={{ title: 'Personalized tips' }} />
            <Stack.Screen name="trends" options={{ title: 'Trends' }} />
          </Stack>
        </AppProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
