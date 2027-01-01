import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';

interface MetasPeriodNavigatorProps {
  label: string;
  sublabel: string;
  nextDisabled: boolean;
  onPrev: () => void;
  onNext: () => void;
}

// Navegador temporal com alvos de toque de 48dp para alternar semana, mês ou ano
export function MetasPeriodNavigator({
  label,
  sublabel,
  nextDisabled,
  onPrev,
  onNext,
}: MetasPeriodNavigatorProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Período anterior"
        onPress={onPrev}
        style={({ pressed }) => [
          styles.arrowButton,
          {
            backgroundColor: pressed ? colors.surface : colors.bg,
            borderColor: colors.border,
          },
        ]}
      >
        <ChevronLeft size={20} color={colors.text} strokeWidth={2.2} />
      </Pressable>

      <View style={styles.center}>
        <Text numberOfLines={1} style={[styles.label, { color: colors.text }]}>
          {label}
        </Text>
        <Text numberOfLines={1} style={[styles.sublabel, { color: colors.textMuted }]}>
          {sublabel}
        </Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Próximo período"
        accessibilityState={{ disabled: nextDisabled }}
        disabled={nextDisabled}
        onPress={onNext}
        style={({ pressed }) => [
          styles.arrowButton,
          {
            backgroundColor: nextDisabled
              ? colors.surface
              : pressed
                ? colors.surface
                : colors.bg,
            borderColor: colors.border,
            opacity: nextDisabled ? 0.5 : 1,
          },
        ]}
      >
        <ChevronRight
          size={20}
          color={nextDisabled ? colors.textMuted : colors.text}
          strokeWidth={2.2}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
    width: '100%',
  },
  arrowButton: {
    width: touchTargets.min,
    height: touchTargets.min,
    borderRadius: radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  label: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  sublabel: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
});
