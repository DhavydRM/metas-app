import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { MetasButton } from '@/components/ui/MetasButton';
import { MetasCleanField } from '@/components/ui/MetasCleanField';
import { MetasFilterChip } from '@/components/ui/MetasFilterChip';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';
import { PERIOD_OF_DAY_OPTIONS, WEEKDAYS } from '../constants';
import { DraftRoutineInput, PeriodOfDay } from '../types';

interface QuickRoutineSheetProps {
  visible: boolean;
  onClose: () => void;
  onSave: (routine: DraftRoutineInput) => void;
}

// Bottom sheet rápido acionado por "+ Adicionar rotina" dentro do bloco "A · Alcançável"
// da tela Nova/Editar Meta SMART para criar rotinas já vinculadas automaticamente à meta
export function QuickRoutineSheet({
  visible,
  onClose,
  onSave,
}: QuickRoutineSheetProps) {
  const { colors } = useTheme();
  const [title, setTitle] = useState('');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [periodOfDay, setPeriodOfDay] = useState<PeriodOfDay>('anytime');
  const [titleError, setTitleError] = useState<string | undefined>();

  useEffect(() => {
    if (visible) {
      setTitle('');
      setDaysOfWeek([0, 1, 2, 3, 4, 5, 6]);
      setPeriodOfDay('anytime');
      setTitleError(undefined);
    }
  }, [visible]);

  const toggleDay = (day: number) => {
    setDaysOfWeek((prev) => {
      if (prev.includes(day)) {
        // Mantém sempre pelo menos 1 dia selecionado para evitar rotina inativa
        return prev.length > 1 ? prev.filter((d) => d !== day) : prev;
      }
      return [...prev, day].sort((a, b) => a - b);
    });
  };

  const handleSave = () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setTitleError('Informe o nome da rotina.');
      return;
    }

    onSave({
      title: trimmed,
      daysOfWeek,
      periodOfDay,
    });
    onClose();
  };

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Nova rotina vinculada</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar"
            onPress={onClose}
            style={styles.closeButton}
          >
            <X size={20} color={colors.textMuted} strokeWidth={2} />
          </Pressable>
        </View>

        <MetasCleanField
          label="Nome da rotina *"
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            if (titleError) setTitleError(undefined);
          }}
          error={titleError}
          autoFocus
        />

        {/* Seletor de dias da semana (D S T Q Q S S) com alvos confortáveis */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Dias da semana</Text>
          <View style={styles.weekdaysRow}>
            {WEEKDAYS.map((item) => {
              const selected = daysOfWeek.includes(item.day);
              return (
                <Pressable
                  key={item.day}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                  accessibilityState={{ selected }}
                  onPress={() => toggleDay(item.day)}
                  style={[
                    styles.weekdayPill,
                    {
                      backgroundColor: selected ? colors.primary : colors.bg,
                      borderColor: selected ? colors.primary : colors.borderStrong,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.weekdayText,
                      {
                        color: selected ? colors.textInverse : colors.text,
                        fontFamily: selected ? fontFamilies.bold : fontFamilies.semibold,
                      },
                    ]}
                  >
                    {item.short}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Período opcional do dia */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Período do dia</Text>
          <View style={styles.chipWrap}>
            {PERIOD_OF_DAY_OPTIONS.map((option) => (
              <MetasFilterChip
                key={option.value}
                label={option.label}
                selected={periodOfDay === option.value}
                onPress={() => setPeriodOfDay(option.value)}
              />
            ))}
          </View>
        </View>

        <View style={styles.actionsRow}>
          <View style={styles.actionCol}>
            <MetasButton
              label="Cancelar"
              variant="secondary"
              fullWidth
              onPress={onClose}
            />
          </View>
          <View style={styles.actionCol}>
            <MetasButton
              label="Adicionar"
              variant="primary"
              fullWidth
              onPress={handleSave}
            />
          </View>
        </View>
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
  section: {
    gap: spacing[2],
  },
  sectionLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  weekdaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  weekdayPill: {
    flex: 1,
    minHeight: touchTargets.min,
    borderRadius: radii.md,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayText: {
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing[3],
    paddingTop: spacing[1],
  },
  actionCol: {
    flex: 1,
  },
});
