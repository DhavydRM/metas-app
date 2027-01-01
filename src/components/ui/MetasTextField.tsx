import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';

export interface MetasTextFieldProps
  extends Omit<TextInputProps, 'style' | 'placeholderTextColor'> {
  label: string;
  helper?: string;
  error?: string;
}

// Campo de texto acessível (≥ 48dp) com rótulo acima, foco azul náutico e texto de apoio opcional
export function MetasTextField({
  label,
  helper,
  error,
  onFocus,
  onBlur,
  ...inputProps
}: MetasTextFieldProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? colors.danger
    : focused
      ? colors.primary
      : colors.borderStrong;

  const borderWidth = error || focused ? 2 : 1.5;

  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <TextInput
        {...inputProps}
        placeholderTextColor={colors.textMuted}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          {
            backgroundColor: colors.bg,
            borderColor,
            borderWidth,
            color: colors.text,
          },
        ]}
      />
      {error ? (
        <Text style={[styles.helper, styles.errorText, { color: colors.danger }]}>
          {error}
        </Text>
      ) : helper ? (
        <Text style={[styles.helper, { color: colors.textMuted }]}>{helper}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    gap: 6,
  },
  label: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  input: {
    minHeight: touchTargets.min,
    paddingVertical: spacing[3],
    paddingHorizontal: 14,
    borderRadius: radii.md,
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  helper: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.xs,
    lineHeight: 17,
  },
  errorText: {
    fontFamily: fontFamilies.semibold,
  },
});
