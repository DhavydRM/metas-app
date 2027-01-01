import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';

export type MetasProgressTone = 'primary' | 'success' | 'warning';

interface MetasProgressBarProps {
  progress: number;
  label: string;
  value: string;
  tone?: MetasProgressTone;
}

// Barra de progresso horizontal com rótulo descritivo e percentual destacado
export function MetasProgressBar({
  progress,
  label,
  value,
  tone = 'primary',
}: MetasProgressBarProps) {
  const { colors } = useTheme();
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  const fillColor =
    tone === 'success'
      ? colors.success
      : tone === 'warning'
        ? colors.warning
        : colors.primary;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.label, { color: colors.textSecondary }]} numberOfLines={1}>
          {label}
        </Text>
        <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.surfaceSubtle }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${clamped}%`,
              backgroundColor: fillColor,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: spacing[2],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  label: {
    flex: 1,
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  value: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  track: {
    width: '100%',
    height: 8,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radii.full,
  },
});
