import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';

export type MetricCardTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

interface MetasMetricCardProps {
  label: string;
  value: string;
  meta: string;
  tone?: MetricCardTone;
}

// Card de indicador (KPI) espelhado do componente MetasMetricCard do Doop
export function MetasMetricCard({
  label,
  value,
  meta,
  tone = 'primary',
}: MetasMetricCardProps) {
  const { colors } = useTheme();

  const valueColor =
    tone === 'primary'
      ? colors.primary
      : tone === 'success'
        ? colors.success
        : tone === 'warning'
          ? colors.warning
          : tone === 'danger'
            ? colors.danger
            : colors.text;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
        },
      ]}
    >
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.88}
        style={[styles.label, { color: colors.textMuted }]}
      >
        {label}
      </Text>
      <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
      <Text numberOfLines={2} style={[styles.meta, { color: colors.textSecondary }]}>
        {meta}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    gap: 6,
    padding: spacing[4],
    borderWidth: 1,
    borderRadius: radii.lg,
  },
  label: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  value: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes['2xl'],
    lineHeight: 32,
    letterSpacing: -0.56,
  },
  meta: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
});
