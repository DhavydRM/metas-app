import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomSheetModal } from '@/components/ui/BottomSheetModal';
import { MetasButton } from '@/components/ui/MetasButton';
import { MetasFilterChip } from '@/components/ui/MetasFilterChip';
import { MetasSheetTitle } from '@/components/ui/MetasSheetTitle';
import { MetasTag } from '@/components/ui/MetasTag';
import { MetasTextField } from '@/components/ui/MetasTextField';
import { getDatabase } from '@/db/database';
import { PERIOD_LABELS } from '@/features/hoje/logic';
import { HojeRepository } from '@/features/hoje/repository';
import { GoalOption, PeriodOfDay, RoutineRecord } from '@/features/hoje/types';
import { useTheme } from '@/theme/ThemeContext';
import { fontFamilies, fontSizes, radii, spacing, touchTargets } from '@/theme/tokens';

const WEEKDAYS = [
  { index: 0, short: 'D', label: 'Domingo' },
  { index: 1, short: 'S', label: 'Segunda' },
  { index: 2, short: 'T', label: 'Terça' },
  { index: 3, short: 'Q', label: 'Quarta' },
  { index: 4, short: 'Q', label: 'Quinta' },
  { index: 5, short: 'S', label: 'Sexta' },
  { index: 6, short: 'S', label: 'Sábado' },
] as const;

