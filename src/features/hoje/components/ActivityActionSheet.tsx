import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowRightCircle, CheckCircle2, Pencil, Trash2, XCircle } from 'lucide-react-native';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { MetasButton } from '@/components/ui/MetasButton';
import { MetasSheetTitle } from '@/components/ui/MetasSheetTitle';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';
import { DailyEntryView } from '../types';

export interface ActivityActionSheetProps {
  entry: DailyEntryView | null;
  onClose: () => void;
  onToggleComplete: (entry: DailyEntryView) => void;
  onSkip: (entry: DailyEntryView) => void;
  onMarkMissed: (entry: DailyEntryView) => void;
  onEdit: (entry: DailyEntryView) => void;
  onDeleteOneOff: (entry: DailyEntryView) => void;
}

// Menu contextual aberto pelo botão "⋮" de uma atividade na tela Hoje
export function ActivityActionSheet({
  entry,
  onClose,
  onToggleComplete,
  onSkip,
  onMarkMissed,
  onEdit,
  onDeleteOneOff,
}: ActivityActionSheetProps) {
  const { colors } = useTheme();

  if (!entry) return null;

  const subtitle = entry.entryType === 'one_off' ? 'Tarefa pontual' : 'Rotina fixa do dia';

  return (
    <BottomSheetModal visible={Boolean(entry)} onClose={onClose}>
      <MetasSheetTitle title={entry.title} subtitle={subtitle} onClose={onClose} />

      <View style={styles.list}>
        <ActionRow
          icon={<CheckCircle2 size={22} color={colors.success} strokeWidth={2} />}
          label={entry.status === 'done' ? 'Reabrir como pendente' : 'Marcar como concluída'}
          onPress={() => {
            onClose();
            onToggleComplete(entry);
          }}
        />

        <ActionRow
          icon={<ArrowRightCircle size={22} color={colors.warning} strokeWidth={2} />}
          label="Pular hoje (registrar motivo)"
          onPress={() => {
            onClose();
            onSkip(entry);
          }}
        />

        <ActionRow
          icon={<XCircle size={22} color={colors.danger} strokeWidth={2} />}
          label="Marcar como não feita (registrar motivo)"
          onPress={() => {
            onClose();
            onMarkMissed(entry);
          }}
        />

        {entry.entryType === 'one_off' ? (
          <>
            <ActionRow
              icon={<Pencil size={20} color={colors.primary} strokeWidth={2} />}
              label="Editar tarefa pontual"
              onPress={() => {
                onClose();
                onEdit(entry);
              }}
            />

            <ActionRow
              icon={<Trash2 size={20} color={colors.danger} strokeWidth={2} />}
              label="Excluir tarefa pontual"
              tone="danger"
              onPress={() => {
                onClose();
                onDeleteOneOff(entry);
              }}
            />
          </>
        ) : null}
      </View>

      <View style={styles.footer}>
        <MetasButton label="Cancelar" variant="ghost" fullWidth onPress={onClose} />
      </View>
    </BottomSheetModal>
  );
}

function ActionRow({
  icon,
  label,
  tone = 'default',
  onPress,
}: {
  icon: React.ReactNode;
  label: string;
  tone?: 'default' | 'danger';
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.actionRow,
        {
          backgroundColor: pressed ? colors.surfaceSubtle : colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      {icon}
      <Text
        style={[
          styles.actionLabel,
          { color: tone === 'danger' ? colors.danger : colors.text },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: spacing[2],
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    minHeight: touchTargets.min,
    paddingVertical: spacing[3],
    paddingHorizontal: spacing[4],
    borderWidth: 1,
    borderRadius: radii.md,
  },
  actionLabel: {
    flex: 1,
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  footer: {
    marginTop: spacing[4],
  },
});
