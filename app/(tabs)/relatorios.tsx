import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, spacing } from '@/theme/tokens';

// Tela provisória da aba Relatórios — será integrada ao módulo de Relatórios no merge
export default function RelatoriosPlaceholderScreen() {
  const { colors } = useTheme();
  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.surface }]}
    >
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>Relatórios</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Módulo de relatórios locais será conectado no merge com a branch principal.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[6],
    gap: spacing[2],
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xl,
  },
  subtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.base,
    textAlign: 'center',
  },
});
