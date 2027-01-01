import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { MetasButton } from '@/components/ui/MetasButton';
import { MetasFilterChip } from '@/components/ui/MetasFilterChip';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, spacing } from '@/theme/tokens';
import {
  DEFAULT_REPORT_FILTERS,
  ENTRY_TYPE_FILTER_OPTIONS,
  PERIOD_OF_DAY_FILTER_OPTIONS,
  REASON_GROUP_FILTER_OPTIONS,
} from '../constants';
import { countActiveFilters } from '../logic';
import { ReportFilterGoalOption, ReportFilters } from '../types';

interface FilterReportSheetProps {
  visible: boolean;
  filters: ReportFilters;
  goalOptions: readonly ReportFilterGoalOption[];
  onClose: () => void;
  onApply: (filters: ReportFilters) => void;
}

// Tela 09 · Bottom Sheet — Filtrar Relatório (isola filtros específicos fora da tela principal)
export function FilterReportSheet({
  visible,
  filters,
  goalOptions,
  onClose,
  onApply,
}: FilterReportSheetProps) {
  const { colors } = useTheme();
  const [draft, setDraft] = useState<ReportFilters>(filters);

  useEffect(() => {
    if (visible) {
      setDraft(filters);
    }
  }, [visible, filters]);

  const draftActiveCount = countActiveFilters(draft);

  const handleClear = () => {
    setDraft(DEFAULT_REPORT_FILTERS);
  };

  const handleApply = () => {
    onApply(draft);
    onClose();
  };

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            Filtrar relatório
          </Text>
          <MetasButton
            label="Limpar"
            variant="ghost"
            size="sm"
            onPress={handleClear}
          />
        </View>

        {/* 1. Tipo de atividade */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>
            Tipo de atividade
          </Text>
          <View style={styles.chipWrap}>
            {ENTRY_TYPE_FILTER_OPTIONS.map((option) => (
              <MetasFilterChip
                key={option.value}
                label={option.label}
                selected={draft.entryType === option.value}
                onPress={() =>
                  setDraft((prev) => ({ ...prev, entryType: option.value }))
                }
              />
            ))}
          </View>
        </View>

        {/* 2. Período do dia */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>
            Período do dia
          </Text>
          <View style={styles.chipWrap}>
            {PERIOD_OF_DAY_FILTER_OPTIONS.map((option) => (
              <MetasFilterChip
                key={option.value}
                label={option.label}
                selected={draft.periodOfDay === option.value}
                onPress={() =>
                  setDraft((prev) => ({ ...prev, periodOfDay: option.value }))
                }
              />
            ))}
          </View>
        </View>

        {/* 3. Meta SMART vinculada */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>
            Meta SMART vinculada
          </Text>
          <View style={styles.chipWrap}>
            <MetasFilterChip
              label="Todas"
              selected={draft.goalFilter === 'all'}
              onPress={() => setDraft((prev) => ({ ...prev, goalFilter: 'all' }))}
            />
            {goalOptions.map((goal) => (
              <MetasFilterChip
                key={goal.id}
                label={goal.title}
                selected={draft.goalFilter === goal.id}
                onPress={() =>
                  setDraft((prev) => ({ ...prev, goalFilter: goal.id }))
                }
              />
            ))}
            <MetasFilterChip
              label="Sem vínculo"
              selected={draft.goalFilter === 'unlinked'}
              onPress={() =>
                setDraft((prev) => ({ ...prev, goalFilter: 'unlinked' }))
              }
            />
          </View>
        </View>

        {/* 4. Grupo de motivos */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>
            Grupo de motivos
          </Text>
          <View style={styles.chipWrap}>
            {REASON_GROUP_FILTER_OPTIONS.map((option) => (
              <MetasFilterChip
                key={option.value}
                label={option.label}
                selected={draft.reasonGroup === option.value}
                onPress={() =>
                  setDraft((prev) => ({ ...prev, reasonGroup: option.value }))
                }
              />
            ))}
          </View>
        </View>

        <View style={styles.footer}>
          <MetasButton
            label={
              draftActiveCount > 0
                ? `Aplicar filtros (${draftActiveCount})`
                : 'Aplicar filtros'
            }
            variant="primary"
            fullWidth
            onPress={handleApply}
          />
        </View>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing[4],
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
  section: {
    gap: spacing[2],
  },
  sectionLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  footer: {
    paddingTop: spacing[1],
  },
});
