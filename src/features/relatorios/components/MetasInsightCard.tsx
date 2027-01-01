import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';
import { ReportInsight } from '../types';

interface MetasInsightCardProps {
  insight: ReportInsight;
  onAction: (insight: ReportInsight) => void;
}

// Cartão acionável de "O que posso melhorar" gerado por regras locais determinísticas
export function MetasInsightCard({ insight, onAction }: MetasInsightCardProps) {
  const { colors } = useTheme();

  const palette =
    insight.tone === 'danger'
      ? { accent: colors.danger, soft: colors.dangerSoft }
      : insight.tone === 'warning'
        ? { accent: colors.warning, soft: colors.warningSoft }
        : { accent: colors.primary, soft: colors.primarySoft };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
          borderLeftColor: palette.accent,
        },
      ]}
    >
      <View style={[styles.badge, { backgroundColor: palette.soft }]}>
        <Text style={[styles.badgeText, { color: palette.accent }]}>
          {insight.badge}
        </Text>
      </View>

      <Text style={[styles.title, { color: colors.text }]}>{insight.title}</Text>
      <Text style={[styles.body, { color: colors.textSecondary }]}>
        {insight.body}
      </Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={insight.actionLabel}
        onPress={() => onAction(insight)}
        style={({ pressed }) => [
          styles.actionButton,
          { opacity: pressed ? 0.72 : 1 },
        ]}
      >
        <Text style={[styles.actionLabel, { color: colors.primary }]}>
          {insight.actionLabel}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    padding: spacing[4],
    borderWidth: 1,
    borderLeftWidth: 4,
    borderRadius: radii.lg,
    gap: spacing[2],
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.full,
  },
  badgeText: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  body: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 21,
  },
  actionButton: {
    alignSelf: 'flex-start',
    minHeight: 40,
    justifyContent: 'center',
    paddingTop: 2,
  },
  actionLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
});
