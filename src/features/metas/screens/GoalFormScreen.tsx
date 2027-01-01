import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Repeat, X } from 'lucide-react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { MetasButton } from '@/components/ui/MetasButton';
import { MetasCleanField } from '@/components/ui/MetasCleanField';
import { MetasFilterChip } from '@/components/ui/MetasFilterChip';
import { getDatabase } from '@/db/database';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing } from '@/theme/tokens';
import { QuickRoutineSheet } from '../components/QuickRoutineSheet';
import { SubgoalFormSheet } from '../components/SubgoalFormSheet';
import { GOAL_CATEGORIES } from '../constants';
import {
  formatIsoToInputBR,
  formatRoutineSchedule,
  GoalFormErrors,
  maskDateInputBR,
  validateGoalForm,
} from '../logic';
import { createGoal, getGoalWithDetails, updateGoal } from '../repository';
import { DraftRoutineInput, DraftSubgoalInput, GoalCategory } from '../types';

interface GoalFormScreenProps {
  mode: 'create' | 'edit';
  goalId?: string;
}

// Tela 03 · Nova / Editar Meta SMART.
// Regras explícitas do produto:
// - Sem botão de ajuda (?), sem dicas, sem helper text e sem "Ex.: ..."
// - Sem campo "Ano" (a meta entra automaticamente no ano atual e segue contínua até o prazo final)
// - Bloco "A · Alcançável" permite adicionar rotinas já vinculadas automaticamente à meta
export function GoalFormScreen({ mode, goalId }: GoalFormScreenProps) {
  const router = useRouter();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const [loading, setLoading] = useState(mode === 'edit');
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GoalCategory | null>(null);
  const [subgoals, setSubgoals] = useState<DraftSubgoalInput[]>([]);
  const [achievableNote, setAchievableNote] = useState('');
  const [routines, setRoutines] = useState<DraftRoutineInput[]>([]);
  const [relevantNote, setRelevantNote] = useState('');
  const [deadlineInput, setDeadlineInput] = useState('');
  const [errors, setErrors] = useState<GoalFormErrors>({});

  const [categorySheetVisible, setCategorySheetVisible] = useState(false);
  const [subgoalSheetState, setSubgoalSheetState] = useState<{
    visible: boolean;
    editIndex: number | null;
  }>({ visible: false, editIndex: null });
  const [routineSheetVisible, setRoutineSheetVisible] = useState(false);

  useEffect(() => {
    if (mode !== 'edit' || !goalId) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const db = await getDatabase();
        const existing = await getGoalWithDetails(db, goalId);
        if (!existing || cancelled) return;

        setTitle(existing.title);
        setDescription(existing.description ?? '');
        setCategory(existing.category);
        setSubgoals(
          existing.subgoals.map((item) => ({
            id: item.id,
            title: item.title,
            deadline: item.deadline,
          })),
        );
        setAchievableNote(existing.achievableNote ?? '');
        setRoutines(
          existing.linkedRoutines.map((item) => ({
            id: item.id,
            title: item.title,
            daysOfWeek: item.daysOfWeek,
            periodOfDay: item.periodOfDay,
          })),
        );
        setRelevantNote(existing.relevantNote ?? '');
        setDeadlineInput(formatIsoToInputBR(existing.deadline));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [mode, goalId]);

  const handleSave = async () => {
    const validation = validateGoalForm({ title, deadlineInput });
    if (!validation.isValid || !validation.deadlineIso) {
      setErrors(validation.errors);
      return;
    }

    setSaving(true);
    try {
      const db = await getDatabase();
      const payload = {
        title: title.trim(),
        description: description.trim() || null,
        achievableNote: achievableNote.trim() || null,
        relevantNote: relevantNote.trim() || null,
        deadline: validation.deadlineIso,
        category,
        subgoals,
        routines,
      };

      if (mode === 'edit' && goalId) {
        await updateGoal(db, goalId, payload);
        router.back();
      } else {
        const createdId = await createGoal(db, payload);
        router.replace({ pathname: '/metas/[id]', params: { id: createdId } });
      }
    } finally {
      setSaving(false);
    }
  };

  const editingSubgoal =
    subgoalSheetState.editIndex !== null
      ? subgoals[subgoalSheetState.editIndex] ?? null
      : null;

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

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: colors.bg }]}
    >
      {/* Barra superior limpa (sem botão ?) */}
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
          <ChevronLeft size={22} color={colors.text} strokeWidth={2.2} />
        </Pressable>
        <Text style={[styles.screenTitle, { color: colors.text }]}>
          {mode === 'edit' ? 'Editar meta SMART' : 'Nova meta SMART'}
        </Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={[styles.scroll, { backgroundColor: colors.surface }]}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* S · Específica (sem campo de ano — ano atual é aplicado automaticamente) */}
          <View
            style={[
              styles.sectionCard,
              { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
          >
            <View style={styles.pillarHeader}>
              <View
                style={[
                  styles.pillarBadge,
                  {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.primaryBorder,
                  },
                ]}
              >
                <Text style={[styles.pillarBadgeText, { color: colors.primary }]}>
                  S
                </Text>
              </View>
              <Text style={[styles.pillarTitle, { color: colors.text }]}>
                Específica
              </Text>
            </View>

            <MetasCleanField
              label="Título *"
              value={title}
              onChangeText={(text) => {
                setTitle(text);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              error={errors.title}
            />

            <MetasCleanField
              label="Descrição (opcional)"
              kind="textarea"
              value={description}
              onChangeText={setDescription}
            />

            <MetasCleanField
              label="Categoria (opcional)"
              kind="select"
              value={category ?? ''}
              placeholder="Selecionar"
              onPress={() => setCategorySheetVisible(true)}
            />
          </View>

          {/* M · Mensurável (permite salvar sem submetas ou adicionar quantas quiser) */}
          <View
            style={[
              styles.sectionCard,
              { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
          >
            <View style={styles.pillarHeader}>
              <View
                style={[
                  styles.pillarBadge,
                  {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.primaryBorder,
                  },
                ]}
              >
                <Text style={[styles.pillarBadgeText, { color: colors.primary }]}>
                  M
                </Text>
              </View>
              <Text style={[styles.pillarTitle, { color: colors.text }]}>
                Mensurável
              </Text>
            </View>

            {subgoals.length > 0 ? (
              <View style={styles.draftList}>
                {subgoals.map((item, index) => (
                  <View
                    key={item.id ?? `draft-sub-${index}`}
                    style={[
                      styles.draftRow,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                  >
                    <Pressable
                      accessibilityRole="button"
                      onPress={() =>
                        setSubgoalSheetState({ visible: true, editIndex: index })
                      }
                      style={styles.draftRowBody}
                    >
                      <Text style={[styles.draftRowTitle, { color: colors.text }]}>
                        {item.title}
                      </Text>
                      {item.deadline ? (
                        <Text
                          style={[
                            styles.draftRowMeta,
                            { color: colors.textMuted },
                          ]}
                        >
                          Prazo: {formatIsoToInputBR(item.deadline)}
                        </Text>
                      ) : null}
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remover submeta ${item.title}`}
                      onPress={() =>
                        setSubgoals((prev) => prev.filter((_, i) => i !== index))
                      }
                      style={styles.removeRowButton}
                    >
                      <X size={18} color={colors.textMuted} strokeWidth={2} />
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}

            <MetasButton
              label="+ Adicionar submeta"
              variant="secondary"
              fullWidth
              onPress={() =>
                setSubgoalSheetState({ visible: true, editIndex: null })
              }
            />
          </View>

          {/* A · Alcançável + atalho direto para criar rotinas vinculadas */}
          <View
            style={[
              styles.sectionCard,
              { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
          >
            <View style={styles.pillarHeader}>
              <View
                style={[
                  styles.pillarBadge,
                  {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.primaryBorder,
                  },
                ]}
              >
                <Text style={[styles.pillarBadgeText, { color: colors.primary }]}>
                  A
                </Text>
              </View>
              <Text style={[styles.pillarTitle, { color: colors.text }]}>
                Alcançável
              </Text>
            </View>

            <MetasCleanField
              label="Como será alcançada (opcional)"
              kind="textarea"
              value={achievableNote}
              onChangeText={setAchievableNote}
            />

            <View style={styles.linkedRoutinesSection}>
              <Text style={[styles.subLabel, { color: colors.text }]}>
                Rotinas vinculadas (opcional)
              </Text>

              {routines.length > 0 ? (
                <View style={styles.draftList}>
                  {routines.map((routine, index) => (
                    <View
                      key={routine.id ?? `draft-rtn-${index}`}
                      style={[
                        styles.draftRow,
                        {
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <View style={styles.routineLeft}>
                        <View
                          style={[
                            styles.routineIconBadge,
                            { backgroundColor: colors.primarySoft },
                          ]}
                        >
                          <Repeat size={16} color={colors.primary} strokeWidth={2} />
                        </View>
                        <View style={styles.draftRowBody}>
                          <Text
                            style={[styles.draftRowTitle, { color: colors.text }]}
                          >
                            {routine.title}
                          </Text>
                          <Text
                            style={[
                              styles.draftRowMeta,
                              { color: colors.textMuted },
                            ]}
                          >
                            {formatRoutineSchedule(
                              routine.daysOfWeek,
                              routine.periodOfDay,
                            )}
                          </Text>
                        </View>
                      </View>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={`Remover rotina ${routine.title}`}
                        onPress={() =>
                          setRoutines((prev) =>
                            prev.filter((_, i) => i !== index),
                          )
                        }
                        style={styles.removeRowButton}
                      >
                        <X size={18} color={colors.textMuted} strokeWidth={2} />
                      </Pressable>
                    </View>
                  ))}
                </View>
              ) : null}

              <MetasButton
                label="+ Adicionar rotina"
                variant="secondary"
                fullWidth
                onPress={() => setRoutineSheetVisible(true)}
              />
            </View>
          </View>

          {/* R · Relevante */}
          <View
            style={[
              styles.sectionCard,
              { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
          >
            <View style={styles.pillarHeader}>
              <View
                style={[
                  styles.pillarBadge,
                  {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.primaryBorder,
                  },
                ]}
              >
                <Text style={[styles.pillarBadgeText, { color: colors.primary }]}>
                  R
                </Text>
              </View>
              <Text style={[styles.pillarTitle, { color: colors.text }]}>
                Relevante
              </Text>
            </View>

            <MetasCleanField
              label="Por que é relevante (opcional)"
              kind="textarea"
              value={relevantNote}
              onChangeText={setRelevantNote}
            />
          </View>

          {/* T · Temporal */}
          <View
            style={[
              styles.sectionCard,
              { backgroundColor: colors.bg, borderColor: colors.border },
            ]}
          >
            <View style={styles.pillarHeader}>
              <View
                style={[
                  styles.pillarBadge,
                  {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.primaryBorder,
                  },
                ]}
              >
                <Text style={[styles.pillarBadgeText, { color: colors.primary }]}>
                  T
                </Text>
              </View>
              <Text style={[styles.pillarTitle, { color: colors.text }]}>
                Temporal
              </Text>
            </View>

            <MetasCleanField
              label="Prazo final *"
              kind="date"
              value={deadlineInput}
              placeholder="DD/MM/AAAA"
              onChangeText={(text) => {
                setDeadlineInput(maskDateInputBR(text));
                if (errors.deadline) {
                  setErrors((prev) => ({ ...prev, deadline: undefined }));
                }
              }}
              error={errors.deadline}
            />
          </View>
        </ScrollView>

        {/* Rodapé fixo com CTA principal */}
        <View
          style={[
            styles.footer,
            {
              backgroundColor: colors.bg,
              borderTopColor: colors.border,
              paddingBottom: Math.max(spacing[5], insets.bottom + spacing[3]),
            },
          ]}
        >
          <MetasButton
            label={mode === 'edit' ? 'Salvar alterações' : 'Salvar meta'}
            variant="primary"
            fullWidth
            disabled={saving}
            onPress={() => void handleSave()}
          />
        </View>
      </KeyboardAvoidingView>

      {/* Bottom Sheet de seleção de Categoria */}
      <BottomSheetModal
        visible={categorySheetVisible}
        onClose={() => setCategorySheetVisible(false)}
      >
        <View style={styles.categorySheet}>
          <Text style={[styles.categorySheetTitle, { color: colors.text }]}>
            Categoria
          </Text>
          <View style={styles.chipWrap}>
            <MetasFilterChip
              label="Sem categoria"
              selected={category === null}
              onPress={() => {
                setCategory(null);
                setCategorySheetVisible(false);
              }}
            />
            {GOAL_CATEGORIES.map((item) => (
              <MetasFilterChip
                key={item}
                label={item}
                selected={category === item}
                onPress={() => {
                  setCategory(item);
                  setCategorySheetVisible(false);
                }}
              />
            ))}
          </View>
        </View>
      </BottomSheetModal>

      {/* Bottom Sheet de Nova / Editar Submeta */}
      <SubgoalFormSheet
        visible={subgoalSheetState.visible}
        mode={subgoalSheetState.editIndex !== null ? 'edit' : 'create'}
        initialTitle={editingSubgoal?.title ?? ''}
        initialDeadlineIso={editingSubgoal?.deadline ?? null}
        onClose={() => setSubgoalSheetState({ visible: false, editIndex: null })}
        onSave={(data) => {
          if (subgoalSheetState.editIndex !== null) {
            const targetIdx = subgoalSheetState.editIndex;
            setSubgoals((prev) =>
              prev.map((item, idx) =>
                idx === targetIdx ? { ...item, ...data } : item,
              ),
            );
          } else {
            setSubgoals((prev) => [...prev, data]);
          }
        }}
        onDelete={
          subgoalSheetState.editIndex !== null
            ? () => {
                const targetIdx = subgoalSheetState.editIndex;
                setSubgoals((prev) => prev.filter((_, idx) => idx !== targetIdx));
              }
            : undefined
        }
      />

      {/* Bottom Sheet rápido de Nova Rotina vinculada */}
      <QuickRoutineSheet
        visible={routineSheetVisible}
        onClose={() => setRoutineSheetVisible(false)}
        onSave={(routine) => setRoutines((prev) => [...prev, routine])}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
    height: 52,
    paddingHorizontal: spacing[2],
    borderBottomWidth: 1,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xl,
    lineHeight: 27,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing[4],
    paddingBottom: spacing[6],
    gap: spacing[4],
  },
  sectionCard: {
    padding: spacing[4],
    borderRadius: radii.lg,
    borderWidth: 1,
    gap: 14,
  },
  pillarHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  pillarBadge: {
    width: 28,
    height: 28,
    borderRadius: radii.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillarBadgeText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    lineHeight: 18,
  },
  pillarTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.lg,
    lineHeight: 24,
  },
  draftList: {
    gap: spacing[2],
  },
  draftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[2],
    minHeight: 56,
    paddingVertical: 10,
    paddingLeft: 12,
    paddingRight: 8,
    borderRadius: radii.md,
    borderWidth: 1,
  },
  draftRowBody: {
    flex: 1,
    gap: 2,
  },
  draftRowTitle: {
    fontFamily: fontFamilies.medium,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  draftRowMeta: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  removeRowButton: {
    width: 40,
    height: 40,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkedRoutinesSection: {
    gap: spacing[2],
    paddingTop: spacing[1],
  },
  subLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
    lineHeight: 19,
  },
  routineLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    flex: 1,
  },
  routineIconBadge: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingHorizontal: spacing[4],
    paddingTop: 14,
    borderTopWidth: 1,
  },
  categorySheet: {
    gap: spacing[4],
  },
  categorySheetTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.xl,
    lineHeight: 27,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
});
