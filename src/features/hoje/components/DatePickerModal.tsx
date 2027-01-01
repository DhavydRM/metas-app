import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { MetasButton } from '@/components/ui/MetasButton';
import { MetasSegmentedControl } from '@/components/ui/MetasSegmentedControl';
import { MetasSheetTitle } from '@/components/ui/MetasSheetTitle';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';
import { addDays, buildMonthGrid, formatMonthYearPtBr, parseIsoDate } from '../dateUtils';
import { CalendarDayMarker } from '../types';

export interface DatePickerModalProps {
  visible: boolean;
  selectedDate: string;
  todayDate: string;
  loadMonthMarkers: (
    year: number,
    monthIndexZeroBased: number,
  ) => Promise<Record<string, CalendarDayMarker>>;
  onClose: () => void;
  onSelectDate: (isoDate: string) => void;
}

const WEEKDAY_INITIALS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'] as const;

type QuickShortcut = 'yesterday' | 'today' | 'tomorrow' | 'custom';

// Modal — Selecionar Data (Tela 05 aprovada no Doop — Ajuste 1)
export function DatePickerModal({
  visible,
  selectedDate,
  todayDate,
  loadMonthMarkers,
  onClose,
  onSelectDate,
}: DatePickerModalProps) {
  const { colors } = useTheme();
  const [draftDate, setDraftDate] = useState(selectedDate);
  const [viewYear, setViewYear] = useState(() => parseIsoDate(selectedDate).getFullYear());
  const [viewMonth, setViewMonth] = useState(() => parseIsoDate(selectedDate).getMonth());
  const [markers, setMarkers] = useState<Record<string, CalendarDayMarker>>({});

  const yesterdayDate = useMemo(() => addDays(todayDate, -1), [todayDate]);
  const tomorrowDate = useMemo(() => addDays(todayDate, 1), [todayDate]);

  useEffect(() => {
    if (!visible) return;
    setDraftDate(selectedDate);
    const parsed = parseIsoDate(selectedDate);
    setViewYear(parsed.getFullYear());
    setViewMonth(parsed.getMonth());
  }, [visible, selectedDate]);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    loadMonthMarkers(viewYear, viewMonth).then((data) => {
      if (active) setMarkers(data);
    });
    return () => {
      active = false;
    };
  }, [visible, viewYear, viewMonth, loadMonthMarkers]);

  const grid = useMemo(() => buildMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const activeShortcut: QuickShortcut =
    draftDate === yesterdayDate
      ? 'yesterday'
      : draftDate === todayDate
        ? 'today'
        : draftDate === tomorrowDate
          ? 'tomorrow'
          : 'custom';

  const handleShortcut = (next: 'yesterday' | 'today' | 'tomorrow') => {
    const target =
      next === 'yesterday' ? yesterdayDate : next === 'today' ? todayDate : tomorrowDate;
    setDraftDate(target);
    const parsed = parseIsoDate(target);
    setViewYear(parsed.getFullYear());
    setViewMonth(parsed.getMonth());
  };

  const shiftMonth = (delta: number) => {
    const nextDate = new Date(viewYear, viewMonth + delta, 1, 12, 0, 0, 0);
    setViewYear(nextDate.getFullYear());
    setViewMonth(nextDate.getMonth());
  };

  const handleConfirm = () => {
    onSelectDate(draftDate);
    onClose();
  };

  const handleReturnToday = () => {
    onSelectDate(todayDate);
    onClose();
  };

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <MetasSheetTitle
        title="Selecionar data"
        subtitle="Consulte dias anteriores ou planeje amanhã."
        onClose={onClose}
      />

      <View style={styles.body}>
        <MetasSegmentedControl
          value={activeShortcut === 'custom' ? 'today' : activeShortcut}
          options={[
            { value: 'yesterday', label: 'Ontem' },
            { value: 'today', label: 'Hoje' },
            { value: 'tomorrow', label: 'Amanhã' },
          ]}
          onChange={handleShortcut}
        />

        {/* Navegação mensal com alvos acessíveis de 48×48dp */}
        <View style={styles.monthNav}>
          <Pressable
            onPress={() => shiftMonth(-1)}
            accessibilityRole="button"
            accessibilityLabel="Mês anterior"
            style={({ pressed }) => [
              styles.monthNavBtn,
              {
                backgroundColor: pressed ? colors.surfaceSubtle : colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <ChevronLeft size={20} color={colors.text} strokeWidth={2.2} />
          </Pressable>

          <Text style={[styles.monthTitle, { color: colors.text }]}>
            {formatMonthYearPtBr(viewYear, viewMonth)}
          </Text>

          <Pressable
            onPress={() => shiftMonth(1)}
            accessibilityRole="button"
            accessibilityLabel="Próximo mês"
            style={({ pressed }) => [
              styles.monthNavBtn,
              {
                backgroundColor: pressed ? colors.surfaceSubtle : colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <ChevronRight size={20} color={colors.text} strokeWidth={2.2} />
          </Pressable>
        </View>

        {/* Grade mensal */}
        <View style={styles.grid}>
          {WEEKDAY_INITIALS.map((letter, idx) => (
            <View key={`${letter}_${idx}`} style={styles.dowCell}>
              <Text style={[styles.dowLabel, { color: colors.textMuted }]}>{letter}</Text>
            </View>
          ))}

          {grid.map((cell) => {
            const isSelected = cell.isoDate === draftDate;
            const isToday = cell.isoDate === todayDate;
            const marker = markers[cell.isoDate] ?? 'none';

            const dotColor = isSelected
              ? colors.textInverse
              : marker === 'pending'
                ? colors.warning
                : marker === 'done'
                  ? colors.success
                  : 'transparent';

            return (
              <Pressable
                key={cell.isoDate}
                onPress={() => setDraftDate(cell.isoDate)}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                style={[
                  styles.dayCell,
                  isSelected && { backgroundColor: colors.primary },
                  !isSelected &&
                    isToday && {
                      backgroundColor: colors.primarySoft,
                      borderWidth: 1,
                      borderColor: colors.primaryBorder,
                    },
                ]}
              >
                <Text
                  style={[
                    styles.dayNumber,
                    {
                      color: isSelected
                        ? colors.textInverse
                        : isToday
                          ? colors.primary
                          : cell.inCurrentMonth
                            ? colors.text
                            : colors.textMuted,
                      opacity: cell.inCurrentMonth || isSelected ? 1 : 0.5,
                      fontFamily:
                        isSelected || isToday ? fontFamilies.bold : fontFamilies.medium,
                    },
                  ]}
                >
                  {cell.dayNumber}
                </Text>
                <View style={[styles.dot, { backgroundColor: dotColor }]} />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.legend}>
          <LegendItem color={colors.primary} label="Hoje" />
          <LegendItem color={colors.success} label="Com registros" />
          <LegendItem color={colors.warning} label="Com pendências" />
        </View>

        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <MetasButton
            label="Ver tarefas do dia"
            variant="primary"
            size="md"
            fullWidth
            onPress={handleConfirm}
          />
          <MetasButton
            label="Voltar para hoje"
            variant="ghost"
            size="md"
            fullWidth
            disabled={draftDate === todayDate && selectedDate === todayDate}
            onPress={handleReturnToday}
          />
        </View>
      </View>
    </BottomSheetModal>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={[styles.legendText, { color: colors.textMuted }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing[4],
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing[1],
  },
  monthNavBtn: {
    width: touchTargets.min,
    height: touchTargets.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radii.md,
  },
  monthTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.lg,
    lineHeight: 24,
    letterSpacing: -0.2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dowCell: {
    width: '14.2857%',
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dowLabel: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  dayCell: {
    width: '14.2857%',
    height: 46,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  dayNumber: {
    fontSize: fontSizes.base,
    lineHeight: 18,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: radii.full,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[4],
    paddingTop: spacing[1],
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
  legendText: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  footer: {
    paddingTop: spacing[3],
    borderTopWidth: 1,
    gap: spacing[2],
  },
});
