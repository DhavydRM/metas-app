import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { MetasButton } from '@/components/ui/MetasButton';
import { MetasReasonChip } from '@/components/ui/MetasReasonChip';
import { MetasSheetTitle } from '@/components/ui/MetasSheetTitle';
import { MetasTag } from '@/components/ui/MetasTag';
import { MetasTextField } from '@/components/ui/MetasTextField';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';
import { getVisibleReasonNote } from '../logic';
import { DailyEntryView, ReasonCategory } from '../types';

export interface RegisterReasonSheetProps {
  visible: boolean;
  entry: DailyEntryView | null;
  targetStatus: 'skipped' | 'missed';
  reasons: ReasonCategory[];
  onClose: () => void;
  onConfirm: (payload: {
    entry: DailyEntryView;
    status: 'skipped' | 'missed';
    reasonId: string;
    reasonNote: string | null;
  }) => Promise<void>;
}

// Bottom Sheet — Registrar Motivo (Tela 03 aprovada no Doop)
export function RegisterReasonSheet({
  visible,
  entry,
  targetStatus,
  reasons,
  onClose,
  onConfirm,
}: RegisterReasonSheetProps) {
  const { colors } = useTheme();
  const [selectedReasonId, setSelectedReasonId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  const exceptionReasons = reasons.filter((r) => r.kind === 'exception');
  const frictionReasons = reasons.filter((r) => r.kind === 'friction');

  useEffect(() => {
    if (!visible || !entry) return;
    setSelectedReasonId(entry.reasonId ?? null);
    setNote(getVisibleReasonNote(entry.reasonNote) ?? '');
  }, [visible, entry]);

  if (!entry) return null;

  const handleConfirm = async () => {
    if (!selectedReasonId) return;
    try {
      setSaving(true);
      await onConfirm({
        entry,
        status: targetStatus,
        reasonId: selectedReasonId,
        reasonNote: note.trim() || null,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const statusTagLabel = targetStatus === 'skipped' ? 'Pular hoje' : 'Não feita';
  const statusTagTone = targetStatus === 'skipped' ? 'warning' : 'danger';

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <MetasSheetTitle
        title="Registrar motivo"
        subtitle="Selecione 1 motivo para os seus relatórios."
        onClose={onClose}
      />

      <View style={styles.body}>
        <View
          style={[
            styles.contextBar,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text numberOfLines={2} style={[styles.contextTitle, { color: colors.text }]}>
            {entry.title}
          </Text>
          <MetasTag label={statusTagLabel} tone={statusTagTone} />
        </View>

        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: colors.warning }]}>
            IMPREVISTO / EXCEÇÃO
          </Text>
          <View style={styles.chipsWrap}>
            {exceptionReasons.map((reason) => (
              <MetasReasonChip
                key={reason.id}
                label={reason.name}
                kind="exception"
                selected={selectedReasonId === reason.id}
                onPress={() => setSelectedReasonId(reason.id)}
              />
            ))}
          </View>
        </View>

        <View style={styles.group}>
          <Text style={[styles.groupTitle, { color: colors.danger }]}>
            ATRITO / PROCRASTINAÇÃO
          </Text>
          <View style={styles.chipsWrap}>
            {frictionReasons.map((reason) => (
              <MetasReasonChip
                key={reason.id}
                label={reason.name}
                kind="friction"
                selected={selectedReasonId === reason.id}
                onPress={() => setSelectedReasonId(reason.id)}
              />
            ))}
          </View>
        </View>

        <MetasTextField
          label="Observação curta (opcional)"
          placeholder="Ex.: Retornei tarde da viagem"
          value={note}
          onChangeText={setNote}
          maxLength={140}
        />

        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <MetasButton
            label="Confirmar motivo"
            variant="primary"
            size="md"
            fullWidth
            disabled={!selectedReasonId || saving}
            onPress={handleConfirm}
          />
          <MetasButton
            label="Cancelar"
            variant="ghost"
            size="sm"
            fullWidth
            onPress={onClose}
          />
        </View>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing[4],
  },
  contextBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: radii.md,
  },
  contextTitle: {
    flex: 1,
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 21,
  },
  group: {
    gap: 6,
  },
  groupTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
    letterSpacing: 0.3,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  footer: {
    paddingTop: spacing[3],
    borderTopWidth: 1,
    gap: 6,
  },
});
