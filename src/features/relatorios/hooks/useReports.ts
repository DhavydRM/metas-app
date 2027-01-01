import { useCallback, useMemo, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { getDatabase } from '@/db/database';
import { PeriodOfDay } from '@/features/metas/types';
import { DEFAULT_REPORT_FILTERS } from '../constants';
import {
  applyEntryFilters,
  buildDayDetail,
  buildReportSummary,
  countActiveFilters,
  getPeriodRange,
  shiftPeriodAnchor,
} from '../logic';
import { loadReportDataset, ReportDataset } from '../repository';
import {
  DayDetailData,
  ReportFilters,
  ReportPeriod,
  ReportViewMode,
} from '../types';

const EMPTY_DATASET: ReportDataset = {
  entries: [],
  previousEntries: [],
  goals: [],
  filterGoalOptions: [],
};

// Gerencia o estado reativo da tela de Relatórios: modo Simples/Completo, período,
// navegação temporal, filtros específicos do modal e detalhe do dia no heatmap.
export function useReports() {
  const [period, setPeriodState] = useState<ReportPeriod>('month');
  const [viewMode, setViewMode] = useState<ReportViewMode>('simple');
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [filters, setFilters] = useState<ReportFilters>(DEFAULT_REPORT_FILTERS);
  const [dataset, setDataset] = useState<ReportDataset>(EMPTY_DATASET);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDayIso, setSelectedDayIso] = useState<string | null>(null);

  const range = useMemo(
    () => getPeriodRange(period, anchorDate, new Date()),
    [period, anchorDate],
  );

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const db = await getDatabase();
      const loaded = await loadReportDataset(db, range);
      setDataset(loaded);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível carregar os relatórios.',
      );
    } finally {
      setLoading(false);
    }
  }, [range]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  const summary = useMemo(
    () =>
      buildReportSummary({
        period,
        range,
        entries: dataset.entries,
        previousEntries: dataset.previousEntries,
        goals: dataset.goals,
        filters,
        todayDate: new Date(),
      }),
    [period, range, dataset, filters],
  );

  const activeFiltersCount = useMemo(() => countActiveFilters(filters), [filters]);

  const filteredEntries = useMemo(
    () => applyEntryFilters(dataset.entries, filters),
    [dataset.entries, filters],
  );

  const dayDetail: DayDetailData | null = useMemo(() => {
    if (!selectedDayIso) return null;
    return buildDayDetail(selectedDayIso, filteredEntries);
  }, [selectedDayIso, filteredEntries]);

  const setPeriod = useCallback((nextPeriod: ReportPeriod) => {
    setPeriodState(nextPeriod);
    setSelectedDayIso(null);
  }, []);

  const goToPreviousPeriod = useCallback(() => {
    setAnchorDate((prev) => shiftPeriodAnchor(period, prev, -1, new Date()));
    setSelectedDayIso(null);
  }, [period]);

  const goToNextPeriod = useCallback(() => {
    if (range.isCurrentPeriod) return;
    setAnchorDate((prev) => shiftPeriodAnchor(period, prev, 1, new Date()));
    setSelectedDayIso(null);
  }, [period, range.isCurrentPeriod]);

  // Permite tocar em um mês da grade anual e abrir diretamente o relatório daquele mês
  const openMonthFromYear = useCallback(
    (monthIndex: number) => {
      const targetYear = range.year;
      setAnchorDate(new Date(targetYear, monthIndex, 1, 12, 0, 0, 0));
      setPeriodState('month');
      setSelectedDayIso(null);
    },
    [range.year],
  );

  const applyFilters = useCallback((next: ReportFilters) => {
    setFilters(next);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(DEFAULT_REPORT_FILTERS);
  }, []);

  const filterByPeriodOfDay = useCallback((periodOfDay: PeriodOfDay) => {
    setFilters((prev) => ({ ...prev, periodOfDay }));
  }, []);

  const filterMissingReasons = useCallback(() => {
    setFilters((prev) => ({ ...prev, reasonGroup: 'missing' }));
  }, []);

  return {
    period,
    viewMode,
    range,
    filters,
    activeFiltersCount,
    summary,
    filterGoalOptions: dataset.filterGoalOptions,
    loading,
    error,
    selectedDayIso,
    dayDetail,
    refresh,
    setPeriod,
    setViewMode,
    goToPreviousPeriod,
    goToNextPeriod,
    openMonthFromYear,
    applyFilters,
    clearFilters,
    filterByPeriodOfDay,
    filterMissingReasons,
    openDayDetail: setSelectedDayIso,
    closeDayDetail: () => setSelectedDayIso(null),
  };
}
