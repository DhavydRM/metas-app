import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';
import { DayProgress } from '../types';

export interface HojeProgressCardProps {
  progress: DayProgress;
}

// Cartão de progresso em destaque no topo da tela Hoje (sem linha descritiva inferior)
export function HojeProgressCard({ progress }: HojeProgressCardProps) {
  const { colors } = useTheme();
  const clampedPct = Math.max(0, Math.min(100, progress.percentage));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: clampedPct }}
      style={[
        styles.card,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.labels}>
          <Text style={[styles.eyebrow, { color: colors.textMuted }]}>Progresso do dia</Text>
          <Text style={[styles.count, { color: colors.text }]}>
            {progress.completed} de {progress.total}{' '}
            {progress.total === 1 ? 'concluída' : 'concluídas'}
          </Text>
        </View>
        <Text style={[styles.percentage, { color: colors.primary }]}>{clampedPct}%</Text>
      </View>

      <View style={[styles.track, { backgroundColor: colors.surfaceSubtle }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${clampedPct}%`,
              backgroundColor: clampedPct === 100 ? colors.success : colors.primary,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing[5],
    gap: spacing[3],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: spacing[3],
  },
  labels: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  count: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.lg,
    lineHeight: 24,
  },
  percentage: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes['2xl'],
    lineHeight: 28,
    letterSpacing: -0.5,
  },
  track: {
    width: '100%',
    height: 14,
    borderRadius: radii.full,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radii.full,
  },
});
