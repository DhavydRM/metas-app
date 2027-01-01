import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { getDatabase } from '@/db/database';
import { filterGoals, getAvailableFilterYears } from '../logic';
import { listGoalsWithDetails } from '../repository';
import { GoalCategory, GoalFilters, GoalStatus, GoalWithDetails } from '../types';

// Gerencia a lista reativa de metas com recarga automática ao voltar para a tela
export function useGoals() {
  const [allGoals, setAllGoals] = useState<GoalWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<GoalFilters>({
    status: 'active',
    category: null,
    year: null,
  });

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const db = await getDatabase();
      const rows = await listGoalsWithDetails(db);
      setAllGoals(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar metas.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const goals = useMemo(
    () => filterGoals(allGoals, filters),
    [allGoals, filters],
  );

  const availableYears = useMemo(
    () => getAvailableFilterYears(allGoals),
    [allGoals],
  );

  const hasActiveModalFilters = filters.category !== null || filters.year !== null;

  const setStatus = useCallback((status: GoalStatus) => {
    setFilters((prev) => ({ ...prev, status }));
  }, []);

  const applyFilters = useCallback(
    (next: { category: GoalCategory | null; year: number | null }) => {
      setFilters((prev) => ({
        ...prev,
        category: next.category,
        year: next.year,
      }));
    },
    [],
  );

  const clearModalFilters = useCallback(() => {
    setFilters((prev) => ({ ...prev, category: null, year: null }));
  }, []);

  return {
    goals,
    allGoals,
    loading,
    error,
    filters,
    availableYears,
    hasActiveModalFilters,
    refresh,
    setStatus,
    applyFilters,
    clearModalFilters,
  };
}
