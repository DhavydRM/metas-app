import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';

interface MetasFilterChipProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

// Chip de filtro acessível (altura mínima 48dp) para Categoria, Ano e Período do dia
export function MetasFilterChip({
  label,
  selected,
  onPress,
  fullWidth = false,
  style,
}: MetasFilterChipProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        fullWidth && styles.fullWidth,
        {
          backgroundColor: selected
            ? colors.primarySoft
            : pressed
              ? colors.surface
              : colors.bg,
          borderColor: selected ? colors.primary : colors.borderStrong,
        },
        style,
      ]}
    >
      <Text
        numberOfLines={1}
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
  fullWidth: {
    flex: 1,
  },
  label: {
    fontSize: fontSizes.base,
    lineHeight: 20,
  },
});
