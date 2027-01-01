import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';
import { WeekdayConsistencyItem } from '../types';

interface WeekdayConsistencyCardProps {
  items: readonly WeekdayConsistencyItem[];
  caption: string;
}

// Consistência por dia da semana (Dom a Sáb) destacando melhor dia e dia crítico
export function WeekdayConsistencyCard({
  items,
  caption,
}: WeekdayConsistencyCardProps) {
  const { colors } = useTheme();
  const maxBarHeight = 82;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
        },
      ]}
    >
      <Text style={[styles.title, { color: colors.text }]}>
        Consistência por dia da semana
      </Text>

      <View style={styles.barsRow}>
        {items.map((item) => {
          const hasData = item.total > 0;
          const barHeight = hasData
            ? Math.max(8, Math.round((item.rate / 100) * maxBarHeight))
            : 4;

          const barColor = !hasData
            ? colors.surfaceSubtle
            : item.isBest
              ? colors.success
              : item.isCritical
                ? colors.danger
                : colors.primary;

          const labelColor = !hasData
            ? colors.textMuted
            : item.isBest
              ? colors.success
              : item.isCritical
                ? colors.danger
                : colors.textSecondary;

          return (
            <View key={item.dayOfWeek} style={styles.column}>
              <Text
                style={[
                  styles.rateLabel,
                  {
                    color: labelColor,
                    fontFamily:
                      item.isBest || item.isCritical
                        ? fontFamilies.bold
                        : fontFamilies.semibold,
                  },
                ]}
              >
                {hasData ? `${item.rate}%` : '—'}
              </Text>
              <View
                style={[
                  styles.bar,
                  {
                    height: barHeight,
                    backgroundColor: barColor,
                  },
                ]}
              />
              <Text
                style={[
                  styles.dayLabel,
                  {
                    color:
                      item.isBest || item.isCritical ? labelColor : colors.textMuted,
                    fontFamily:
                      item.isBest || item.isCritical
                        ? fontFamilies.semibold
                        : fontFamilies.medium,
                  },
                ]}
              >
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>

      <Text style={[styles.caption, { color: colors.textMuted }]}>{caption}</Text>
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
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing[2],
    height: 128,
    paddingTop: spacing[2],
  },
  column: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  rateLabel: {
    fontSize: fontSizes.xs,
    lineHeight: 14,
  },
  bar: {
    width: '100%',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderBottomLeftRadius: 2,
    borderBottomRightRadius: 2,
  },
  dayLabel: {
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  caption: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
});
