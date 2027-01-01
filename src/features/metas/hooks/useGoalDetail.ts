import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { getDatabase } from '@/db/database';
import { reorderSubgoals } from '../logic';
import {
  addSubgoal,
  deleteGoal,
  deleteSubgoal,
  getGoalWithDetails,
  persistSubgoalOrder,
  toggleSubgoalCompletion,
  updateGoalStatus,
  updateSubgoal,
} from '../repository';
import { GoalStatus, GoalWithDetails } from '../types';

// Controla estado e mutações da tela de Detalhe da Meta SMART (check, CRUD de submeta,
// reordenação acessível ↑/↓, mudança de status e exclusão segura)
export function useGoalDetail(goalId: string) {
  const [goal, setGoal] = useState<GoalWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!goalId) {
      setLoading(false);
      return;
    }
    try {
      setError(null);
      const db = await getDatabase();
      const loaded = await getGoalWithDetails(db, goalId);
      setGoal(loaded);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar detalhes da meta.');
    } finally {
      setLoading(false);
    }
  }, [goalId]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const handleToggleSubgoal = useCallback(
    async (subgoalId: string, nextCompleted: boolean) => {
      const db = await getDatabase();
      await toggleSubgoalCompletion(db, subgoalId, nextCompleted);
      await refresh();
    },
    [refresh],
  );

  const handleCreateSubgoal = useCallback(
    async (input: { title: string; deadline: string | null }) => {
      if (!goalId) return;
      const db = await getDatabase();
      await addSubgoal(db, goalId, input);
      await refresh();
    },
    [goalId, refresh],
  );

  const handleUpdateSubgoal = useCallback(
    async (subgoalId: string, input: { title: string; deadline: string | null }) => {
      const db = await getDatabase();
      await updateSubgoal(db, subgoalId, input);
      await refresh();
    },
    [refresh],
  );

  const handleDeleteSubgoal = useCallback(
    async (subgoalId: string) => {
      const db = await getDatabase();
      await deleteSubgoal(db, subgoalId);
      await refresh();
    },
    [refresh],
  );

  const handleMoveSubgoal = useCallback(
    async (index: number, direction: 'up' | 'down') => {
      if (!goal) return;
      const reordered = reorderSubgoals(goal.subgoals, index, direction);
      // Atualização otimista para feedback imediato ao tocar em ↑ ou ↓
      setGoal({ ...goal, subgoals: reordered });
      const db = await getDatabase();
      await persistSubgoalOrder(
        db,
        goal.id,
        reordered.map((item) => item.id),
      );
    },
    [goal],
  );

  const handleChangeStatus = useCallback(
    async (status: GoalStatus) => {
      if (!goalId) return;
      const db = await getDatabase();
      await updateGoalStatus(db, goalId, status);
      await refresh();
    },
    [goalId, refresh],
  );

  const handleDeleteGoal = useCallback(async () => {
    if (!goalId) return;
    const db = await getDatabase();
    await deleteGoal(db, goalId);
  }, [goalId]);

  return {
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
  };
}
