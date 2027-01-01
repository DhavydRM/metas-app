import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';
import { TypeBreakdown } from '../types';

interface FixedVsOneOffCardProps {
  fixed: TypeBreakdown;
  oneOff: TypeBreakdown;
}

// Compara conclusão, pulos e falhas separando Rotinas fixas de Tarefas pontuais
export function FixedVsOneOffCard({ fixed, oneOff }: FixedVsOneOffCardProps) {
  const { colors } = useTheme();

  const renderRow = (title: string, stats: TypeBreakdown) => {
    const donePct = stats.total > 0 ? (stats.completed / stats.total) * 100 : 0;
    const skipPct = stats.total > 0 ? (stats.skipped / stats.total) * 100 : 0;
    const missPct = stats.total > 0 ? (stats.missed / stats.total) * 100 : 0;

    return (
      <View style={styles.block}>
        <View style={styles.topRow}>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.rate, { color: colors.success }]}>
            {stats.completionRate}% concluídas
          </Text>
        </View>

        <View style={[styles.track, { backgroundColor: colors.surfaceSubtle }]}>
          {donePct > 0 ? (
            <View
              style={[
                styles.segment,
                { width: `${donePct}%`, backgroundColor: colors.success },
              ]}
            />
          ) : null}
          {skipPct > 0 ? (
            <View
              style={[
                styles.segment,
                { width: `${skipPct}%`, backgroundColor: colors.warning },
              ]}
            />
          ) : null}
          {missPct > 0 ? (
            <View
              style={[
                styles.segment,
                { width: `${missPct}%`, backgroundColor: colors.danger },
              ]}
            />
          ) : null}
        </View>

        <Text style={[styles.meta, { color: colors.textMuted }]}>
          {stats.completed} feitas · {stats.skipped} puladas · {stats.missed} não feitas (
          {stats.total} total)
        </Text>
      </View>
    );
  };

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
      {renderRow('Rotinas fixas', fixed)}
      <View style={[styles.divider, { backgroundColor: colors.border }]} />
      {renderRow('Tarefas pontuais', oneOff)}

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.success }]} />
          <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>
            Concluídas
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.warning }]} />
          <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>
            Puladas
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.danger }]} />
          <Text style={[styles.legendLabel, { color: colors.textSecondary }]}>
            Não feitas
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    padding: spacing[4],
    borderWidth: 1,
    borderRadius: radii.lg,
    gap: spacing[4],
  },
  block: {
    gap: spacing[2],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  rate: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  track: {
    flexDirection: 'row',
    width: '100%',
    height: 10,
    borderRadius: radii.full,
    overflow: 'hidden',
    gap: 2,
  },
  segment: {
    height: '100%',
  },
  meta: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  divider: {
    height: 1,
    width: '100%',
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing[4],
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
  legendLabel: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
});
