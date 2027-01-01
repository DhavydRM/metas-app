import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';
import { ReasonBreakdown } from '../types';
import { MetasReasonStatRow } from './MetasReasonStatRow';

interface ReasonsAnalysisCardProps {
  breakdown: ReasonBreakdown;
  onPressFillMissing: () => void;
}

// Análise de motivos separando Atrito / Procrastinação, Imprevisto / Exceção e Sem motivo
export function ReasonsAnalysisCard({
  breakdown,
  onPressFillMissing,
}: ReasonsAnalysisCardProps) {
  const { colors } = useTheme();

  if (breakdown.totalIssues === 0) {
    return (
      <View
        style={[
          styles.card,
          { backgroundColor: colors.bg, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.title, { color: colors.text }]}>
          Análise de motivos
        </Text>
        <Text style={[styles.emptyText, { color: colors.textMuted }]}>
          Nenhuma atividade foi pulada ou marcada como não feita neste período.
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.bg, borderColor: colors.border },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Análise de motivos
        </Text>
        <Text style={[styles.totalLabel, { color: colors.textMuted }]}>
          {breakdown.totalIssues}{' '}
          {breakdown.totalIssues === 1 ? 'ocorrência' : 'puladas / não feitas'}
        </Text>
      </View>

      {/* Barra proporcional Atrito vs Imprevisto vs Sem motivo */}
      <View style={styles.splitBlock}>
        <View style={[styles.track, { backgroundColor: colors.surfaceSubtle }]}>
          {breakdown.frictionPct > 0 ? (
            <View
              style={[
                styles.segment,
                {
                  width: `${breakdown.frictionPct}%`,
                  backgroundColor: colors.danger,
                },
              ]}
            />
          ) : null}
          {breakdown.exceptionPct > 0 ? (
            <View
              style={[
                styles.segment,
                {
                  width: `${breakdown.exceptionPct}%`,
                  backgroundColor: colors.warning,
                },
              ]}
            />
          ) : null}
          {breakdown.missingPct > 0 ? (
            <View
              style={[
                styles.segment,
                {
                  width: `${breakdown.missingPct}%`,
                  backgroundColor: colors.borderStrong,
                },
              ]}
            />
          ) : null}
        </View>

        <View style={styles.legend}>
          {breakdown.frictionCount > 0 ? (
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: colors.danger }]} />
              <Text style={[styles.legendStrong, { color: colors.danger }]}>
                Atrito · {breakdown.frictionPct}% ({breakdown.frictionCount}x)
              </Text>
            </View>
          ) : null}

          {breakdown.exceptionCount > 0 ? (
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: colors.warning }]} />
              <Text style={[styles.legendStrong, { color: colors.warning }]}>
                Imprevisto · {breakdown.exceptionPct}% ({breakdown.exceptionCount}x)
              </Text>
            </View>
          ) : null}

          {breakdown.missingCount > 0 ? (
            <View style={styles.legendItem}>
              <View
                style={[styles.dot, { backgroundColor: colors.borderStrong }]}
              />
              <Text style={[styles.legendMuted, { color: colors.textMuted }]}>
                Sem motivo · {breakdown.missingPct}% ({breakdown.missingCount}x)
              </Text>
            </View>
          ) : null}
        </View>
      </View>

      {/* Alerta discreto quando existem tarefas não feitas sem motivo informado */}
      {breakdown.missingCount > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Preencher motivos pendentes"
          onPress={onPressFillMissing}
          style={({ pressed }) => [
            styles.missingBanner,
            {
              backgroundColor: colors.warningSoft,
              borderColor: colors.warning,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <Text style={[styles.missingText, { color: colors.text }]}>
            {breakdown.missingCount}{' '}
            {breakdown.missingCount === 1
              ? 'tarefa está sem motivo informado'
              : 'tarefas estão sem motivo informado'}
          </Text>
          <Text style={[styles.missingAction, { color: colors.warning }]}>
            Preencher →
          </Text>
        </Pressable>
      ) : null}

      {/* Ranking dos motivos registrados */}
      {breakdown.topReasons.length > 0 ? (
        <View style={styles.list}>
          {breakdown.topReasons.map((reason, index) => (
            <MetasReasonStatRow
              key={reason.key}
              name={reason.name}
              kind={reason.kind}
              count={reason.count}
              isLast={index === breakdown.topReasons.length - 1}
            />
          ))}
        </View>
      ) : null}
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
  header: {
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
  totalLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  emptyText: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 20,
  },
  splitBlock: {
    gap: spacing[2],
  },
  track: {
    flexDirection: 'row',
    width: '100%',
    height: 12,
    borderRadius: radii.full,
    overflow: 'hidden',
    gap: 2,
  },
  segment: {
    height: '100%',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[3],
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
  legendStrong: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  legendMuted: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  missingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
    padding: spacing[3],
    borderWidth: 1,
    borderRadius: radii.md,
  },
  missingText: {
    flex: 1,
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  missingAction: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  list: {
    gap: spacing[3],
  },
});
