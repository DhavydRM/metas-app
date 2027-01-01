import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';

export type ReportBarTone = 'primary' | 'success' | 'warning' | 'danger';

interface MetasReportBarRowProps {
  title: string;
  value: string;
  meta: string;
  percentage: number;
  tone?: ReportBarTone;
}

// Linha de ranking ou dedicação com título 16px, valor semântico e barra proporcional
export function MetasReportBarRow({
  title,
  value,
  meta,
  percentage,
  tone = 'primary',
}: MetasReportBarRowProps) {
  const { colors } = useTheme();
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));

  const accentColor =
    tone === 'success'
      ? colors.success
      : tone === 'warning'
        ? colors.warning
        : tone === 'danger'
          ? colors.danger
          : colors.primary;

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
          {title}
        </Text>
        <Text style={[styles.value, { color: accentColor }]}>{value}</Text>
      </View>

      <View style={[styles.track, { backgroundColor: colors.surfaceSubtle }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${clamped}%`,
              backgroundColor: accentColor,
            },
          ]}
        />
      </View>

      <Text style={[styles.meta, { color: colors.textMuted }]} numberOfLines={1}>
        {meta}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  title: {
    flex: 1,
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 22,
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
  meta: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
});
