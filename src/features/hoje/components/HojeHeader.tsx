import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Calendar } from 'lucide-react-native';
import { MetasButton } from '@/components/ui/MetasButton';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';

export interface HojeHeaderProps {
  title: string;
  dateSubtitle: string;
  isCalendarHighlighted?: boolean;
  onPressCalendar: () => void;
  onPressNewTask: () => void;
}

// Cabeçalho enxuto da tela Hoje (Ajuste 1): título + data à esquerda; calendário e "+ Nova tarefa" à direita
export function HojeHeader({
  title,
  dateSubtitle,
  isCalendarHighlighted = false,
  onPressCalendar,
  onPressNewTask,
}: HojeHeaderProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.bg,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={styles.titleBlock}>
        <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
          {title}
        </Text>
        <Text numberOfLines={1} style={[styles.subtitle, { color: colors.textMuted }]}>
          {dateSubtitle}
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={onPressCalendar}
          accessibilityRole="button"
          accessibilityLabel="Selecionar data"
          hitSlop={4}
          style={({ pressed }) => [
            styles.calendarBtn,
            {
              backgroundColor:
                isCalendarHighlighted || pressed ? colors.primarySoft : colors.surface,
              borderColor: isCalendarHighlighted ? colors.primary : colors.borderStrong,
            },
          ]}
        >
          <Calendar size={20} color={colors.primary} strokeWidth={2} />
        </Pressable>

        <MetasButton
          label="+ Nova tarefa"
          variant="primary"
          size="sm"
          onPress={onPressNewTask}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[3],
    paddingTop: spacing[2],
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
    borderBottomWidth: 1,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes['2xl'],
    lineHeight: 34,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  calendarBtn: {
    width: touchTargets.headerCompact,
    height: touchTargets.headerCompact,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.md,
    borderWidth: 1.5,
  },
});
