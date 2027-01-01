import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes } from '@/theme/tokens';

export interface MetasPeriodHeaderProps {
  title: string;
  countLabel: string;
}

// Cabeçalho discreto de agrupamento por período do dia (ex.: MANHÃ · 1 de 2)
export function MetasPeriodHeader({ title, countLabel }: MetasPeriodHeaderProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      <Text style={[styles.title, { color: colors.textSecondary }]}>{title}</Text>
      <Text style={[styles.count, { color: colors.textMuted }]}>{countLabel}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    lineHeight: 19,
    letterSpacing: 0.35,
    textTransform: 'uppercase',
  },
  count: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
});
