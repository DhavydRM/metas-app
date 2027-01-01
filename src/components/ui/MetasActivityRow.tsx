import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowRight, Check, MoreVertical, X } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';

export type ActivityRowStatus = 'pending' | 'done' | 'skipped' | 'missed';

export interface MetasActivityRowProps {
  title: string;
  status: ActivityRowStatus;
  reasonLabel?: string | null;
  tags?: React.ReactNode;
  onToggleComplete: () => void;
  onOpenMenu: () => void;
}

// Linha de atividade diária nos 4 estados do Design System: pending, done, skipped e missed
export function MetasActivityRow({
  title,
  status,
  reasonLabel,
  tags,
  onToggleComplete,
  onOpenMenu,
}: MetasActivityRowProps) {
  const { colors } = useTheme();

  const containerColors =
    status === 'skipped'
      ? { bg: colors.warningSoft, border: colors.warning }
      : status === 'missed'
        ? { bg: colors.dangerSoft, border: colors.danger }
        : { bg: colors.bg, border: colors.border };

  const reasonColor = status === 'skipped' ? colors.warning : colors.danger;

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: containerColors.bg,
          borderColor: containerColors.border,
        },
      ]}
    >
      {/* Área de toque ≥ 48dp (32dp + hitSlop 8dp) para concluir ou reabrir com 1 toque */}
      <Pressable
        onPress={onToggleComplete}
        accessibilityRole="checkbox"
        accessibilityLabel={`${title}, ${status === 'done' ? 'concluída' : 'marcar como concluída'}`}
        accessibilityState={{ checked: status === 'done' }}
        hitSlop={8}
        style={styles.checkLane}
      >
        {status === 'pending' && (
          <View
            style={[
              styles.circle,
              {
                backgroundColor: colors.bg,
                borderWidth: 2,
                borderColor: colors.borderStrong,
              },
            ]}
          />
        )}
        {status === 'done' && (
          <View style={[styles.circle, { backgroundColor: colors.success }]}>
            <Check size={16} color={colors.textInverse} strokeWidth={2.5} />
          </View>
        )}
        {status === 'skipped' && (
          <View style={[styles.circle, { backgroundColor: colors.warning }]}>
            <ArrowRight size={15} color={colors.textInverse} strokeWidth={2.4} />
          </View>
        )}
        {status === 'missed' && (
          <View style={[styles.circle, { backgroundColor: colors.danger }]}>
            <X size={15} color={colors.textInverse} strokeWidth={2.5} />
          </View>
        )}
      </Pressable>

      <Pressable onPress={onToggleComplete} style={styles.body}>
        <Text
          style={[
            styles.title,
            {
              color: status === 'done' ? colors.textMuted : colors.text,
              textDecorationLine: status === 'done' ? 'line-through' : 'none',
            },
          ]}
        >
          {title}
        </Text>
        {tags ? <View style={styles.tags}>{tags}</View> : null}
        {reasonLabel ? (
          <Text style={[styles.reason, { color: reasonColor }]}>{reasonLabel}</Text>
        ) : null}
      </Pressable>

      {/* Menu contextual "⋮" com área de toque ≥ 48dp */}
      <Pressable
        onPress={onOpenMenu}
        accessibilityRole="button"
        accessibilityLabel={`Mais opções para ${title}`}
        hitSlop={8}
        style={styles.moreBtn}
      >
        <MoreVertical size={20} color={colors.textMuted} strokeWidth={2} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
    width: '100%',
    minHeight: 60,
    paddingTop: 14,
    paddingRight: 10,
    paddingBottom: 14,
    paddingLeft: 14,
    borderWidth: 1,
    borderRadius: radii.md,
  },
  checkLane: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 28,
    height: 28,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 6,
    paddingTop: 3,
  },
  title: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  reason: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  moreBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
  },
});
