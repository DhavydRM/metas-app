import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { MetasButton } from '@/components/ui/MetasButton';
import { MetasSheetTitle } from '@/components/ui/MetasSheetTitle';
import { MetasTag } from '@/components/ui/MetasTag';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';
import { formatCompactDatePtBr } from '../dateUtils';
import { DailyEntryView, YesterdayPendingSummary } from '../types';

export interface YesterdayPendingSheetProps {
  visible: boolean;
  summary: YesterdayPendingSummary;
  onClose: () => void;
  onRegisterReason: (entry: DailyEntryView) => void;
  onBringToToday: (entry: DailyEntryView) => Promise<void>;
  onDismissOneOff: (entry: DailyEntryView) => Promise<void>;
}

// Bottom Sheet — Pendências de Ontem (Tela 04 aprovada no Doop — Ajuste 3)
export function YesterdayPendingSheet({
  visible,
  summary,
  onClose,
  onRegisterReason,
  onBringToToday,
  onDismissOneOff,
}: YesterdayPendingSheetProps) {
  const { colors } = useTheme();

  const subtitle = `${formatCompactDatePtBr(summary.yesterdayDate)} · ${summary.totalCount} ${
    summary.totalCount === 1 ? 'item para revisar' : 'itens para revisar'
  }`;

  return (
    <BottomSheetModal visible={visible} onClose={onClose}>
      <MetasSheetTitle
        title="Pendências de ontem"
        subtitle={subtitle}
        onClose={onClose}
      />

      <View style={styles.body}>
        {summary.routinesWithoutReason.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                ROTINAS SEM MOTIVO
              </Text>
              <Text style={[styles.sectionCount, { color: colors.danger }]}>
                {summary.routinesWithoutReason.length}{' '}
                {summary.routinesWithoutReason.length === 1 ? 'item' : 'itens'}
              </Text>
            </View>

            {summary.routinesWithoutReason.map((entry) => (
              <View
                key={entry.id}
                style={[
                  styles.itemCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.itemCopy}>
                  <Text style={[styles.itemTitle, { color: colors.text }]}>
                    {entry.title}
                  </Text>
                  <View style={styles.tagsRow}>
                    {entry.goalTitle ? (
                      <MetasTag label={`Meta · ${entry.goalTitle}`} tone="primary" />
                    ) : null}
                    <MetasTag label="Sem motivo" tone="danger" />
                  </View>
                </View>

                <MetasButton
                  label="Registrar motivo"
                  variant="secondary"
                  size="md"
                  fullWidth
                  onPress={() => onRegisterReason(entry)}
                />
              </View>
            ))}
          </View>
        ) : null}

        {summary.unfinishedOneOffs.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                TAREFAS PONTUAIS DE ONTEM
              </Text>
              <Text style={[styles.sectionCount, { color: colors.textMuted }]}>
                {summary.unfinishedOneOffs.length}{' '}
                {summary.unfinishedOneOffs.length === 1 ? 'item' : 'itens'}
              </Text>
            </View>

            {summary.unfinishedOneOffs.map((entry) => (
              <View
                key={entry.id}
                style={[
                  styles.itemCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.itemCopy}>
                  <Text style={[styles.itemTitle, { color: colors.text }]}>
                    {entry.title}
                  </Text>
                  <View style={styles.tagsRow}>
                    <MetasTag label="Pontual" tone="neutral" />
                    <MetasTag label="Não concluída ontem" tone="warning" />
                  </View>
                </View>

                <View style={styles.dualActions}>
                  <View style={styles.primaryCol}>
                    <MetasButton
                      label="Trazer para hoje"
                      variant="primary"
                      size="md"
                      fullWidth
                      onPress={() => onBringToToday(entry)}
                    />
                  </View>
                  <View style={styles.secondaryCol}>
                    <MetasButton
                      label="Descartar"
                      variant="secondary"
                      size="md"
                      fullWidth
                      onPress={() => onDismissOneOff(entry)}
                    />
                  </View>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {summary.totalCount === 0 ? (
          <Text style={[styles.allDoneText, { color: colors.textSecondary }]}>
            Todas as pendências de ontem foram revisadas.
          </Text>
        ) : null}

        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <MetasButton
            label="Concluir revisão"
            variant="ghost"
            size="md"
            fullWidth
            onPress={onClose}
          />
        </View>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing[5],
  },
  section: {
    gap: spacing[2],
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  sectionTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
    letterSpacing: 0.3,
  },
  sectionCount: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  itemCard: {
    borderWidth: 1,
    borderRadius: radii.md,
    padding: 14,
    gap: spacing[3],
  },
  itemCopy: {
    gap: 6,
  },
  itemTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  dualActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  primaryCol: {
    flex: 1.4,
  },
  secondaryCol: {
    flex: 1,
  },
  allDoneText: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.base,
    textAlign: 'center',
    paddingVertical: spacing[6],
  },
  footer: {
    paddingTop: spacing[3],
    borderTopWidth: 1,
  },
});
