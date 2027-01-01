import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CalendarCheck2 } from 'lucide-react-native';
import { MetasButton } from '@/components/ui/MetasButton';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';

export interface HojeEmptyStateProps {
  hasNoRoutinesAtAll: boolean;
  selectedDateLabel?: string;
  onPressConfigureRoutine: () => void;
  onPressAddOneOff?: () => void;
}

// Estado vazio da tela Hoje (Tela 06 aprovada no Doop): direciona primeiro acesso para Ajustes
export function HojeEmptyState({
  hasNoRoutinesAtAll,
  selectedDateLabel,
  onPressConfigureRoutine,
  onPressAddOneOff,
}: HojeEmptyStateProps) {
  const { colors } = useTheme();

  if (hasNoRoutinesAtAll) {
    return (
      <View style={styles.container}>
        <View
          style={[
            styles.medallion,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.primaryBorder,
            },
          ]}
        >
          <CalendarCheck2 size={34} color={colors.primary} strokeWidth={1.8} />
        </View>

        <Text style={[styles.title, { color: colors.text }]}>
          Nenhuma rotina configurada
        </Text>
        <Text style={[styles.description, { color: colors.textSecondary }]}>
          Configure suas atividades do dia a dia para acompanhar sua rotina por aqui.
        </Text>

        <MetasButton
          label="Configurar primeira rotina"
          variant="primary"
          size="md"
          onPress={onPressConfigureRoutine}
        />

        <Text style={[styles.hint, { color: colors.textMuted }]}>
          Abre o cadastro direto em Ajustes
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.medallion,
          {
            backgroundColor: colors.primarySoft,
            borderColor: colors.primaryBorder,
          },
        ]}
      >
        <CalendarCheck2 size={34} color={colors.primary} strokeWidth={1.8} />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>Dia livre de tarefas</Text>
      <Text style={[styles.description, { color: colors.textSecondary }]}>
        Não há rotinas programadas para {selectedDateLabel ?? 'esta data'}. Você pode
        adicionar uma tarefa pontual se precisar.
      </Text>

      {onPressAddOneOff ? (
        <MetasButton
          label="+ Nova tarefa"
          variant="primary"
          size="md"
          onPress={onPressAddOneOff}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing[8],
    paddingHorizontal: spacing[6],
  },
  medallion: {
    width: 72,
    height: 72,
    borderRadius: radii.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing[5],
  },
  title: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xl,
    lineHeight: 27,
    textAlign: 'center',
    marginBottom: spacing[2],
  },
  description: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.base,
    lineHeight: 24,
    textAlign: 'center',
    maxWidth: 304,
    marginBottom: spacing[6],
  },
  hint: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: spacing[3],
  },
});
