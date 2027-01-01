import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MetasProgressBar } from '@/components/ui/MetasProgressBar';
import { MetasTag } from '@/components/ui/MetasTag';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';
import {
  formatDateShortBR,
  formatLinkedRoutinesCount,
  formatSubgoalsProgressLabel,
} from '../logic';
import { GoalWithDetails } from '../types';

interface MetasGoalCardProps {
  goal: GoalWithDetails;
  onPress: () => void;
}

// Card de Meta SMART fiel ao componente MetasGoalCard do Design System no Doop
export function MetasGoalCard({ goal, onPress }: MetasGoalCardProps) {
  const { colors } = useTheme();
  const isSuccess =
    goal.status === 'completed' ||
    (goal.progress.total > 0 && goal.progress.percentage === 100);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Meta ${goal.title}, ${goal.progress.percentage}% concluída`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: pressed ? colors.surface : colors.bg,
          borderColor: colors.border,
        },
      ]}
    >
      {/* Topo: Categoria (ou status quando sem categoria) + Prazo */}
      <View style={styles.topRow}>
        <View style={styles.badgeWrap}>
          {goal.category ? (
            <MetasTag
              label={goal.category}
              tone={goal.status === 'completed' ? 'success' : 'primary'}
            />
          ) : (
            <MetasTag
              label={goal.status === 'completed' ? 'Concluída' : 'Sem categoria'}
              tone={goal.status === 'completed' ? 'success' : 'neutral'}
            />
          )}
        </View>
        <Text style={[styles.deadline, { color: colors.textMuted }]}>
          Prazo: {formatDateShortBR(goal.deadline)}
        </Text>
      </View>

      {/* Título da meta */}
      <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
        {goal.title}
      </Text>

      {/* Progresso pelas submetas */}
      <MetasProgressBar
        progress={goal.progress.percentage}
        label={formatSubgoalsProgressLabel(goal.progress)}
        value={`${goal.progress.percentage}%`}
        tone={isSuccess ? 'success' : 'primary'}
      />

      {/* Rodapé com contagem de rotinas vinculadas e atalho */}
      <View style={[styles.footer, { borderTopColor: colors.surfaceSubtle }]}>
        <Text style={[styles.linkedText, { color: colors.textMuted }]}>
          {formatLinkedRoutinesCount(goal.linkedRoutines.length)}
        </Text>
        <Text style={[styles.ctaText, { color: colors.primary }]}>
          Ver submetas →
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing[4],
    gap: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  badgeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  deadline: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.lg,
    lineHeight: 24,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
    borderTopWidth: 1,
    paddingTop: 10,
  },
  linkedText: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  ctaText: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
});
