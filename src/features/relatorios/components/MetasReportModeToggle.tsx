import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';
import { ReportViewMode } from '../types';

interface MetasReportModeToggleProps {
  mode: ReportViewMode;
  onChange: (mode: ReportViewMode) => void;
}

// Alternador acessível (48dp) entre o modo Simples (padrão) e Completo dos relatórios
export function MetasReportModeToggle({
  mode,
  onChange,
}: MetasReportModeToggleProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.bg,
          borderColor: colors.border,
        },
      ]}
    >
      <Text style={[styles.label, { color: colors.textSecondary }]}>
        Visualização
      </Text>

      <View
        accessibilityRole="tablist"
        style={[styles.group, { backgroundColor: colors.surfaceSubtle }]}
      >
        {(
          [
            { value: 'simple', label: 'Simples' },
            { value: 'full', label: 'Completo' },
          ] as const
        ).map((option) => {
          const isActive = mode === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              onPress={() => onChange(option.value)}
              style={[
                styles.option,
                isActive && {
                  backgroundColor: colors.bg,
                  borderColor: colors.primaryBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.optionLabel,
                  {
                    color: isActive ? colors.primary : colors.textMuted,
                    fontFamily: isActive ? fontFamilies.bold : fontFamilies.medium,
                  },
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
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
    width: '100%',
    minHeight: touchTargets.min,
    paddingVertical: 6,
    paddingRight: 6,
    paddingLeft: 14,
    borderWidth: 1,
    borderRadius: radii.md,
  },
  label: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    padding: 3,
    borderRadius: radii.sm,
  },
  option: {
    minHeight: 36,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLabel: {
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
});
