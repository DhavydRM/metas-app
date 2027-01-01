import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowDown, ArrowUp, Check, Pencil } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';
import { formatDateShortBR } from '../logic';
import { Subgoal } from '../types';

interface MetasSubgoalRowProps {
  subgoal: Subgoal;
  mode: 'normal' | 'reorder';
  isFirst: boolean;
  isLast: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}

// Linha de submeta com check direto (28dp em área tocável de 48dp), edição rápida
// e modo Reordenar com botões explícitos ↑ / ↓ de 48dp × 48dp
export function MetasSubgoalRow({
  subgoal,
  mode,
  isFirst,
  isLast,
  onToggle,
  onEdit,
  onMoveUp,
  onMoveDown,
}: MetasSubgoalRowProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.row,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
        },
      ]}
    >
      {/* Faixa esquerda: check direto acessível */}
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: subgoal.isCompleted }}
        accessibilityLabel={`${subgoal.isCompleted ? 'Desmarcar' : 'Concluir'} submeta ${subgoal.title}`}
        disabled={mode === 'reorder'}
        onPress={onToggle}
        style={styles.checkHitArea}
      >
        <View
          style={[
            styles.circle,
            subgoal.isCompleted
              ? { backgroundColor: colors.success, borderColor: colors.success }
              : { backgroundColor: colors.bg, borderColor: colors.borderStrong },
          ]}
        >
          {subgoal.isCompleted ? (
            <Check size={16} color={colors.textInverse} strokeWidth={2.5} />
          ) : null}
        </View>
      </Pressable>

      {/* Conteúdo central: título + prazo opcional */}
      <View style={styles.body}>
        <Text
          style={[
            styles.title,
            { color: subgoal.isCompleted ? colors.textSecondary : colors.text },
          ]}
        >
          {subgoal.title}
        </Text>
        {subgoal.deadline ? (
          <Text style={[styles.deadline, { color: colors.textMuted }]}>
            Prazo: {formatDateShortBR(subgoal.deadline)}
          </Text>
        ) : null}
      </View>

      {/* Ação direita: editar (modo normal) ou botões explícitos ↑ / ↓ (modo reordenar) */}
      {mode === 'normal' ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Editar submeta ${subgoal.title}`}
          onPress={onEdit}
          style={({ pressed }) => [
            styles.editButton,
            pressed && { backgroundColor: colors.surface },
          ]}
        >
          <Pencil size={18} color={colors.textMuted} strokeWidth={2} />
        </Pressable>
      ) : (
        <View style={styles.reorderGroup}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Mover ${subgoal.title} para cima`}
            accessibilityState={{ disabled: isFirst }}
            disabled={isFirst}
            onPress={onMoveUp}
            style={({ pressed }) => [
              styles.moveButton,
              {
                backgroundColor: isFirst
                  ? colors.surface
                  : pressed
                    ? colors.surfaceSubtle
                    : colors.bg,
                borderColor: isFirst ? colors.border : colors.borderStrong,
                opacity: isFirst ? 0.5 : 1,
              },
            ]}
          >
            <ArrowUp
              size={18}
              color={isFirst ? colors.textMuted : colors.text}
              strokeWidth={2.2}
            />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Mover ${subgoal.title} para baixo`}
            accessibilityState={{ disabled: isLast }}
            disabled={isLast}
            onPress={onMoveDown}
            style={({ pressed }) => [
              styles.moveButton,
              {
                backgroundColor: isLast
                  ? colors.surface
                  : pressed
                    ? colors.surfaceSubtle
                    : colors.bg,
                borderColor: isLast ? colors.border : colors.borderStrong,
                opacity: isLast ? 0.5 : 1,
              },
            ]}
          >
            <ArrowDown
              size={18}
              color={isLast ? colors.textMuted : colors.text}
              strokeWidth={2.2}
            />
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    width: '100%',
    minHeight: 64,
    paddingVertical: 10,
    paddingLeft: 6,
    paddingRight: 10,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  checkHitArea: {
    width: touchTargets.min,
    height: touchTargets.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 28,
    height: 28,
    borderRadius: radii.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  deadline: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  editButton: {
    width: 44,
    height: 44,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reorderGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  moveButton: {
    width: touchTargets.min,
    height: touchTargets.min,
    borderRadius: radii.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
