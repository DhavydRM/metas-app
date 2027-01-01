import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowRight, Clock } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';
import { YesterdayPendingSummary } from '../types';

export interface YesterdayPendingBannerProps {
  summary: YesterdayPendingSummary;
  onPressReview: () => void;
}

// Bloco único de pendências de ontem (Ajuste 3): reúne rotinas sem motivo + pontuais
export function YesterdayPendingBanner({
  summary,
  onPressReview,
}: YesterdayPendingBannerProps) {
  const { colors } = useTheme();

  if (summary.totalCount <= 0) return null;

  const parts: string[] = [];
  if (summary.routinesWithoutReason.length > 0) {
    parts.push(`${summary.routinesWithoutReason.length} sem motivo`);
  }
  if (summary.unfinishedOneOffs.length > 0) {
    const n = summary.unfinishedOneOffs.length;
    parts.push(`${n} ${n === 1 ? 'pontual' : 'pontuais'}`);
  }

  const title =
    summary.totalCount === 1
      ? '1 tarefa pendente de ontem'
      : `${summary.totalCount} tarefas pendentes de ontem`;

  return (
    <Pressable
      onPress={onPressReview}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${parts.join(', ')}. Revisar`}
      style={({ pressed }) => [
        styles.banner,
        {
          backgroundColor: colors.warningSoft,
          borderColor: colors.warning,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View style={styles.left}>
        <View style={[styles.iconBox, { backgroundColor: colors.bg }]}>
          <Clock size={20} color={colors.warning} strokeWidth={2} />
        </View>
        <View style={styles.copy}>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {parts.join(' · ')}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.ctaPill,
          {
            backgroundColor: colors.bg,
            borderColor: colors.warning,
          },
        ]}
      >
        <Text style={[styles.ctaText, { color: colors.warning }]}>Revisar</Text>
        <ArrowRight size={14} color={colors.warning} strokeWidth={2.3} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
    paddingVertical: 14,
    paddingHorizontal: spacing[4],
    borderWidth: 1,
    borderRadius: radii.lg,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  copy: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  subtitle: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  ctaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderRadius: radii.sm,
  },
  ctaText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
});
