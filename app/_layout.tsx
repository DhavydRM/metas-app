import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  useFonts,
} from '@expo-google-fonts/plus-jakarta-sans';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getDatabase } from '@/db/database';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';

function RootNavigator() {
  const { colors, resolvedScheme } = useTheme();
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    let active = true;
    getDatabase()
      .then(() => {
        if (active) setDbReady(true);
      })
      .catch(() => {
        if (active) setDbReady(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!dbReady) {
    return (
      <View style={[styles.loader, { backgroundColor: colors.surface }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={resolvedScheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="metas/[id]" />
        <Stack.Screen name="metas/nova" />
        <Stack.Screen name="metas/editar/[id]" />
      </Stack>
    </>
  );
}

// Layout raiz: carrega a família Plus Jakarta Sans, inicializa o SQLite e injeta o tema
export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <RootNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
