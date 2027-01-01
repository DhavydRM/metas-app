import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii } from '@/theme/tokens';

export type MetasTagTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

interface MetasTagProps {
  label: string;
  tone?: MetasTagTone;
}

// Etiqueta compacta para categoria de meta, status ou vínculo
export function MetasTag({ label, tone = 'neutral' }: MetasTagProps) {
  const { colors } = useTheme();

  const palette = {
    neutral: { bg: colors.surfaceSubtle, fg: colors.textSecondary },
    primary: { bg: colors.primarySoft, fg: colors.primary },
    success: { bg: colors.successSoft, fg: colors.success },
    warning: { bg: colors.warningSoft, fg: colors.warning },
    danger: { bg: colors.dangerSoft, fg: colors.danger },
  }[tone];

  return (
    <View style={[styles.tag, { backgroundColor: palette.bg }]}>
      <Text style={[styles.label, { color: palette.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.sm,
  },
  label: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
    letterSpacing: 0.24,
  },
});