// Aba Ajustes integrada ao fluxo de cadastro rápido de Rotinas Fixas vindo do estado vazio de Hoje
export default function AjustesScreen() {
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ openNewRoutine?: string }>();

  const [routines, setRoutines] = useState<RoutineRecord[]>([]);
  const [goals, setGoals] = useState<GoalOption[]>([]);
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [periodOfDay, setPeriodOfDay] = useState<PeriodOfDay>('anytime');
  const [goalId, setGoalId] = useState<string | null>(null);
  const [error, setError] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    const db = await getDatabase();
    const repo = new HojeRepository(db);
    const [activeRoutines, activeGoals] = await Promise.all([
      repo.listActiveRoutines(),
      repo.listActiveGoals(),
    ]);
    setRoutines(activeRoutines);
    setGoals(activeGoals);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  // Abre automaticamente o modal de nova rotina fixa ao chegar via ?openNewRoutine=1
  useEffect(() => {
    if (params.openNewRoutine === '1') {
      setTitle('');
      setDaysOfWeek([0, 1, 2, 3, 4, 5, 6]);
      setPeriodOfDay('anytime');
      setGoalId(null);
      setError(undefined);
      setModalOpen(true);
      router.setParams({ openNewRoutine: undefined });
    }
  }, [params.openNewRoutine]);

  const toggleWeekday = (dayIndex: number) => {
    setDaysOfWeek((prev) => {
      if (prev.includes(dayIndex)) {
        return prev.length > 1 ? prev.filter((d) => d !== dayIndex) : prev;
      }
      return [...prev, dayIndex].sort((a, b) => a - b);
    });
  };

  const handleCreateRoutine = async () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Informe o nome da rotina fixa.');
      return;
    }

    try {
      setSaving(true);
      const db = await getDatabase();
      const repo = new HojeRepository(db);
      await repo.createRoutine({
        title: trimmed,
        daysOfWeek,
        periodOfDay,
        goalId,
      });
      await loadData();
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={[styles.safe, { backgroundColor: colors.bg }]}>
      <View style={[styles.container, { backgroundColor: colors.surface }]}>
        <View
          style={[
            styles.header,
            { backgroundColor: colors.bg, borderBottomColor: colors.border },
          ]}
        >
          <Text style={[styles.headerTitle, { color: colors.text }]}>Ajustes</Text>
          <MetasButton
            label="+ Nova rotina"
            variant="primary"
            size="sm"
            onPress={() => {
              setTitle('');
              setDaysOfWeek([0, 1, 2, 3, 4, 5, 6]);
              setPeriodOfDay('anytime');
              setGoalId(null);
              setError(undefined);
              setModalOpen(true);
            }}
          />
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
              ROTINAS FIXAS
            </Text>
            <Text style={[styles.sectionCount, { color: colors.textMuted }]}>
              {routines.length} {routines.length === 1 ? 'ativa' : 'ativas'}
            </Text>
          </View>

          {routines.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: colors.bg, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                Nenhuma rotina fixa cadastrada
              </Text>
              <Text style={[styles.emptyDesc, { color: colors.textSecondary }]}>
                Cadastre suas atividades recorrentes para que apareçam automaticamente na
                aba Hoje.
              </Text>
              <MetasButton
                label="Cadastrar rotina fixa"
                variant="primary"
                size="md"
                onPress={() => setModalOpen(true)}
              />
            </View>
          ) : (
            routines.map((routine) => (
              <View
                key={routine.id}
                style={[
                  styles.routineCard,
                  { backgroundColor: colors.bg, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.routineTitle, { color: colors.text }]}>
                  {routine.title}
                </Text>
                <View style={styles.routineMeta}>
                  <MetasTag label={PERIOD_LABELS[routine.periodOfDay]} tone="neutral" />
                  <MetasTag
                    label={
                      routine.daysOfWeek.length === 7
                        ? 'Todos os dias'
                        : `${routine.daysOfWeek.length}x na semana`
                    }
                    tone="primary"
                  />
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </View>

      <BottomSheetModal visible={modalOpen} onClose={() => setModalOpen(false)}>
        <MetasSheetTitle
          title="Nova rotina fixa"
          subtitle="Aparece automaticamente na tela Hoje nos dias escolhidos."
          onClose={() => setModalOpen(false)}
        />

        <View style={styles.modalBody}>
          <MetasTextField
            label="Nome da rotina"
            placeholder="Ex.: Beber 500ml de água ao acordar"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (error) setError(undefined);
            }}
            error={error}
            autoFocus
          />

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.text }]}>
              Dias da semana
            </Text>
            <View style={styles.weekdayRow}>
              {WEEKDAYS.map((day) => {
                const selected = daysOfWeek.includes(day.index);
                return (
                  <Pressable
                    key={day.index}
                    onPress={() => toggleWeekday(day.index)}
                    accessibilityRole="checkbox"
                    accessibilityLabel={day.label}
                    accessibilityState={{ checked: selected }}
                    style={[
                      styles.weekdayBtn,
                      {
                        backgroundColor: selected ? colors.primary : colors.surface,
                        borderColor: selected ? colors.primary : colors.borderStrong,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.weekdayText,
                        { color: selected ? colors.textInverse : colors.text },
                      ]}
                    >
                      {day.short}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.text }]}>
              Período do dia
            </Text>
            <View style={styles.gridRow}>
              <MetasFilterChip
                label="Qualquer hora"
                selected={periodOfDay === 'anytime'}
                onPress={() => setPeriodOfDay('anytime')}
                fullWidth
              />
              <MetasFilterChip
                label="Manhã"
                selected={periodOfDay === 'morning'}
                onPress={() => setPeriodOfDay('morning')}
                fullWidth
              />
            </View>
            <View style={styles.gridRow}>
              <MetasFilterChip
                label="Tarde"
                selected={periodOfDay === 'afternoon'}
                onPress={() => setPeriodOfDay('afternoon')}
                fullWidth
              />
              <MetasFilterChip
                label="Noite"
                selected={periodOfDay === 'night'}
                onPress={() => setPeriodOfDay('night')}
                fullWidth
              />
            </View>
          </View>

          {goals.length > 0 ? (
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: colors.text }]}>
                Vincular a uma meta (opcional)
              </Text>
              <View style={styles.chipsWrap}>
                <MetasFilterChip
                  label="Nenhuma"
                  selected={goalId === null}
                  onPress={() => setGoalId(null)}
                />
                {goals.map((goal) => (
                  <MetasFilterChip
                    key={goal.id}
                    label={goal.title}
                    selected={goalId === goal.id}
                    onPress={() => setGoalId(goal.id)}
                  />
                ))}
              </View>
            </View>
          ) : null}

          <View style={[styles.modalFooter, { borderTopColor: colors.border }]}>
            <MetasButton
              label="Salvar rotina"
              variant="primary"
              size="md"
              fullWidth
              disabled={saving}
              onPress={handleCreateRoutine}
            />
            <MetasButton
              label="Cancelar"
              variant="ghost"
              size="sm"
              fullWidth
              onPress={() => setModalOpen(false)}
            />
          </View>
        </View>
      </BottomSheetModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing[2],
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[4],
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes['2xl'],
    lineHeight: 34,
    letterSpacing: -0.5,
  },
  content: {
    padding: spacing[4],
    gap: spacing[3],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
    letterSpacing: 0.35,
  },
  sectionCount: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing[5],
    gap: spacing[3],
    alignItems: 'flex-start',
  },
  emptyTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.lg,
  },
  emptyDesc: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.base,
    lineHeight: 23,
  },
  routineCard: {
    borderWidth: 1,
    borderRadius: radii.md,
    padding: spacing[4],
    gap: spacing[2],
  },
  routineTitle: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.base,
    lineHeight: 22,
  },
  routineMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  modalBody: {
    gap: spacing[5],
  },
  fieldGroup: {
    gap: spacing[2],
  },
  fieldLabel: {
    fontFamily: fontFamilies.semibold,
    fontSize: fontSizes.sm,
  },
  weekdayRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  weekdayBtn: {
    flex: 1,
    minHeight: touchTargets.min,
    borderWidth: 1.5,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayText: {
    fontFamily: fontFamilies.bold,
    fontSize: fontSizes.sm,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing[2],
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[2],
  },
  modalFooter: {
    paddingTop: spacing[3],
    borderTopWidth: 1,
    gap: 6,
  },
});
