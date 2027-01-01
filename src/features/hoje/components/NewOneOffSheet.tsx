import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { MetasButton } from '@/components/ui/MetasButton';
import { MetasFilterChip } from '@/components/ui/MetasFilterChip';
import { MetasSheetTitle } from '@/components/ui/MetasSheetTitle';
import { MetasTextField } from '@/components/ui/MetasTextField';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, spacing } from '@/theme/tokens';
import { formatCompactDatePtBr } from '../dateUtils';
import { DailyEntryView, GoalOption, PeriodOfDay } from '../types';

export interface NewOneOffSheetProps {
  visible: boolean;
  targetDate: string;
  isToday: boolean;
  goals: GoalOption[];
  editingEntry?: DailyEntryView | null;
  onClose: () => void;
  onSubmit: (payload: {
    title: string;
    periodOfDay: PeriodOfDay;
    goalId: string | null;
  }) => Promise<void>;
}

// Bottom Sheet — Nova / Editar Tarefa Pontual (Tela 02 aprovada no Doop)
export function NewOneOffSheet({
  visible,
  targetDate,
  isToday,
  goals,
  editingEntry,
  onClose,
  onSubmit,
}: NewOneOffSheetProps) {
  const { colors } = useTheme();
  const [title, setTitle] = useState('');
  const [periodOfDay, setPeriodOfDay] = useState<PeriodOfDay>('anytime');
  const [goalId, setGoalId] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    if (editingEntry) {
      setTitle(editingEntry.title);
      setPeriodOfDay(editingEntry.periodOfDay);
      setGoalId(editingEntry.goalId);
    } else {
      setTitle('');
      setPeriodOfDay('anytime');
      setGoalId(null);
    }
    setError(undefined);
  }, [visible, editingEntry]);

  const handleSave = async () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Informe o que você precisa fazer.');
      return;
    }

    try {
      setSaving(true);
      await onSubmit({ title: trimmed, periodOfDay, goalId });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const compactDate = formatCompactDatePtBr(targetDate);
  const subtitle = isToday ? `Para hoje · ${compactDate}` : `Para ${compactDate}`;

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <MetasSheetTitle
        title={editingEntry ? 'Editar tarefa pontual' : 'Nova tarefa pontual'}
        subtitle={subtitle}
        onClose={onClose}
      />

      <View style={styles.body}>
        <MetasTextField
          label="O que você precisa fazer?"
          placeholder="Ex.: Enviar documentos do IR"
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            if (error) setError(undefined);
          }}
          helper="Fica marcada como Pontual e aparece apenas neste dia."
          error={error}
          autoFocus={!editingEntry}
          returnKeyType="done"
        />

        {/* Grade 2×2 para período do dia (alvos ≥ 48dp) */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>
            Período do dia
          </Text>
          <View style={styles.gridRow}>
            <MetasFilterChip
              label="Qualquer hora"
              selected={periodOfDay === 'anytime'}
              onPress={() => setPeriodOfDay('anytime')}
              fullWidth
            />
            <MetasFilterChip
              label="Manhã"
              selected={periodOfDay === 'morning'}
              onPress={() => setPeriodOfDay('morning')}
              fullWidth
            />
          </View>
          <View style={styles.gridRow}>
            <MetasFilterChip
              label="Tarde"
              selected={periodOfDay === 'afternoon'}
              onPress={() => setPeriodOfDay('afternoon')}
              fullWidth
            />
            <MetasFilterChip
              label="Noite"
              selected={periodOfDay === 'night'}
              onPress={() => setPeriodOfDay('night')}
              fullWidth
            />
          </View>
        </View>

        {/* Vínculo opcional com Meta SMART */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>
            Vincular a uma meta (opcional)
          </Text>
          <View style={styles.chipsWrap}>
            <MetasFilterChip
              label="Nenhuma"
              selected={goalId === null}
              onPress={() => setGoalId(null)}
            />
            {goals.map((goal) => (
              <MetasFilterChip
                key={goal.id}
                label={goal.title}
                selected={goalId === goal.id}
                onPress={() => setGoalId(goal.id)}
              />
            ))}
          </View>
        </View>

        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <MetasButton
            label={
              editingEntry
                ? 'Salvar alterações'
                : isToday
                  ? 'Adicionar a hoje'
                  : 'Adicionar ao dia'
            }
            variant="primary"
            size="md"
            fullWidth
            disabled={saving}
            onPress={handleSave}
          />
          <MetasButton
            label="Cancelar"
            variant="ghost"
            size="md"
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
    gap: spacing[5],
  },
  section: {
    gap: spacing[2],
  },
  sectionLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  footer: {
    paddingTop: spacing[4],
    borderTopWidth: 1,
    gap: spacing[2],
  },
});
