import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MetasTag } from '@/components/ui/MetasTag';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, spacing } from '@/theme/tokens';
import { ReasonKind } from '../types';

interface MetasReasonStatRowProps {
  name: string;
  kind: ReasonKind;
  count: number;
  isLast?: boolean;
}

// Linha de frequência de motivo separando Atrito / Procrastinação de Imprevisto / Exceção
export function MetasReasonStatRow({
  name,
  kind,
  count,
  isLast = false,
}: MetasReasonStatRowProps) {
  const { colors } = useTheme();
  const isFriction = kind === 'friction';

  return (
    <View
      style={[
        styles.row,
        !isLast && {
          paddingBottom: spacing[3],
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        },
      ]}
    >
      <View style={styles.left}>
        <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
        <MetasTag
          tone={isFriction ? 'danger' : 'warning'}
          label={isFriction ? 'Atrito / Procrastinação' : 'Imprevisto / Exceção'}
        />
      </View>

      <Text
        style={[
          styles.count,
          { color: isFriction ? colors.danger : colors.warning },
        ]}
      >
        {count}x
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
    width: '100%',
  },
  left: {
    flex: 1,
    gap: spacing[1],
  },
  name: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  count: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
});
