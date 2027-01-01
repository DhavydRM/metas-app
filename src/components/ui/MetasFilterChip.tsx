import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';

interface MetasFilterChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

// Chip de filtro acessível (altura mínima 48dp) para Categoria e Ano
export function MetasFilterChip({ label, selected, onPress }: MetasFilterChipProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected
            ? colors.primarySoft
            : pressed
              ? colors.surface
              : colors.bg,
          borderColor: selected ? colors.primary : colors.borderStrong,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          {
            color: selected ? colors.primary : colors.text,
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
    minHeight: touchTargets.min,
    paddingHorizontal: spacing[4],
    borderRadius: radii.sm,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: fontSizes.base,
    lineHeight: 20,
  },
});
