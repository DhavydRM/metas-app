import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { ColorTokens, fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';
import { WEEKDAY_INITIALS } from '../constants';
import { CalendarCell, EvolutionPoint, HeatmapLevel, ReportPeriod } from '../types';

interface ConsistencyHeatmapCardProps {
  period: ReportPeriod;
  calendarCells: readonly CalendarCell[];
  evolutionPoints: readonly EvolutionPoint[];
  selectedDayIso: string | null;
  onSelectDay: (dateIso: string) => void;
  onSelectMonth: (monthIndex: number) => void;
}

function getHeatmapColors(
  level: HeatmapLevel,
  colors: ColorTokens,
): { bg: string; fg: string; border: string; borderWidth: number } {
  switch (level) {
    case 'high':
      return {
        bg: colors.success,
        fg: colors.textInverse,
        border: 'transparent',
        borderWidth: 0,
      };
    case 'mid':
      return {
        bg: colors.heatmapMid,
        fg: colors.text,
        border: 'transparent',
        borderWidth: 0,
      };
    case 'low':
      return {
        bg: colors.heatmapLow,
        fg: colors.text,
        border: 'transparent',
        borderWidth: 0,
      };
    case 'skipped':
      return {
        bg: colors.warningSoft,
        fg: colors.warning,
        border: colors.warning,
        borderWidth: 1.5,
      };
    case 'zero':
      return {
        bg: colors.surface,
        fg: colors.textMuted,
        border: colors.border,
        borderWidth: 1,
      };
    default:
      return {
        bg: colors.surface,
        fg: colors.textMuted,
        border: colors.border,
        borderWidth: 1,
      };
  }
}

// Calendário visual de consistência (Heatmap mensal, faixa semanal e grade anual de 12 meses)
export function ConsistencyHeatmapCard({
  period,
  calendarCells,
  evolutionPoints,
  selectedDayIso,
  onSelectDay,
  onSelectMonth,
}: ConsistencyHeatmapCardProps) {
  const { colors } = useTheme();

  if (period === 'week') {
    return (
      <View
        style={[
          styles.card,
          { backgroundColor: colors.bg, borderColor: colors.border },
        ]}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Mapa da semana</Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Toque em um dia para abrir detalhes e motivos
          </Text>
        </View>

        <View style={styles.weekStrip}>
          {evolutionPoints.slice(0, 7).map((point) => {
            const palette = getHeatmapColors(point.heatmapLevel, colors);
            const isSelected = point.dateIso !== null && point.dateIso === selectedDayIso;

            return (
              <Pressable
                key={point.key}
                accessibilityRole="button"
                accessibilityLabel={`${point.label} dia ${point.shortLabel}, ${point.rate}%`}
                disabled={!point.dateIso}
                onPress={() => point.dateIso && onSelectDay(point.dateIso)}
                style={[
                  styles.weekCell,
                  {
                    backgroundColor: palette.bg,
                    borderColor: isSelected ? colors.primary : palette.border,
                    borderWidth: isSelected ? 2 : palette.borderWidth,
                  },
                ]}
              >
                <Text style={[styles.weekCellDay, { color: palette.fg }]}>
                  {point.label}
                </Text>
                <Text style={[styles.weekCellNum, { color: palette.fg }]}>
                  {point.shortLabel}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  }

  if (period === 'year') {
    return (
      <View
        style={[
          styles.card,
          { backgroundColor: colors.bg, borderColor: colors.border },
        ]}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            Mapa anual de consistência
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            Toque em um mês para abrir o detalhe mensal
          </Text>
        </View>

        <View style={styles.yearGrid}>
          {evolutionPoints.slice(0, 12).map((point, idx) => {
            const palette = getHeatmapColors(point.heatmapLevel, colors);
            return (
              <Pressable
                key={point.key}
                accessibilityRole="button"
                accessibilityLabel={`${point.label}, ${point.rate}%`}
                onPress={() => onSelectMonth(point.monthIndex ?? idx)}
                style={[
                  styles.yearTile,
                  {
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    borderWidth: palette.borderWidth,
                  },
                ]}
              >
                <Text style={[styles.yearTileMonth, { color: palette.fg }]}>
                  {point.label}
                </Text>
                <Text style={[styles.yearTileRate, { color: palette.fg }]}>
                  {point.total > 0 ? `${point.rate}%` : '—'}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  }

  // Recorte mensal: grade D S T Q Q S S com legenda oficial dos 5 níveis do DS · 02
  const rows: CalendarCell[][] = [];
  for (let i = 0; i < calendarCells.length; i += 7) {
    const slice = calendarCells.slice(i, i + 7);
    while (slice.length < 7) {
      slice.push({
        key: `tail-${i}-${slice.length}`,
        dayNumber: null,
        dateIso: null,
        rate: 0,
        total: 0,
        heatmapLevel: 'empty',
      });
    }
    rows.push(slice);
  }

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.bg, borderColor: colors.border },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Calendário de consistência
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Toque em um dia para ver tarefas e motivos
        </Text>
      </View>

      <View style={styles.calendarRow}>
        {WEEKDAY_INITIALS.map((initial, idx) => (
          <View key={`wk-${idx}`} style={styles.calendarHeaderCell}>
            <Text style={[styles.calendarHeaderText, { color: colors.textMuted }]}>
              {initial}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.calendarGrid}>
        {rows.map((row, rowIdx) => (
          <View key={`row-${rowIdx}`} style={styles.calendarRow}>
            {row.map((cell) => {
              if (!cell.dayNumber || !cell.dateIso) {
                return <View key={cell.key} style={styles.calendarCellSpacer} />;
              }

              const palette = getHeatmapColors(cell.heatmapLevel, colors);
              const isSelected = cell.dateIso === selectedDayIso;

              return (
                <Pressable
                  key={cell.key}
                  accessibilityRole="button"
                  accessibilityLabel={`Dia ${cell.dayNumber}, ${cell.rate}% concluído`}
                  onPress={() => onSelectDay(cell.dateIso!)}
                  style={[
                    styles.calendarCell,
                    {
                      backgroundColor: palette.bg,
                      borderColor: isSelected ? colors.primary : palette.border,
                      borderWidth: isSelected ? 2 : palette.borderWidth,
                      opacity: cell.heatmapLevel === 'empty' ? 0.55 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.calendarCellText, { color: palette.fg }]}>
                    {cell.dayNumber}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {/* Legenda oficial dos 5 níveis do DS · 02 */}
      <View style={[styles.legend, { borderTopColor: colors.border }]}>
        {[
          {
            label: '0%',
            bg: colors.surface,
            border: colors.border,
            borderWidth: 1,
          },
          {
            label: '1–49%',
            bg: colors.heatmapLow,
            border: 'transparent',
            borderWidth: 0,
          },
          {
            label: '50–89%',
            bg: colors.heatmapMid,
            border: 'transparent',
            borderWidth: 0,
          },
          {
            label: '90–100%',
            bg: colors.success,
            border: 'transparent',
            borderWidth: 0,
          },
          {
            label: 'Pulado',
            bg: colors.warningSoft,
            border: colors.warning,
            borderWidth: 1.5,
          },
        ].map((item) => (
          <View key={item.label} style={styles.legendItem}>
            <View
              style={[
                styles.legendSwatch,
                {
                  backgroundColor: item.bg,
                  borderColor: item.border,
                  borderWidth: item.borderWidth,
                },
              ]}
            />
            <Text style={[styles.legendLabel, { color: colors.textMuted }]}>
              {item.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    padding: spacing[4],
    borderWidth: 1,
    borderRadius: radii.lg,
    gap: spacing[3],
  },
  header: {
    gap: 2,
  },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  subtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  weekStrip: {
    flexDirection: 'row',
    gap: 6,
  },
  weekCell: {
    flex: 1,
    height: 48,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  weekCellDay: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xs,
    lineHeight: 14,
  },
  weekCellNum: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
    lineHeight: 14,
  },
  yearGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  yearTile: {
    width: '23%',
    flexGrow: 1,
    height: 54,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  yearTileMonth: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  yearTileRate: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
  calendarGrid: {
    gap: 6,
  },
  calendarRow: {
    flexDirection: 'row',
    gap: 6,
  },
  calendarHeaderCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 2,
  },
  calendarHeaderText: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  calendarCell: {
    flex: 1,
    height: 38,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calendarCellSpacer: {
    flex: 1,
    height: 38,
  },
  calendarCellText: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing[2],
    paddingTop: spacing[2],
    borderTopWidth: 1,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  legendSwatch: {
    width: 12,
    height: 12,
    borderRadius: 4,
  },
  legendLabel: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
});
