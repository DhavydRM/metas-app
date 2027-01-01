import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ArrowRight, Check, Circle, X } from 'lucide-react-native';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { MetasButton } from '@/components/ui/MetasButton';
import { MetasTag } from '@/components/ui/MetasTag';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';
import { DayDetailData, ReportEntryRow } from '../types';

interface DayDetailSheetProps {
  visible: boolean;
  dayDetail: DayDetailData | null;
  onClose: () => void;
  onOpenInHoje: (dateIso: string) => void;
}

// Tela 07 · Bottom Sheet — Detalhe do Dia (atividades e motivos ao tocar em um dia do mapa)
export function DayDetailSheet({
  visible,
  dayDetail,
  onClose,
  onOpenInHoje,
}: DayDetailSheetProps) {
  const { colors } = useTheme();

  if (!dayDetail) {
    return null;
  }

  const renderEntryRow = (entry: ReportEntryRow) => {
    const isDone = entry.status === 'done';
    const isSkipped = entry.status === 'skipped';
    const isMissed = entry.status === 'missed';

    const rowBg = isSkipped
      ? colors.warningSoft
      : isMissed
        ? colors.dangerSoft
        : colors.bg;

    const rowBorder = isSkipped
      ? colors.warning
      : isMissed
        ? colors.danger
        : colors.border;

    const reasonText = isSkipped
      ? `Pulada · ${entry.reasonName ?? 'Sem motivo informado'}`
      : isMissed
        ? `Não feita · ${entry.reasonName ?? 'Sem motivo informado'}`
        : null;

    return (
      <View
        key={entry.id}
        style={[
          styles.entryRow,
          { backgroundColor: rowBg, borderColor: rowBorder },
        ]}
      >
        <View
          style={[
            styles.statusIcon,
            isDone && { backgroundColor: colors.success },
            isSkipped && { backgroundColor: colors.warning },
            isMissed && { backgroundColor: colors.danger },
            entry.status === 'pending' && {
              borderWidth: 2,
              borderColor: colors.borderStrong,
              backgroundColor: colors.bg,
            },
          ]}
        >
          {isDone ? <Check size={15} color={colors.textInverse} strokeWidth={2.6} /> : null}
          {isSkipped ? (
            <ArrowRight size={15} color={colors.textInverse} strokeWidth={2.5} />
          ) : null}
          {isMissed ? <X size={15} color={colors.textInverse} strokeWidth={2.5} /> : null}
          {entry.status === 'pending' ? (
            <Circle size={12} color="transparent" />
          ) : null}
        </View>

        <View style={styles.entryBody}>
          <Text
            style={[
              styles.entryTitle,
              { color: colors.text },
              isDone && styles.entryTitleDone,
            ]}
          >
            {entry.title}
          </Text>

          <View style={styles.entryTags}>
            {entry.entryType === 'one_off' ? (
              <MetasTag tone="neutral" label="Pontual" />
            ) : null}
            {entry.goalTitle ? (
              <MetasTag tone="primary" label={`Meta · ${entry.goalTitle}`} />
            ) : null}
          </View>

          {reasonText ? (
            <Text
              style={[
                styles.reasonText,
                { color: isSkipped ? colors.warning : colors.danger },
              ]}
            >
              {reasonText}
            </Text>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <View style={styles.content}>
        {/* Cabeçalho do dia selecionado */}
        <View style={styles.header}>
          <View style={styles.headerTexts}>
            <Text style={[styles.title, { color: colors.text }]}>
              {dayDetail.formattedTitle}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              {dayDetail.totalCount > 0
                ? `${dayDetail.completedCount} de ${dayDetail.totalCount} atividades concluídas · ${dayDetail.completionRate}% no dia`
                : 'Nenhuma atividade registrada neste dia'}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar detalhe do dia"
            onPress={onClose}
            style={styles.closeButton}
          >
            <X size={20} color={colors.textSecondary} strokeWidth={2.2} />
          </Pressable>
        </View>

        {dayDetail.totalCount > 0 ? (
          <>
            {/* Resumo rápido por estado */}
            <View style={styles.summaryTags}>
              <MetasTag
                tone="success"
                label={`${dayDetail.completedCount} ${
                  dayDetail.completedCount === 1 ? 'concluída' : 'concluídas'
                }`}
              />
              {dayDetail.skippedCount > 0 ? (
                <MetasTag
                  tone="warning"
                  label={`${dayDetail.skippedCount} ${
                    dayDetail.skippedCount === 1 ? 'pulada' : 'puladas'
                  }`}
                />
              ) : null}
              {dayDetail.missedCount > 0 ? (
                <MetasTag
                  tone="danger"
                  label={`${dayDetail.missedCount} ${
                    dayDetail.missedCount === 1 ? 'não feita' : 'não feitas'
                  }`}
                />
              ) : null}
            </View>

            {/* Lista de atividades do dia */}
            <View style={styles.entriesList}>
              {dayDetail.entries.map(renderEntryRow)}
            </View>
          </>
        ) : (
          <View
            style={[
              styles.emptyDayBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.emptyDayText, { color: colors.textSecondary }]}>
              Não houve atividades salvas nesta data. Você pode abrir o dia na aba Hoje para revisar ou registrar retroativamente.
            </Text>
          </View>
        )}

        <View style={styles.footer}>
          <MetasButton
            label="Abrir este dia em Hoje"
            variant="primary"
            fullWidth
            onPress={() => {
              onClose();
              onOpenInHoje(dayDetail.dateIso);
            }}
          />
        </View>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing[4],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  headerTexts: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xl,
    lineHeight: 26,
  },
  subtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  closeButton: {
    width: touchTargets.min,
    height: touchTargets.min,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -8,
    marginRight: -12,
  },
  summaryTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  entriesList: {
    gap: spacing[2],
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
    padding: spacing[3],
    borderWidth: 1,
    borderRadius: radii.md,
  },
  statusIcon: {
    width: 28,
    height: 28,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  entryBody: {
    flex: 1,
    gap: 6,
  },
  entryTitle: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  entryTitleDone: {
    textDecorationLine: 'line-through',
    opacity: 0.78,
  },
  entryTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[1],
  },
  reasonText: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  emptyDayBox: {
    padding: spacing[4],
    borderWidth: 1,
    borderRadius: radii.md,
  },
  emptyDayText: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 20,
  },
  footer: {
    paddingTop: spacing[1],
  },
});
