import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Trash2, X } from 'lucide-react-native';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { MetasButton } from '@/components/ui/MetasButton';
import { MetasCleanField } from '@/components/ui/MetasCleanField';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';
import {
  formatIsoToInputBR,
  maskDateInputBR,
  parseDateInputBRToIso,
} from '../logic';

interface SubgoalFormSheetProps {
  visible: boolean;
  mode: 'create' | 'edit';
  initialTitle?: string;
  initialDeadlineIso?: string | null;
  onClose: () => void;
  onSave: (data: { title: string; deadline: string | null }) => void | Promise<void>;
  onDelete?: () => void | Promise<void>;
}

// Tela 06 · Bottom Sheet — Nova / Editar Submeta (campos limpos, sem dicas ou exemplos)
export function SubgoalFormSheet({
  visible,
  mode,
  initialTitle = '',
  initialDeadlineIso = null,
  onClose,
  onSave,
  onDelete,
}: SubgoalFormSheetProps) {
  const { colors } = useTheme();
  const [title, setTitle] = useState(initialTitle);
  const [deadlineInput, setDeadlineInput] = useState(formatIsoToInputBR(initialDeadlineIso));
  const [titleError, setTitleError] = useState<string | undefined>();
  const [deadlineError, setDeadlineError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setTitle(initialTitle);
      setDeadlineInput(formatIsoToInputBR(initialDeadlineIso));
      setTitleError(undefined);
      setDeadlineError(undefined);
      setSaving(false);
    }
  }, [visible, initialTitle, initialDeadlineIso]);

  const handleSave = async () => {
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setTitleError('Informe o título da submeta.');
      return;
    }

    let deadlineIso: string | null = null;
    if (deadlineInput.trim().length > 0) {
      const parsed = parseDateInputBRToIso(deadlineInput);
      if (!parsed) {
        setDeadlineError('Informe uma data válida (DD/MM/AAAA).');
        return;
      }
      deadlineIso = parsed;
    }

    setSaving(true);
    try {
      await onSave({ title: trimmedTitle, deadline: deadlineIso });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    setSaving(true);
    try {
      await onDelete();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            {mode === 'edit' ? 'Editar submeta' : 'Nova submeta'}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar"
            onPress={onClose}
            style={styles.closeButton}
          >
            <X size={20} color={colors.textMuted} strokeWidth={2} />
          </Pressable>
        </View>

        <View style={styles.fields}>
          <MetasCleanField
            label="Título da submeta *"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (titleError) setTitleError(undefined);
            }}
            error={titleError}
            autoFocus={mode === 'create'}
          />

          <MetasCleanField
            label="Prazo (opcional)"
            kind="date"
            value={deadlineInput}
            placeholder="DD/MM/AAAA"
            onChangeText={(text) => {
              setDeadlineInput(maskDateInputBR(text));
              if (deadlineError) setDeadlineError(undefined);
            }}
            error={deadlineError}
          />
        </View>

        <View style={styles.actionsRow}>
          <View style={styles.actionCol}>
            <MetasButton
              label="Cancelar"
              variant="secondary"
              fullWidth
              disabled={saving}
              onPress={onClose}
            />
          </View>
          <View style={styles.actionCol}>
            <MetasButton
              label="Salvar"
              variant="primary"
              fullWidth
              disabled={saving}
              onPress={handleSave}
            />
          </View>
        </View>

        {mode === 'edit' && onDelete ? (
          <View style={[styles.deleteSection, { borderTopColor: colors.border }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Excluir submeta"
              disabled={saving}
              onPress={handleDelete}
              style={({ pressed }) => [
                styles.deleteButton,
                pressed && { backgroundColor: colors.dangerSoft },
              ]}
            >
              <Trash2 size={18} color={colors.danger} strokeWidth={1.9} />
              <Text style={[styles.deleteLabel, { color: colors.danger }]}>
                Excluir submeta
              </Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing[5],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xl,
    lineHeight: 27,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fields: {
    gap: spacing[4],
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing[3],
    paddingTop: spacing[1],
  },
  actionCol: {
    flex: 1,
  },
  deleteSection: {
    borderTopWidth: 1,
    paddingTop: spacing[2],
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    width: '100%',
    minHeight: touchTargets.min,
    borderRadius: radii.md,
  },
  deleteLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 20,
  },
});
