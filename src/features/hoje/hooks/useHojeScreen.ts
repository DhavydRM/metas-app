import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { getDatabase } from '@/db/database';
import { addDays, getTodayIsoDate } from '../dateUtils';
import { computeDayProgress, groupEntriesByPeriod } from '../logic';
import { HojeRepository } from '../repository';
import {
  CalendarDayMarker,
  DailyEntryView,
  GoalOption,
  PeriodOfDay,
  ReasonCategory,
  YesterdayPendingSummary,
} from '../types';

// Hook de estado da tela Hoje — sincroniza SQLite local e recarrega automaticamente ao focar a aba
export function useHojeScreen() {
  const [todayDate, setTodayDate] = useState<string>(() => getTodayIsoDate());
  const [selectedDate, setSelectedDate] = useState<string>(() => getTodayIsoDate());
  const [loading, setLoading] = useState(true);
  const [hasActiveRoutines, setHasActiveRoutines] = useState(false);
  const [entries, setEntries] = useState<DailyEntryView[]>([]);
  const [yesterdayPending, setYesterdayPending] = useState<YesterdayPendingSummary>(() => ({
    yesterdayDate: addDays(getTodayIsoDate(), -1),
    routinesWithoutReason: [],
    unfinishedOneOffs: [],
    totalCount: 0,
  }));
  const [reasons, setReasons] = useState<ReasonCategory[]>([]);
  const [goals, setGoals] = useState<GoalOption[]>([]);

  const loadData = useCallback(async (dateToLoad: string) => {
    const currentToday = getTodayIsoDate();
    setTodayDate(currentToday);

    const db = await getDatabase();
    const repo = new HojeRepository(db);

    const [activeRoutines, dayEntries, pendingSummary, activeReasons, activeGoals] =
      await Promise.all([
        repo.hasAnyActiveRoutines(),
        repo.getDayEntries(dateToLoad, currentToday),
        repo.getYesterdayPending(currentToday),
        repo.listActiveReasons(),
        repo.listActiveGoals(),
      ]);

    setHasActiveRoutines(activeRoutines);
    setEntries(dayEntries);
    setYesterdayPending(pendingSummary);
    setReasons(activeReasons);
    setGoals(activeGoals);
    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData(selectedDate);
    }, [loadData, selectedDate]),
  );

  const selectDate = useCallback(
    (isoDate: string) => {
      setSelectedDate(isoDate);
      loadData(isoDate);
    },
    [loadData],
  );

  const toggleComplete = useCallback(
    async (entry: DailyEntryView) => {
      const db = await getDatabase();
      const repo = new HojeRepository(db);
      await repo.toggleComplete(entry);
      await loadData(selectedDate);
    },
    [loadData, selectedDate],
  );

  const registerReason = useCallback(
    async (payload: {
      entry: DailyEntryView;
      status: 'skipped' | 'missed';
      reasonId: string;
      reasonNote: string | null;
    }) => {
      const db = await getDatabase();
      const repo = new HojeRepository(db);
      await repo.markEntryWithReason(payload);
      await loadData(selectedDate);
    },
    [loadData, selectedDate],
  );

  const saveOneOffTask = useCallback(
    async (
      payload: { title: string; periodOfDay: PeriodOfDay; goalId: string | null },
      editingEntry?: DailyEntryView | null,
    ) => {
      const db = await getDatabase();
      const repo = new HojeRepository(db);

      if (editingEntry) {
        await repo.updateEntry({
          entryId: editingEntry.id,
          title: payload.title,
          periodOfDay: payload.periodOfDay,
          goalId: payload.goalId,
        });
      } else {
        await repo.createOneOffTask({
          entryDate: selectedDate,
          title: payload.title,
          periodOfDay: payload.periodOfDay,
          goalId: payload.goalId,
        });
      }

      await loadData(selectedDate);
    },
    [loadData, selectedDate],
  );

  const deleteOneOffTask = useCallback(
    async (entry: DailyEntryView) => {
      const db = await getDatabase();
      const repo = new HojeRepository(db);
      await repo.deleteOneOffEntry(entry.id);
      await loadData(selectedDate);
    },
    [loadData, selectedDate],
  );

  const bringYesterdayOneOffToToday = useCallback(
    async (entry: DailyEntryView) => {
      const db = await getDatabase();
      const repo = new HojeRepository(db);
      await repo.bringOneOffToToday(entry, todayDate);
      await loadData(selectedDate);
    },
    [loadData, selectedDate, todayDate],
  );

  const dismissYesterdayOneOff = useCallback(
    async (entry: DailyEntryView) => {
      const db = await getDatabase();
      const repo = new HojeRepository(db);
      await repo.dismissYesterdayOneOff(entry.id);
      await loadData(selectedDate);
    },
    [loadData, selectedDate],
  );

  const loadMonthMarkers = useCallback(
    async (
      year: number,
      monthIndexZeroBased: number,
    ): Promise<Record<string, CalendarDayMarker>> => {
      const db = await getDatabase();
      const repo = new HojeRepository(db);
      return repo.getMonthMarkers(year, monthIndexZeroBased);
    },
    [],
  );

  const progress = useMemo(() => computeDayProgress(entries), [entries]);
  const periodGroups = useMemo(() => groupEntriesByPeriod(entries), [entries]);

  return {
    loading,
    todayDate,
    selectedDate,
    isViewingToday: selectedDate === todayDate,
    hasActiveRoutines,
    entries,
    progress,
    periodGroups,
    yesterdayPending,
    reasons,
    goals,
    selectDate,
    toggleComplete,
    registerReason,
    saveOneOffTask,
    deleteOneOffTask,
    bringYesterdayOneOffToToday,
    dismissYesterdayOneOff,
    loadMonthMarkers,
  };
}
