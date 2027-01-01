import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowUpDown,
  Check,
  ChevronLeft,
  MoreVertical,
  Repeat,
} from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MetasButton } from '@/components/ui/MetasButton';
import { MetasProgressBar } from '@/components/ui/MetasProgressBar';
import { MetasTag } from '@/components/ui/MetasTag';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';
import { DeleteGoalDialog } from '../components/DeleteGoalDialog';
import { GoalMenuSheet } from '../components/GoalMenuSheet';
import { MetasSubgoalRow } from '../components/MetasSubgoalRow';
import { SubgoalFormSheet } from '../components/SubgoalFormSheet';
import { GOAL_STATUS_LABELS } from '../constants';
import { useGoalDetail } from '../hooks/useGoalDetail';
import {
  formatDateLongBR,
  formatDateShortBR,
  formatRoutineSchedule,
  formatSubgoalsProgressLabel,
  shouldShowCompleteBanner,
} from '../logic';
import { Subgoal } from '../types';

interface GoalDetailScreenProps {
  goalId: string;
}

// Telas 02 (Detalhe da Meta SMART) e 07 (Banner 100% & Modo Reordenar),
// integradas aos modais 06 (Submeta), 08 (Menu ⋮) e 09 (Confirmar Exclusão).
// Ordem vertical fixa definida: Cabeçalho -> Submetas -> Rotinas vinculadas -> Pilares SMART.
export function GoalDetailScreen({ goalId }: GoalDetailScreenProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const {
    goal,
    loading,
    error,
    refresh,
    handleToggleSubgoal,
    handleCreateSubgoal,
    handleUpdateSubgoal,
    handleDeleteSubgoal,
    handleMoveSubgoal,
    handleChangeStatus,
    handleDeleteGoal,
  } = useGoalDetail(goalId);

  const [isReordering, setIsReordering] = useState(false);
  const [subgoalSheetState, setSubgoalSheetState] = useState<{
    visible: boolean;
    mode: 'create' | 'edit';
    subgoal: Subgoal | null;
  }>({ visible: false, mode: 'create', subgoal: null });
  const [menuVisible, setMenuVisible] = useState(false);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDeleteGoal = async () => {
    setDeleting(true);
    try {
      await handleDeleteGoal();
      setDeleteDialogVisible(false);
      router.replace('/(tabs)/metas');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView
        edges={['top']}
        style={[styles.safeArea, { backgroundColor: colors.bg }]}
      >
        <View style={[styles.centered, { backgroundColor: colors.surface }]}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!goal || error) {
    return (
      <SafeAreaView
        edges={['top']}
        style={[styles.safeArea, { backgroundColor: colors.bg }]}
      >
        <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <ChevronLeft size={20} color={colors.primary} strokeWidth={2.2} />
            <Text style={[styles.backLabel, { color: colors.primary }]}>Voltar</Text>
          </Pressable>
        </View>
        <View style={[styles.centered, { backgroundColor: colors.surface }]}>
          <Text style={[styles.notFoundTitle, { color: colors.text }]}>
            {error ?? 'Meta não encontrada'}
          </Text>
          <MetasButton
            label="Voltar para Metas"
            onPress={() => (error ? refresh() : router.replace('/(tabs)/metas'))}
          />
        </View>
      </SafeAreaView>
    );
  }

  const showCompleteBanner = shouldShowCompleteBanner(goal, goal.subgoals);
  const isProgressComplete =
    goal.status === 'completed' ||
    (goal.progress.total > 0 && goal.progress.percentage === 100);

  const statusTone =
    goal.status === 'completed'
      ? 'success'
      : goal.status === 'archived'
        ? 'warning'
        : 'neutral';

  const measurableSummary =
    goal.progress.total === 0
      ? 'Ainda sem submetas cadastradas.'
      : goal.progress.total === 1
        ? `${goal.progress.completed} de 1 submeta concluída.`
        : `${goal.progress.completed} de ${goal.progress.total} submetas concluídas (${goal.progress.percentage}%).`;

  const smartPillars: { label: string; value: string }[] = [
    {
      label: 'S · ESPECÍFICA',
      value: goal.description ? `${goal.title}\n${goal.description}` : goal.title,
    },
    {
      label: 'M · MENSURÁVEL',
      value: measurableSummary,
    },
    ...(goal.achievableNote
      ? [{ label: 'A · ALCANÇÁVEL', value: goal.achievableNote }]
      : []),
    ...(goal.relevantNote
      ? [{ label: 'R · RELEVANTE', value: goal.relevantNote }]
      : []),
    {
      label: 'T · TEMPORAL',
      value: `Prazo final em ${formatDateLongBR(goal.deadline)}.`,
    },
  ];

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.bg }]}
    >
      {/* Barra superior: ← Voltar e menu ⋮ */}
      <View
        style={[
          styles.topBar,
          {
            backgroundColor: colors.bg,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.backButton,
            pressed && { backgroundColor: colors.surface },
          ]}
        >
          <ChevronLeft size={20} color={colors.primary} strokeWidth={2.2} />
          <Text style={[styles.backLabel, { color: colors.primary }]}>Voltar</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Opções da meta"
          onPress={() => setMenuVisible(true)}
          style={({ pressed }) => [
            styles.menuButton,
            pressed && { backgroundColor: colors.surface },
          ]}
        >
          <MoreVertical size={22} color={colors.text} strokeWidth={2} />
        </Pressable>
      </View>

      <ScrollView
        style={[styles.scroll, { backgroundColor: colors.surface }]}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Banner discreto de conclusão 100% em 1 toque (Tela 07) */}
        {showCompleteBanner ? (
          <View
            style={[
              styles.completeBanner,
              {
                backgroundColor: colors.successSoft,
                borderColor: colors.heatmapMid,
              },
            ]}
          >
            <View style={styles.completeBannerTop}>
              <View
                style={[styles.completeIcon, { backgroundColor: colors.success }]}
              >
                <Check size={18} color={colors.textInverse} strokeWidth={2.4} />
              </View>
              <View style={styles.completeTextWrap}>
                <Text style={[styles.completeTitle, { color: colors.text }]}>
                  Todas as submetas foram concluídas!
                </Text>
                <Text
                  style={[styles.completeSubtitle, { color: colors.textSecondary }]}
                >
                  O status continua em andamento até você confirmar a conclusão.
                </Text>
              </View>
            </View>
            <MetasButton
              label="Concluir meta"
              variant="primary"
              fullWidth
              onPress={() => void handleChangeStatus('completed')}
            />
          </View>
        ) : null}

        {/* 1. Cabeçalho da Meta */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.bg,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.metaTopRow}>
            <View style={styles.tagsRow}>
              {goal.category ? (
                <MetasTag label={goal.category} tone="primary" />
              ) : null}
              <MetasTag label={GOAL_STATUS_LABELS[goal.status]} tone={statusTone} />
            </View>
            <Text style={[styles.deadlineText, { color: colors.textMuted }]}>
              Prazo: {formatDateShortBR(goal.deadline)}
            </Text>
          </View>

          <Text style={[styles.goalTitle, { color: colors.text }]}>
            {goal.title}
          </Text>

          <MetasProgressBar
            progress={goal.progress.percentage}
            label={formatSubgoalsProgressLabel(goal.progress)}
            value={`${goal.progress.percentage}%`}
            tone={isProgressComplete ? 'success' : 'primary'}
          />
        </View>

        {/* 2. Submetas */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text
              style={[
                isReordering ? styles.sectionTitleCompact : styles.sectionTitle,
                { color: colors.text },
              ]}
            >
              {isReordering ? 'Reordenando submetas' : 'Submetas'}
            </Text>

            {isReordering ? (
              <MetasButton
                label="Concluir ordem"
                size="sm"
                variant="primary"
                onPress={() => setIsReordering(false)}
              />
            ) : (
              <View style={styles.sectionActions}>
                {goal.subgoals.length >= 2 ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Reordenar submetas"
                    onPress={() => setIsReordering(true)}
                    style={({ pressed }) => [
                      styles.reorderToggle,
                      {
                        backgroundColor: pressed ? colors.surface : colors.bg,
                        borderColor: colors.borderStrong,
                      },
                    ]}
                  >
                    <ArrowUpDown size={15} color={colors.text} strokeWidth={2} />
                    <Text style={[styles.reorderLabel, { color: colors.text }]}>
                      Reordenar
                    </Text>
                  </Pressable>
                ) : null}

                <MetasButton
                  label="+ Submeta"
                  size="sm"
                  variant="primary"
                  onPress={() =>
                    setSubgoalSheetState({
                      visible: true,
                      mode: 'create',
                      subgoal: null,
                    })
                  }
                />
              </View>
            )}
          </View>

          {goal.subgoals.length === 0 ? (
            <View
              style={[
                styles.emptySubgoalsCard,
                {
                  backgroundColor: colors.bg,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text style={[styles.emptySubgoalsTitle, { color: colors.text }]}>
                Nenhuma submeta adicionada
              </Text>
              <Text
                style={[
                  styles.emptySubgoalsText,
                  { color: colors.textSecondary },
                ]}
              >
                Adicione o primeiro marco para acompanhar o progresso desta meta.
              </Text>
              <MetasButton
                label="+ Adicionar primeira submeta"
                variant="secondary"
                onPress={() =>
                  setSubgoalSheetState({
                    visible: true,
                    mode: 'create',
                    subgoal: null,
                  })
                }
              />
            </View>
          ) : (
            <View style={styles.subgoalsList}>
              {goal.subgoals.map((subgoal, index) => (
                <MetasSubgoalRow
                  key={subgoal.id}
                  subgoal={subgoal}
                  mode={isReordering ? 'reorder' : 'normal'}
                  isFirst={index === 0}
                  isLast={index === goal.subgoals.length - 1}
                  onToggle={() =>
                    void handleToggleSubgoal(subgoal.id, !subgoal.isCompleted)
                  }
                  onEdit={() =>
                    setSubgoalSheetState({
                      visible: true,
                      mode: 'edit',
                      subgoal,
                    })
                  }
                  onMoveUp={() => void handleMoveSubgoal(index, 'up')}
                  onMoveDown={() => void handleMoveSubgoal(index, 'down')}
                />
              ))}
            </View>
          )}
        </View>

        {/* 3. Rotinas vinculadas */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Rotinas vinculadas
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/(tabs)/ajustes')}
              style={styles.manageRoutinesLink}
            >
              <Text style={[styles.manageRoutinesText, { color: colors.primary }]}>
                Gerenciar rotinas →
              </Text>
            </Pressable>
          </View>

          <View
            style={[
              styles.groupedCard,
              {
                backgroundColor: colors.bg,
                borderColor: colors.border,
              },
            ]}
          >
            {goal.linkedRoutines.length === 0 ? (
              <View style={styles.emptyRoutineRow}>
                <Text
                  style={[styles.emptyRoutineText, { color: colors.textMuted }]}
                >
                  Nenhuma rotina vinculada a esta meta.
                </Text>
              </View>
            ) : (
              goal.linkedRoutines.map((routine, index) => (
                <View
                  key={routine.id}
                  style={[
                    styles.routineRow,
                    index < goal.linkedRoutines.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.routineIconBadge,
                      { backgroundColor: colors.primarySoft },
                    ]}
                  >
                    <Repeat size={18} color={colors.primary} strokeWidth={2} />
                  </View>
                  <View style={styles.routineBody}>
                    <Text style={[styles.routineTitle, { color: colors.text }]}>
                      {routine.title}
                    </Text>
                    <Text
                      style={[styles.routineSchedule, { color: colors.textMuted }]}
                    >
                      {formatRoutineSchedule(
                        routine.daysOfWeek,
                        routine.periodOfDay,
                      )}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </View>
        </View>

        {/* 4. Pilares SMART */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Pilares SMART
          </Text>

          <View
            style={[
              styles.groupedCard,
              {
                backgroundColor: colors.bg,
                borderColor: colors.border,
              },
            ]}
          >
            {smartPillars.map((pillar, index) => (
              <View
                key={pillar.label}
                style={[
                  styles.pillarRow,
                  index < smartPillars.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <Text style={[styles.pillarLabel, { color: colors.primary }]}>
                  {pillar.label}
                </Text>
                <Text
                  style={[styles.pillarValue, { color: colors.textSecondary }]}
                >
                  {pillar.value}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Tela 06 · Bottom Sheet Nova / Editar Submeta */}
      <SubgoalFormSheet
        visible={subgoalSheetState.visible}
        mode={subgoalSheetState.mode}
        initialTitle={subgoalSheetState.subgoal?.title ?? ''}
        initialDeadlineIso={subgoalSheetState.subgoal?.deadline ?? null}
        onClose={() =>
          setSubgoalSheetState({ visible: false, mode: 'create', subgoal: null })
        }
        onSave={async (data) => {
          if (subgoalSheetState.mode === 'edit' && subgoalSheetState.subgoal) {
            await handleUpdateSubgoal(subgoalSheetState.subgoal.id, data);
          } else {
            await handleCreateSubgoal(data);
          }
        }}
        onDelete={
          subgoalSheetState.mode === 'edit' && subgoalSheetState.subgoal
            ? async () => {
                if (subgoalSheetState.subgoal) {
                  await handleDeleteSubgoal(subgoalSheetState.subgoal.id);
                }
              }
            : undefined
        }
      />

      {/* Tela 08 · Menu da Meta (⋮) */}
      <GoalMenuSheet
        visible={menuVisible}
        goalTitle={goal.title}
        status={goal.status}
        onClose={() => setMenuVisible(false)}
        onEdit={() =>
          router.push({ pathname: '/metas/editar/[id]', params: { id: goal.id } })
        }
        onToggleComplete={() =>
          void handleChangeStatus(
            goal.status === 'completed' ? 'active' : 'completed',
          )
        }
        onToggleArchive={() =>
          void handleChangeStatus(
            goal.status === 'archived' ? 'active' : 'archived',
          )
        }
        onRequestDelete={() => setDeleteDialogVisible(true)}
      />

      {/* Tela 09 · Diálogo Confirmar Exclusão */}
      <DeleteGoalDialog
        visible={deleteDialogVisible}
        loading={deleting}
        onCancel={() => setDeleteDialogVisible(false)}
        onConfirm={() => void handleConfirmDeleteGoal()}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 52,
    paddingHorizontal: spacing[2],
    borderBottomWidth: 1,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 44,
    paddingHorizontal: spacing[3],
    borderRadius: radii.md,
  },
  backLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 20,
  },
  menuButton: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[8],
    gap: spacing[6],
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing[6],
    gap: spacing[4],
  },
  notFoundTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.lg,
    textAlign: 'center',
  },
  completeBanner: {
    padding: spacing[4],
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: spacing[3],
  },
  completeBannerTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[3],
  },
  completeIcon: {
    width: 32,
    height: 32,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  completeTextWrap: {
    flex: 1,
    gap: 4,
  },
  completeTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  completeSubtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  card: {
    padding: spacing[4],
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: 14,
  },
  metaTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
    flexWrap: 'wrap',
  },
  tagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  deadlineText: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.xs,
    lineHeight: 16,
  },
  goalTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.xl,
    lineHeight: 27,
    letterSpacing: -0.3,
  },
  section: {
    gap: spacing[3],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  sectionTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xl,
    lineHeight: 27,
  },
  sectionTitleCompact: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.lg,
    lineHeight: 24,
  },
  sectionActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  reorderToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: touchTargets.headerCompact,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    borderWidth: 1.5,
  },
  reorderLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
  subgoalsList: {
    gap: spacing[2],
  },
  emptySubgoalsCard: {
    padding: spacing[5],
    borderRadius: radii.lg,
    borderWidth: 1,
    alignItems: 'center',
    gap: spacing[3],
  },
  emptySubgoalsTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    textAlign: 'center',
  },
  emptySubgoalsText: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 20,
    textAlign: 'center',
  },
  manageRoutinesLink: {
    minHeight: 36,
    justifyContent: 'center',
  },
  manageRoutinesText: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
  groupedCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  emptyRoutineRow: {
    padding: spacing[4],
  },
  emptyRoutineText: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 20,
  },
  routineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    paddingHorizontal: spacing[4],
    paddingVertical: 14,
  },
  routineIconBadge: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routineBody: {
    flex: 1,
    gap: 2,
  },
  routineTitle: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  routineSchedule: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  pillarRow: {
    paddingHorizontal: spacing[4],
    paddingVertical: 14,
    gap: 6,
  },
  pillarLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xs,
    lineHeight: 16,
    letterSpacing: 0.3,
  },
  pillarValue: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.base,
    lineHeight: 24,
  },
});
