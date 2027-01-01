import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { X } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';

export interface MetasSheetTitleProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
}

// Cabeçalho interno padrão de Bottom Sheets (título, subtítulo e botão fechar de 48×48dp)
export function MetasSheetTitle({ title, subtitle, onClose }: MetasSheetTitleProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <View style={styles.copy}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>
        ) : null}
      </View>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel="Fechar"
        style={styles.closeBtn}
      >
        <X size={22} color={colors.textSecondary} strokeWidth={2.2} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing[3],
    paddingBottom: spacing[4],
    marginBottom: spacing[4],
    borderBottomWidth: 1,
  },
  copy: {
    flex: 1,
    gap: 4,
    paddingTop: 6,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xl,
    lineHeight: 24,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  closeBtn: {
    width: touchTargets.min,
    height: touchTargets.min,
    marginRight: -12,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.full,
  },
});
