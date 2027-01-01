import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { Calendar, ChevronDown } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';

export type MetasCleanFieldKind = 'text' | 'textarea' | 'select' | 'date';

interface MetasCleanFieldProps {
  label: string;
  value: string;
  kind?: MetasCleanFieldKind;
  onChangeText?: (text: string) => void;
  onPress?: () => void;
  placeholder?: string;
  error?: string;
  keyboardType?: TextInputProps['keyboardType'];
  maxLength?: number;
  autoFocus?: boolean;
  testID?: string;
}

// Campo limpo sem textos de ajuda, dicas ou exemplos — segue a regra definida para o formulário SMART
export function MetasCleanField({
  label,
  value,
  kind = 'text',
  onChangeText,
  onPress,
  placeholder,
  error,
  keyboardType,
  maxLength,
  autoFocus,
  testID,
}: MetasCleanFieldProps) {
  const { colors } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const borderColor = error
    ? colors.danger
    : isFocused
      ? colors.primary
      : colors.borderStrong;

  const borderWidth = isFocused || error ? 2 : 1.5;

  if (kind === 'select') {
    const hasValue = value.trim().length > 0;
    return (
      <View style={styles.container}>
        <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          onPress={onPress}
          testID={testID}
          style={[
            styles.box,
            {
              backgroundColor: colors.bg,
              borderColor,
              borderWidth,
            },
          ]}
        >
          <Text
            style={[
              styles.inputText,
              { color: hasValue ? colors.text : colors.textMuted },
            ]}
            numberOfLines={1}
          >
            {hasValue ? value : placeholder ?? 'Selecionar'}
          </Text>
          <ChevronDown size={18} color={colors.textMuted} strokeWidth={2} />
        </Pressable>
        {error ? (
          <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <View
        style={[
          styles.box,
          kind === 'textarea' && styles.textareaBox,
          {
            backgroundColor: colors.bg,
            borderColor,
            borderWidth,
          },
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          multiline={kind === 'textarea'}
          textAlignVertical={kind === 'textarea' ? 'top' : 'center'}
          keyboardType={keyboardType ?? (kind === 'date' ? 'number-pad' : 'default')}
          maxLength={maxLength ?? (kind === 'date' ? 10 : undefined)}
          autoFocus={autoFocus}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          testID={testID}
          style={[
            styles.input,
            styles.inputText,
            kind === 'textarea' && styles.textareaInput,
            { color: colors.text },
          ]}
        />
        {kind === 'date' ? (
          <Calendar size={18} color={colors.textMuted} strokeWidth={1.8} />
        ) : null}
      </View>
      {error ? (
        <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 6,
  },
  label: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
    width: '100%',
    minHeight: touchTargets.min,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.md,
  },
  textareaBox: {
    alignItems: 'flex-start',
    minHeight: 88,
    paddingVertical: 12,
  },
  input: {
    flex: 1,
    padding: 0,
    margin: 0,
  },
  textareaInput: {
    minHeight: 64,
  },
  inputText: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  errorText: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
});
