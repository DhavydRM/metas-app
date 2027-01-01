import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';

export type MetasButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type MetasButtonSize = 'md' | 'sm';

interface MetasButtonProps {
  label: string;
  onPress: () => void;
  variant?: MetasButtonVariant;
  size?: MetasButtonSize;
  fullWidth?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

// Botão acessível do Design System (48dp padrão e 40dp apenas para ações compactas)
export function MetasButton({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  leftIcon,
  accessibilityLabel,
  style,
  testID,
}: MetasButtonProps) {
  const { colors } = useTheme();

  const backgroundColor =
    variant === 'primary'
      ? colors.primary
      : variant === 'secondary'
        ? colors.bg
        : variant === 'danger'
          ? colors.danger
          : 'transparent';

  const pressedBackgroundColor =
    variant === 'primary'
      ? colors.primaryHover
      : variant === 'secondary'
        ? colors.surface
        : variant === 'danger'
          ? colors.danger
          : colors.primarySoft;

  const borderColor =
    variant === 'secondary' ? colors.borderStrong : 'transparent';

  const textColor =
    variant === 'primary' || variant === 'danger'
      ? colors.textInverse
      : variant === 'ghost'
        ? colors.primary
        : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => [
        styles.base,
        size === 'sm' ? styles.sm : styles.md,
        fullWidth && styles.fullWidth,
        {
          backgroundColor: pressed && !disabled ? pressedBackgroundColor : backgroundColor,
          borderColor,
          opacity: disabled ? 0.5 : pressed && variant === 'danger' ? 0.88 : 1,
        },
        style,
      ]}
    >
      {leftIcon}
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          size === 'sm' ? styles.labelSm : styles.labelMd,
          { color: textColor },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    borderRadius: radii.md,
    borderWidth: 1.5,
  },
  md: {
    minHeight: touchTargets.min,
    paddingHorizontal: spacing[5],
    paddingVertical: 10,
  },
  sm: {
    minHeight: touchTargets.headerCompact,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  fullWidth: {
    width: '100%',
  },
  label: {
    fontFamily: fontFamilies.semibold,
  },
  labelMd: {
    fontSize: fontSizes.base,
    lineHeight: 20,
  },
  labelSm: {
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
});
