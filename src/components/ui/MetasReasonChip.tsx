import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';

export type ReasonChipKind = 'exception' | 'friction';

export interface MetasReasonChipProps {
  label: string;
  kind: ReasonChipKind;
  selected: boolean;
  onPress: () => void;
}

// Chip de motivo (≥ 48dp) com semântica visual para Imprevisto (âmbar) vs Atrito (coral)
export function MetasReasonChip({
  label,
  kind,
  selected,
  onPress,
}: MetasReasonChipProps) {
  const { colors } = useTheme();

  const accent = kind === 'exception' ? colors.warning : colors.danger;
  const softBg = kind === 'exception' ? colors.warningSoft : colors.dangerSoft;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? softBg : colors.surface,
          borderColor: selected ? accent : colors.border,
          borderWidth: selected ? 1.5 : 1,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: accent }]} />
      <Text
        style={[
          styles.label,
          {
            color: selected ? accent : colors.text,
            fontFamily: selected ? fontFamilies.semibold : fontFamilies.medium,
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: touchTargets.min,
    paddingVertical: 10,
    paddingLeft: 14,
    paddingRight: spacing[4],
    borderRadius: radii.md,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
  label: {
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
});
