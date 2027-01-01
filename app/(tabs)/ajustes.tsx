import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, spacing } from '@/theme/tokens';

// Tela provisória da aba Ajustes — será integrada ao módulo de Ajustes/Backup no merge
export default function AjustesPlaceholderScreen() {
  const { colors } = useTheme();
  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.surface }]}
    >
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>Ajustes</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Gestão de rotinas fixas, motivos, tema e backup JSON será conectada no merge.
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
