import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Archive, ArchiveRestore, CheckCircle2, Pencil, RotateCcw, Trash2 } from 'lucide-react-native';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { MetasButton } from '@/components/ui/MetasButton';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';
import { GoalStatus } from '../types';

interface GoalMenuSheetProps {
  visible: boolean;
  goalTitle: string;
  status: GoalStatus;
  onClose: () => void;
  onEdit: () => void;
  onToggleComplete: () => void;
  onToggleArchive: () => void;
  onRequestDelete: () => void;
}

// Tela 08 · Menu da Meta (⋮) com ações de editar, concluir/reabrir, arquivar/desarquivar e excluir
export function GoalMenuSheet({
  visible,
  goalTitle,
  status,
  onClose,
  onEdit,
  onToggleComplete,
  onToggleArchive,
  onRequestDelete,
}: GoalMenuSheetProps) {
  const { colors } = useTheme();
  const isCompleted = status === 'completed';
  const isArchived = status === 'archived';

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.content}>
        <View style={[styles.header, { borderBottomColor: colors.border }]}>
          <Text style={[styles.eyebrow, { color: colors.textMuted }]}>
            OPÇÕES DA META
          </Text>
          <Text style={[styles.goalTitle, { color: colors.text }]} numberOfLines={2}>
            {goalTitle}
          </Text>
        </View>

        <View style={styles.menuList}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              onClose();
              onEdit();
            }}
            style={({ pressed }) => [
              styles.menuItem,
              pressed && { backgroundColor: colors.surface },
            ]}
          >
            <Pencil size={20} color={colors.textSecondary} strokeWidth={1.9} />
            <Text style={[styles.menuLabel, { color: colors.text }]}>Editar meta</Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              onClose();
              onToggleComplete();
            }}
            style={({ pressed }) => [
              styles.menuItem,
              pressed && { backgroundColor: colors.surface },
            ]}
          >
            {isCompleted ? (
              <RotateCcw size={20} color={colors.primary} strokeWidth={1.9} />
            ) : (
              <CheckCircle2 size={20} color={colors.success} strokeWidth={1.9} />
            )}
            <Text style={[styles.menuLabel, { color: colors.text }]}>
              {isCompleted ? 'Reabrir meta' : 'Concluir meta'}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              onClose();
              onToggleArchive();
            }}
            style={({ pressed }) => [
              styles.menuItem,
              pressed && { backgroundColor: colors.surface },
            ]}
          >
            {isArchived ? (
              <ArchiveRestore size={20} color={colors.textSecondary} strokeWidth={1.9} />
            ) : (
              <Archive size={20} color={colors.textSecondary} strokeWidth={1.9} />
            )}
            <Text style={[styles.menuLabel, { color: colors.text }]}>
              {isArchived ? 'Desarquivar meta' : 'Arquivar meta'}
            </Text>
          </Pressable>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <Pressable
            accessibilityRole="button"
            onPress={() => {
              onClose();
              onRequestDelete();
            }}
            style={({ pressed }) => [
              styles.menuItem,
              pressed && { backgroundColor: colors.dangerSoft },
            ]}
          >
            <Trash2 size={20} color={colors.danger} strokeWidth={1.9} />
            <Text style={[styles.menuLabelDanger, { color: colors.danger }]}>
              Excluir meta
            </Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <MetasButton
            label="Cancelar"
            variant="secondary"
            fullWidth
            onPress={onClose}
          />
        </View>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing[2],
  },
  header: {
    gap: 2,
    paddingBottom: spacing[4],
    borderBottomWidth: 1,
  },
  eyebrow: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
    letterSpacing: 0.4,
  },
  goalTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  menuList: {
    paddingVertical: spacing[1],
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    minHeight: 52,
    paddingHorizontal: spacing[2],
    borderRadius: radii.md,
  },
  menuLabel: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  menuLabelDanger: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  divider: {
    height: 1,
    marginVertical: spacing[2],
  },
  footer: {
    paddingTop: spacing[2],
  },
});
