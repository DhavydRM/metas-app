import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { MetasButton } from '@/components/ui/MetasButton';
import { MetasFilterChip } from '@/components/ui/MetasFilterChip';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, spacing } from '@/theme/tokens';
import { GOAL_CATEGORIES } from '../constants';
import { GoalCategory } from '../types';

interface FilterGoalsSheetProps {
  visible: boolean;
  selectedCategory: GoalCategory | null;
  selectedYear: number | null;
  availableYears: readonly number[];
  onClose: () => void;
  onApply: (filters: { category: GoalCategory | null; year: number | null }) => void;
}

// Tela 05 · Bottom Sheet — Filtrar Metas (Categoria + Ano centralizados aqui)
export function FilterGoalsSheet({
  visible,
  selectedCategory,
  selectedYear,
  availableYears,
  onClose,
  onApply,
}: FilterGoalsSheetProps) {
  const { colors } = useTheme();
  const [draftCategory, setDraftCategory] = useState<GoalCategory | null>(selectedCategory);
  const [draftYear, setDraftYear] = useState<number | null>(selectedYear);

  useEffect(() => {
    if (visible) {
      setDraftCategory(selectedCategory);
      setDraftYear(selectedYear);
    }
  }, [visible, selectedCategory, selectedYear]);

  const handleClear = () => {
    setDraftCategory(null);
    setDraftYear(null);
  };

  const handleApply = () => {
    onApply({ category: draftCategory, year: draftYear });
    onClose();
  };

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Filtrar metas</Text>
          <MetasButton
            label="Limpar"
            variant="ghost"
            size="sm"
            onPress={handleClear}
          />
        </View>

        {/* Seção Categoria */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Categoria</Text>
          <View style={styles.chipWrap}>
            <MetasFilterChip
              label="Todas"
              selected={draftCategory === null}
              onPress={() => setDraftCategory(null)}
            />
            {GOAL_CATEGORIES.map((category) => (
              <MetasFilterChip
                key={category}
                label={category}
                selected={draftCategory === category}
                onPress={() => setDraftCategory(category)}
              />
            ))}
          </View>
        </View>

        {/* Seção Ano */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.text }]}>Ano</Text>
          <View style={styles.chipWrap}>
            <MetasFilterChip
              label="Todos"
              selected={draftYear === null}
              onPress={() => setDraftYear(null)}
            />
            {availableYears.map((year) => (
              <MetasFilterChip
                key={year}
                label={String(year)}
                selected={draftYear === year}
                onPress={() => setDraftYear(year)}
              />
            ))}
          </View>
        </View>

        {/* CTA principal */}
        <View style={styles.footer}>
          <MetasButton
            label="Aplicar filtros"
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
  section: {
    gap: spacing[3],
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
    paddingTop: spacing[2],
  },
});
