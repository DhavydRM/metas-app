import { PERIOD_OF_DAY_LABELS } from '@/features/metas/constants';
import { PeriodOfDay } from '@/features/metas/types';
import {
  MONTHS_CAPITALIZED_PT,
  MONTHS_LOWER_SHORT_PT,
  MONTHS_SHORT_PT,
  MONTH_INITIALS_PT,
  WEEKDAY_FULL_PT,
  WEEKDAY_SHORT_PT,
} from './constants';
import {
  CalendarCell,
  DayDetailData,
  EvolutionPoint,
  GoalDedicationItem,
  HeatmapLevel,
  PeriodRange,
  ReasonBreakdown,
  ReasonStatItem,
  ReportEntryRow,
  ReportFilters,
  ReportGoalRow,
  ReportInsight,
  ReportPeriod,
  ReportSummary,
  RoutineRankingItem,
  SmartGoalProgressItem,
  TypeBreakdown,
  WeekdayConsistencyItem,
} from './types';

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

// Converte Date local para string YYYY-MM-DD sem deslocamento de fuso UTC
export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

// Cria Date local ao meio-dia a partir de YYYY-MM-DD para evitar bordas de horário de verão
export function parseIsoDate(isoDate: string): Date {
  const [yearStr, monthStr, dayStr] = isoDate.slice(0, 10).split('-');
  const year = Number(yearStr);
  const month = Number(monthStr) - 1;
  const day = Number(dayStr);
  return new Date(year, month, day, 12, 0, 0, 0);
}

function addDays(date: Date, delta: number): Date {
  const next = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0);
  next.setDate(next.getDate() + delta);
  return next;
}

// Retorna segunda-feira da semana do anchorDate (semana padrão Seg..Dom no Brasil)
function getStartOfWeekMonday(date: Date): Date {
  const day = date.getDay(); // 0=Dom, 1=Seg, ..., 6=Sáb
  const diffToMonday = day === 0 ? -6 : 1 - day;
  return addDays(date, diffToMonday);
}

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0, 12, 0, 0, 0).getDate();
}

function diffInCalendarDays(laterIso: string, earlierIso: string): number {
  const later = parseIsoDate(laterIso).getTime();
  const earlier = parseIsoDate(earlierIso).getTime();
  return Math.floor((later - earlier) / (1000 * 60 * 60 * 24));
}

// Calcula o intervalo exato (atual e anterior) e os rótulos exibidos no navegador temporal
export function getPeriodRange(
  period: ReportPeriod,
  anchorDate: Date,
  todayDate: Date = new Date(),
): PeriodRange {
  const anchor = new Date(
    anchorDate.getFullYear(),
    anchorDate.getMonth(),
    anchorDate.getDate(),
    12,
    0,
    0,
    0,
  );
  const today = new Date(
    todayDate.getFullYear(),
    todayDate.getMonth(),
    todayDate.getDate(),
    12,
    0,
    0,
    0,
  );

  if (period === 'week') {
    const start = getStartOfWeekMonday(anchor);
    const end = addDays(start, 6);
    const prevStart = addDays(start, -7);
    const prevEnd = addDays(start, -1);

    const todayWeekStart = getStartOfWeekMonday(today);
    const isCurrentPeriod = toIsoDate(start) >= toIsoDate(todayWeekStart);

    const sameMonth = start.getMonth() === end.getMonth();
    const label = sameMonth
      ? `${pad2(start.getDate())} a ${pad2(end.getDate())} ${MONTHS_SHORT_PT[end.getMonth()]} ${end.getFullYear()}`
      : `${pad2(start.getDate())} ${MONTHS_SHORT_PT[start.getMonth()]} – ${pad2(end.getDate())} ${MONTHS_SHORT_PT[end.getMonth()]} ${end.getFullYear()}`;

    return {
      period,
      startDate: toIsoDate(start),
      endDate: toIsoDate(end),
      previousStartDate: toIsoDate(prevStart),
      previousEndDate: toIsoDate(prevEnd),
      label,
      sublabel: isCurrentPeriod ? 'Semana atual · 7 dias' : 'Semana fechada · 7 dias',
      isCurrentPeriod,
      year: end.getFullYear(),
      monthIndex: end.getMonth(),
    };
  }

  if (period === 'month') {
    const year = anchor.getFullYear();
    const monthIndex = anchor.getMonth();
    const totalDays = daysInMonth(year, monthIndex);
    const start = new Date(year, monthIndex, 1, 12, 0, 0, 0);
    const end = new Date(year, monthIndex, totalDays, 12, 0, 0, 0);

    const prevMonthAnchor = new Date(year, monthIndex - 1, 1, 12, 0, 0, 0);
    const prevYear = prevMonthAnchor.getFullYear();
    const prevMonthIndex = prevMonthAnchor.getMonth();
    const prevStart = new Date(prevYear, prevMonthIndex, 1, 12, 0, 0, 0);
    const prevEnd = new Date(
      prevYear,
      prevMonthIndex,
      daysInMonth(prevYear, prevMonthIndex),
      12,
      0,
      0,
      0,
    );

    const isCurrentPeriod =
      year > today.getFullYear() ||
      (year === today.getFullYear() && monthIndex >= today.getMonth());

    return {
      period,
      startDate: toIsoDate(start),
      endDate: toIsoDate(end),
      previousStartDate: toIsoDate(prevStart),
      previousEndDate: toIsoDate(prevEnd),
      label: `${MONTHS_CAPITALIZED_PT[monthIndex]} ${year}`,
      sublabel: `01 a ${pad2(totalDays)} ${MONTHS_LOWER_SHORT_PT[monthIndex]} · ${
        isCurrentPeriod ? 'Mês atual' : 'Mês completo'
      }`,
      isCurrentPeriod,
      year,
      monthIndex,
    };
  }

  // Recorte anual (Jan a Dez)
  const year = anchor.getFullYear();
  const isCurrentPeriod = year >= today.getFullYear();

  return {
    period: 'year',
    startDate: `${year}-01-01`,
    endDate: `${year}-12-31`,
    previousStartDate: `${year - 1}-01-01`,
    previousEndDate: `${year - 1}-12-31`,
    label: String(year),
    sublabel: isCurrentPeriod ? 'Jan a Dez · Ano atual' : 'Jan a Dez · Ano completo',
    isCurrentPeriod,
    year,
    monthIndex: anchor.getMonth(),
  };
}

// Avança ou retrocede o período sem ultrapassar o período atual
export function shiftPeriodAnchor(
  period: ReportPeriod,
  anchorDate: Date,
  delta: -1 | 1,
  todayDate: Date = new Date(),
): Date {
  const base = new Date(
    anchorDate.getFullYear(),
    anchorDate.getMonth(),
    anchorDate.getDate(),
    12,
    0,
    0,
    0,
  );
  const today = new Date(
    todayDate.getFullYear(),
    todayDate.getMonth(),
    todayDate.getDate(),
    12,
    0,
    0,
    0,
  );

  let next: Date;
  if (period === 'week') {
    next = addDays(base, delta * 7);
    if (delta > 0 && toIsoDate(getStartOfWeekMonday(next)) > toIsoDate(getStartOfWeekMonday(today))) {
      return today;
    }
    return next;
  }

  if (period === 'month') {
    next = new Date(base.getFullYear(), base.getMonth() + delta, 1, 12, 0, 0, 0);
    if (
      delta > 0 &&
      (next.getFullYear() > today.getFullYear() ||
        (next.getFullYear() === today.getFullYear() && next.getMonth() > today.getMonth()))
    ) {
      return new Date(today.getFullYear(), today.getMonth(), 1, 12, 0, 0, 0);
    }
    return next;
  }

  next = new Date(base.getFullYear() + delta, 0, 1, 12, 0, 0, 0);
  if (delta > 0 && next.getFullYear() > today.getFullYear()) {
    return new Date(today.getFullYear(), 0, 1, 12, 0, 0, 0);
  }
  return next;
}

// Conta quantos filtros específicos do modal estão ativos para exibir o badge "Filtrar · N"
export function countActiveFilters(filters: ReportFilters): number {
  let count = 0;
  if (filters.entryType !== 'all') count += 1;
  if (filters.periodOfDay !== 'all') count += 1;
  if (filters.goalFilter !== 'all') count += 1;
  if (filters.reasonGroup !== 'all') count += 1;
  return count;
}

// Aplica os filtros específicos do modal sobre os registros diários
export function applyEntryFilters(
  entries: readonly ReportEntryRow[],
  filters: ReportFilters,
): ReportEntryRow[] {
  return entries.filter((entry) => {
    if (filters.entryType !== 'all' && entry.entryType !== filters.entryType) {
      return false;
    }
    if (filters.periodOfDay !== 'all' && entry.periodOfDay !== filters.periodOfDay) {
      return false;
    }
    if (filters.goalFilter === 'unlinked' && entry.goalId !== null) {
      return false;
    }
    if (
      filters.goalFilter !== 'all' &&
      filters.goalFilter !== 'unlinked' &&
      entry.goalId !== filters.goalFilter
    ) {
      return false;
    }
    if (filters.reasonGroup !== 'all') {
      if (filters.reasonGroup === 'missing') {
        // Sem motivo informado: apenas registros pulados ou não feitos sem reasonId
        if (
          (entry.status !== 'missed' && entry.status !== 'skipped') ||
          entry.reasonId !== null
        ) {
          return false;
        }
      } else if (entry.reasonKind !== filters.reasonGroup) {
        return false;
      }
    }
    return true;
  });
}

// Classifica uma célula do calendário/mapa nos 5 níveis definidos no Design System (DS · 02)
export function classifyHeatmapLevel(stats: {
  total: number;
  completed: number;
  skipped: number;
  missed: number;
}): HeatmapLevel {
  if (stats.total <= 0) {
    return 'empty';
  }
  if (stats.completed === 0 && stats.skipped > 0 && stats.missed === 0) {
    return 'skipped';
  }
  const rate = Math.round((stats.completed / stats.total) * 100);
  if (rate <= 0) return 'zero';
  if (rate < 50) return 'low';
  if (rate < 90) return 'mid';
  return 'high';
}

function calcPercentage(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

function buildTypeBreakdown(entries: readonly ReportEntryRow[]): TypeBreakdown {
  let completed = 0;
  let skipped = 0;
  let missed = 0;

  for (const entry of entries) {
    if (entry.status === 'done') completed += 1;
    else if (entry.status === 'skipped') skipped += 1;
    else if (entry.status === 'missed') missed += 1;
  }

  const total = entries.length;
  return {
    completed,
    skipped,
    missed,
    total,
    completionRate: calcPercentage(completed, total),
  };
}

function findTopReason(
  entries: readonly ReportEntryRow[],
  status: 'skipped' | 'missed',
): { name: string; count: number } | null {
  const counts = new Map<string, number>();
  for (const entry of entries) {
    if (entry.status !== status) continue;
    const label = entry.reasonName ?? 'Sem motivo';
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  let top: { name: string; count: number } | null = null;
  for (const [name, count] of counts.entries()) {
    if (!top || count > top.count) {
      top = { name, count };
    }
  }
  return top;
}

// Agrupa registros por data (YYYY-MM-DD) para alimentar gráficos e heatmap sem recálculos
function groupEntriesByDate(
  entries: readonly ReportEntryRow[],
): Map<string, { total: number; completed: number; skipped: number; missed: number }> {
  const byDate = new Map<
    string,
    { total: number; completed: number; skipped: number; missed: number }
  >();

  for (const entry of entries) {
    const bucket = byDate.get(entry.entryDate) ?? {
      total: 0,
      completed: 0,
      skipped: 0,
      missed: 0,
    };
    bucket.total += 1;
    if (entry.status === 'done') bucket.completed += 1;
    else if (entry.status === 'skipped') bucket.skipped += 1;
    else if (entry.status === 'missed') bucket.missed += 1;
    byDate.set(entry.entryDate, bucket);
  }

  return byDate;
}

function buildEvolutionSeries(
  period: ReportPeriod,
  range: PeriodRange,
  entries: readonly ReportEntryRow[],
): { points: EvolutionPoint[]; caption: string } {
  const byDate = groupEntriesByDate(entries);

  if (period === 'week') {
    const start = parseIsoDate(range.startDate);
    const points: EvolutionPoint[] = [];

    for (let i = 0; i < 7; i += 1) {
      const current = addDays(start, i);
      const dateIso = toIsoDate(current);
      const stats = byDate.get(dateIso) ?? { total: 0, completed: 0, skipped: 0, missed: 0 };
      const rate = calcPercentage(stats.completed, stats.total);
      const weekdayIdx = current.getDay();

      points.push({
        key: dateIso,
        label: WEEKDAY_SHORT_PT[weekdayIdx],
        shortLabel: String(current.getDate()),
        dateIso,
        monthIndex: current.getMonth(),
        rate,
        total: stats.total,
        completed: stats.completed,
        skipped: stats.skipped,
        missed: stats.missed,
        heatmapLevel: classifyHeatmapLevel(stats),
      });
    }

    const activeDays = points.filter((p) => p.total > 0);
    if (activeDays.length === 0) {
      return { points, caption: 'Sem registros nesta semana.' };
    }

    const perfectDays = activeDays.filter((p) => p.rate === 100);
    const lowest = [...activeDays].sort((a, b) => a.rate - b.rate)[0];
    const highest = [...activeDays].sort((a, b) => b.rate - a.rate)[0];

    const lead =
      perfectDays.length > 0
        ? `${perfectDays.length} ${perfectDays.length === 1 ? 'dia' : 'dias'} com 100% de conclusão (${perfectDays
            .map((d) => d.label)
            .join(', ')}).`
        : `Melhor dia: ${highest.label} (${highest.rate}%).`;

    const tail =
      lowest.key !== highest.key ? ` Menor marca em ${lowest.label} (${lowest.rate}%).` : '';
    return { points, caption: `${lead}${tail}` };
  }

  if (period === 'month') {
    const totalDays = daysInMonth(range.year, range.monthIndex);
    const points: EvolutionPoint[] = [];

    for (let day = 1; day <= totalDays; day += 1) {
      const dateIso = `${range.year}-${pad2(range.monthIndex + 1)}-${pad2(day)}`;
      const stats = byDate.get(dateIso) ?? { total: 0, completed: 0, skipped: 0, missed: 0 };
      const rate = calcPercentage(stats.completed, stats.total);

      points.push({
        key: dateIso,
        label: `${pad2(day)} ${MONTHS_LOWER_SHORT_PT[range.monthIndex]}`,
        shortLabel: String(day),
        dateIso,
        monthIndex: range.monthIndex,
        rate,
        total: stats.total,
        completed: stats.completed,
        skipped: stats.skipped,
        missed: stats.missed,
        heatmapLevel: classifyHeatmapLevel(stats),
      });
    }

    const activeDays = points.filter((p) => p.total > 0);
    if (activeDays.length === 0) {
      return { points, caption: 'Sem registros neste mês.' };
    }
    const highest = [...activeDays].sort((a, b) => b.rate - a.rate)[0];
    const lowest = [...activeDays].sort((a, b) => a.rate - b.rate)[0];

    const caption =
      highest.key === lowest.key
        ? `Único dia registrado: ${highest.label} (${highest.rate}%).`
        : `Maior consistência em ${highest.label} (${highest.rate}%). Menor marca em ${lowest.label} (${lowest.rate}%).`;

    return { points, caption };
  }

  // Recorte anual: 12 meses (Jan..Dez)
  const byMonth = Array.from({ length: 12 }, () => ({
    total: 0,
    completed: 0,
    skipped: 0,
    missed: 0,
  }));

  for (const entry of entries) {
    const monthIdx = Number(entry.entryDate.slice(5, 7)) - 1;
    if (monthIdx < 0 || monthIdx > 11) continue;
    byMonth[monthIdx].total += 1;
    if (entry.status === 'done') byMonth[monthIdx].completed += 1;
    else if (entry.status === 'skipped') byMonth[monthIdx].skipped += 1;
    else if (entry.status === 'missed') byMonth[monthIdx].missed += 1;
  }

  const points: EvolutionPoint[] = byMonth.map((stats, idx) => ({
    key: `${range.year}-${pad2(idx + 1)}`,
    label: MONTHS_SHORT_PT[idx],
    shortLabel: MONTH_INITIALS_PT[idx],
    dateIso: null,
    monthIndex: idx,
    rate: calcPercentage(stats.completed, stats.total),
    total: stats.total,
    completed: stats.completed,
    skipped: stats.skipped,
    missed: stats.missed,
    heatmapLevel: classifyHeatmapLevel(stats),
  }));

  const activeMonths = points.filter((p) => p.total > 0);
  if (activeMonths.length === 0) {
    return { points, caption: 'Sem registros neste ano.' };
  }

  const highest = [...activeMonths].sort((a, b) => b.rate - a.rate)[0];
  const lowest = [...activeMonths].sort((a, b) => a.rate - b.rate)[0];
  const bestName = MONTHS_CAPITALIZED_PT[highest.monthIndex ?? 0];
  const worstName = MONTHS_CAPITALIZED_PT[lowest.monthIndex ?? 0];

  const caption =
    highest.key === lowest.key
      ? `Mês registrado: ${bestName} (${highest.rate}%).`
      : `Melhor mês: ${bestName} (${highest.rate}%) · Menor adesão: ${worstName} (${lowest.rate}%).`;

  return { points, caption };
}

// Monta a grade mensal (com espaços iniciais conforme o dia da semana de 01/MM)
function buildMonthCalendarCells(
  range: PeriodRange,
  entries: readonly ReportEntryRow[],
): CalendarCell[] {
  const byDate = groupEntriesByDate(entries);
  const firstWeekday = new Date(range.year, range.monthIndex, 1, 12, 0, 0, 0).getDay();
  const totalDays = daysInMonth(range.year, range.monthIndex);

  const cells: CalendarCell[] = [];

  for (let i = 0; i < firstWeekday; i += 1) {
    cells.push({
      key: `pad-${i}`,
      dayNumber: null,
      dateIso: null,
      rate: 0,
      total: 0,
      heatmapLevel: 'empty',
    });
  }

  for (let day = 1; day <= totalDays; day += 1) {
    const dateIso = `${range.year}-${pad2(range.monthIndex + 1)}-${pad2(day)}`;
    const stats = byDate.get(dateIso) ?? { total: 0, completed: 0, skipped: 0, missed: 0 };
    cells.push({
      key: dateIso,
      dayNumber: day,
      dateIso,
      rate: calcPercentage(stats.completed, stats.total),
      total: stats.total,
      heatmapLevel: classifyHeatmapLevel(stats),
    });
  }

  return cells;
}

function buildSmartGoalsProgress(
  period: ReportPeriod,
  range: PeriodRange,
  goals: readonly ReportGoalRow[],
): {
  items: SmartGoalProgressItem[];
  subgoalsCompletedInPeriod: number;
  completedGoalsCount: number;
  totalGoalsCount: number;
} {
  // No recorte anual considera metas do ano selecionado; nos demais, metas ativas/concluídas relevantes
  const relevantGoals = goals.filter((goal) => {
    if (goal.status === 'archived') return false;
    if (period === 'year') return goal.year === range.year;
    return goal.status === 'active' || goal.completedInPeriod > 0;
  });

  let subgoalsCompletedInPeriod = 0;
  let completedGoalsCount = 0;

  const items: SmartGoalProgressItem[] = relevantGoals.map((goal) => {
    subgoalsCompletedInPeriod += goal.completedInPeriod;
    const percentage =
      goal.totalSubgoals > 0
        ? Math.round((goal.completedSubgoals / goal.totalSubgoals) * 100)
        : goal.status === 'completed'
          ? 100
          : 0;

    if (goal.status === 'completed' || (goal.totalSubgoals > 0 && percentage === 100)) {
      completedGoalsCount += 1;
    }

    const tone: 'primary' | 'success' | 'warning' =
      percentage >= 100
        ? 'success'
        : goal.completedInPeriod === 0 && percentage < 50
          ? 'warning'
          : 'primary';

    const suffix =
      period === 'year'
        ? `${goal.completedSubgoals}/${goal.totalSubgoals} submetas`
        : goal.completedInPeriod > 0
          ? `+${goal.completedInPeriod} ${
              goal.completedInPeriod === 1 ? 'submeta' : 'submetas'
            } em ${MONTHS_LOWER_SHORT_PT[range.monthIndex]}`
          : 'sem avanço no período';

    return {
      goalId: goal.id,
      title: goal.title,
      percentage,
      completedSubgoals: goal.completedSubgoals,
      totalSubgoals: goal.totalSubgoals,
      completedInPeriod: goal.completedInPeriod,
      label: `${goal.title} · ${suffix}`,
      tone,
    };
  });

  return {
    items,
    subgoalsCompletedInPeriod,
    completedGoalsCount,
    totalGoalsCount: relevantGoals.length,
  };
}

function buildRoutineRankings(entries: readonly ReportEntryRow[]): {
  strongest: RoutineRankingItem[];
  weakest: RoutineRankingItem[];
} {
  const byRoutine = new Map<
    string,
    { title: string; completed: number; total: number; goalTitle: string | null }
  >();

  for (const entry of entries) {
    if (entry.entryType !== 'routine') continue;
    const key = entry.routineId ?? `snapshot:${entry.title}`;
    const existing = byRoutine.get(key) ?? {
      title: entry.title,
      completed: 0,
      total: 0,
      goalTitle: entry.goalTitle,
    };
    existing.total += 1;
    if (entry.status === 'done') existing.completed += 1;
    if (!existing.goalTitle && entry.goalTitle) existing.goalTitle = entry.goalTitle;
    byRoutine.set(key, existing);
  }

  const all: RoutineRankingItem[] = Array.from(byRoutine.entries()).map(([key, item]) => ({
    key,
    title: item.title,
    completed: item.completed,
    total: item.total,
    rate: calcPercentage(item.completed, item.total),
    goalTitle: item.goalTitle,
  }));

  const sortedDesc = [...all].sort((a, b) => b.rate - a.rate || b.completed - a.completed);
  const strongest = sortedDesc.filter((r) => r.rate >= 60).slice(0, 3);
  const strongestKeys = new Set(strongest.map((r) => r.key));

  const weakest = [...all]
    .filter((r) => !strongestKeys.has(r.key) && r.rate < 80)
    .sort((a, b) => a.rate - b.rate || b.total - a.total)
    .slice(0, 3);

  return { strongest, weakest };
}

function buildWeekdayConsistency(entries: readonly ReportEntryRow[]): {
  items: WeekdayConsistencyItem[];
  caption: string;
} {
  const buckets = Array.from({ length: 7 }, () => ({ completed: 0, total: 0 }));

  for (const entry of entries) {
    const weekday = parseIsoDate(entry.entryDate).getDay();
    buckets[weekday].total += 1;
    if (entry.status === 'done') buckets[weekday].completed += 1;
  }

  const activeRates = buckets
    .map((b, dayOfWeek) => ({
      dayOfWeek,
      rate: calcPercentage(b.completed, b.total),
      total: b.total,
    }))
    .filter((b) => b.total > 0);

  const bestDay =
    activeRates.length > 0
      ? [...activeRates].sort((a, b) => b.rate - a.rate || b.total - a.total)[0].dayOfWeek
      : -1;
  const criticalDay =
    activeRates.length > 1
      ? [...activeRates].sort((a, b) => a.rate - b.rate || b.total - a.total)[0].dayOfWeek
      : -1;

  const items: WeekdayConsistencyItem[] = buckets.map((bucket, dayOfWeek) => ({
    dayOfWeek,
    label: WEEKDAY_SHORT_PT[dayOfWeek],
    rate: calcPercentage(bucket.completed, bucket.total),
    completed: bucket.completed,
    total: bucket.total,
    isBest: dayOfWeek === bestDay && bucket.total > 0,
    isCritical:
      dayOfWeek === criticalDay &&
      dayOfWeek !== bestDay &&
      bucket.total > 0 &&
      calcPercentage(bucket.completed, bucket.total) < 75,
  }));

  if (bestDay === -1) {
    return { items, caption: 'Sem dados suficientes por dia da semana.' };
  }

  const bestItem = items[bestDay];
  const criticalItem = criticalDay !== -1 && criticalDay !== bestDay ? items[criticalDay] : null;
  const caption = criticalItem
    ? `Melhor dia: ${WEEKDAY_FULL_PT[bestItem.dayOfWeek]} (${bestItem.rate}%) · Dia crítico: ${WEEKDAY_FULL_PT[criticalItem.dayOfWeek]} (${criticalItem.rate}%).`
    : `Melhor dia: ${WEEKDAY_FULL_PT[bestItem.dayOfWeek]} (${bestItem.rate}%).`;

  return { items, caption };
}

function buildGoalDedication(
  entries: readonly ReportEntryRow[],
  goals: readonly ReportGoalRow[],
): GoalDedicationItem[] {
  const goalMap = new Map(goals.map((g) => [g.id, g]));
  const statsByGoal = new Map<string, { title: string; completed: number; total: number }>();

  for (const entry of entries) {
    if (!entry.goalId) continue;
    const goalInfo = goalMap.get(entry.goalId);
    const title = entry.goalTitle ?? goalInfo?.title ?? 'Meta vinculada';
    const current = statsByGoal.get(entry.goalId) ?? { title, completed: 0, total: 0 };
    current.total += 1;
    if (entry.status === 'done') current.completed += 1;
    statsByGoal.set(entry.goalId, current);
  }

  return Array.from(statsByGoal.entries())
    .map(([goalId, stat]) => ({
      goalId,
      title: stat.title,
      completedCount: stat.completed,
      totalCount: stat.total,
      adherenceRate: calcPercentage(stat.completed, stat.total),
      linkedRoutinesCount: goalMap.get(goalId)?.linkedRoutinesCount ?? 0,
    }))
    .sort((a, b) => b.completedCount - a.completedCount || b.adherenceRate - a.adherenceRate);
}

function buildReasonBreakdown(entries: readonly ReportEntryRow[]): ReasonBreakdown {
  const issueEntries = entries.filter(
    (e) => e.status === 'skipped' || e.status === 'missed',
  );
  const totalIssues = issueEntries.length;

  let frictionCount = 0;
  let exceptionCount = 0;
  let missingCount = 0;

  const byReason = new Map<string, ReasonStatItem>();

  for (const entry of issueEntries) {
    if (!entry.reasonId || !entry.reasonKind || !entry.reasonName) {
      missingCount += 1;
      continue;
    }

    if (entry.reasonKind === 'friction') frictionCount += 1;
    else exceptionCount += 1;

    const current = byReason.get(entry.reasonId) ?? {
      key: entry.reasonId,
      name: entry.reasonName,
      kind: entry.reasonKind,
      count: 0,
    };
    current.count += 1;
    byReason.set(entry.reasonId, current);
  }

  const topReasons = Array.from(byReason.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    totalIssues,
    frictionCount,
    frictionPct: calcPercentage(frictionCount, totalIssues),
    exceptionCount,
    exceptionPct: calcPercentage(exceptionCount, totalIssues),
    missingCount,
    missingPct: calcPercentage(missingCount, totalIssues),
    topReasons,
  };
}

// Motor determinístico de regras locais ("O que posso melhorar" / "O que eu poderia ter melhorado")
function buildLocalInsights(params: {
  period: ReportPeriod;
  range: PeriodRange;
  entries: readonly ReportEntryRow[];
  goals: readonly ReportGoalRow[];
  weakestRoutines: readonly RoutineRankingItem[];
  weekdayConsistency: readonly WeekdayConsistencyItem[];
  reasonBreakdown: ReasonBreakdown;
  completionRate: number;
  todayIso: string;
}): ReportInsight[] {
  const {
    period,
    range,
    entries,
    goals,
    weakestRoutines,
    weekdayConsistency,
    reasonBreakdown,
    completionRate,
    todayIso,
  } = params;

  const insights: ReportInsight[] = [];

  // Regra 1: Rotina fixa abaixo de 40% no período (mínimo 2 ocorrências para evitar ruído)
  const lowRoutine = weakestRoutines.find((r) => r.total >= 2 && r.rate < 40);
  if (lowRoutine) {
    insights.push({
      id: `low-routine-${lowRoutine.key}`,
      tone: 'danger',
      badge: 'Rotina abaixo de 40%',
      title: `${lowRoutine.title} está em ${lowRoutine.rate}%`,
      body: `Concluída em apenas ${lowRoutine.completed} de ${lowRoutine.total} registros. Reduzir a meta diária ou mudar o horário pode diminuir o atrito.`,
      actionLabel: 'Revisar rotina em Ajustes →',
      actionTarget: { type: 'open_ajustes' },
    });
  }

  // Regra 2: Principal causa de atrito / procrastinação
  const topFriction = reasonBreakdown.topReasons.find((r) => r.kind === 'friction');
  if (topFriction && topFriction.count >= 2) {
    // Identifica se esse motivo concentra-se em um período específico do dia
    const periodCounts = new Map<PeriodOfDay, number>();
    for (const entry of entries) {
      if (entry.reasonId === topFriction.key) {
        periodCounts.set(
          entry.periodOfDay,
          (periodCounts.get(entry.periodOfDay) ?? 0) + 1,
        );
      }
    }
    const dominantPeriod = Array.from(periodCounts.entries()).sort((a, b) => b[1] - a[1])[0];
    const hasDominantPeriod =
      dominantPeriod &&
      dominantPeriod[0] !== 'anytime' &&
      dominantPeriod[1] / topFriction.count >= 0.5;

    const frictionShare = calcPercentage(
      topFriction.count,
      Math.max(1, reasonBreakdown.frictionCount + reasonBreakdown.missingCount),
    );

    insights.push({
      id: `top-friction-${topFriction.key}`,
      tone: period === 'year' ? 'danger' : 'warning',
      badge: period === 'year' ? 'Principal causa anual' : 'Principal causa de atrito',
      title: hasDominantPeriod
        ? `${topFriction.name} lidera falhas na ${PERIOD_OF_DAY_LABELS[dominantPeriod[0]]}`
        : `${topFriction.name} explica ${frictionShare}% das falhas`,
      body: hasDominantPeriod
        ? `${dominantPeriod[1]} das ${topFriction.count} ocorrências aconteceram no período ${PERIOD_OF_DAY_LABELS[dominantPeriod[0]]}. Antecipar tarefas críticas ajuda a manter o ritmo.`
        : `Foram ${topFriction.count} ocorrências no período. Simplificar o primeiro passo reduz a barreira nos dias difíceis.`,
      actionLabel: hasDominantPeriod
        ? `Filtrar relatório por ${PERIOD_OF_DAY_LABELS[dominantPeriod[0]]} →`
        : 'Revisar rotinas em Ajustes →',
      actionTarget: hasDominantPeriod
        ? { type: 'filter_period_of_day', periodOfDay: dominantPeriod[0] }
        : { type: 'open_ajustes' },
    });
  }

  // Regra 3: Dia crítico da semana com adesão significativamente menor
  const criticalDay = weekdayConsistency.find(
    (d) => d.isCritical && d.total >= 2 && d.rate < 60 && completionRate - d.rate >= 15,
  );
  if (criticalDay) {
    insights.push({
      id: `critical-day-${criticalDay.dayOfWeek}`,
      tone: 'danger',
      badge: 'Dia crítico da semana',
      title: `${WEEKDAY_FULL_PT[criticalDay.dayOfWeek]} teve a menor adesão (${criticalDay.rate}%)`,
      body: `Apenas ${criticalDay.completed} de ${criticalDay.total} tarefas foram concluídas neste dia. Ajustar quais rotinas rodam nele evita sobrecarga.`,
      actionLabel: 'Ajustar dias das rotinas →',
      actionTarget: { type: 'open_ajustes' },
    });
  }

  // Regra 4: Meta SMART ativa sem submeta concluída há mais de 30 dias (no mês e no ano)
  if (period !== 'week') {
    const referenceIso = range.isCurrentPeriod ? todayIso : range.endDate;
    const stalledGoal = goals.find((goal) => {
      if (goal.status !== 'active' || goal.totalSubgoals === 0) return false;
      if (goal.completedSubgoals >= goal.totalSubgoals) return false;
      const lastActivityIso = goal.lastSubgoalCompletedAt ?? goal.createdAt;
      if (!lastActivityIso) return false;
      return diffInCalendarDays(referenceIso, lastActivityIso) >= 30;
    });

    if (stalledGoal) {
      const pct = calcPercentage(stalledGoal.completedSubgoals, stalledGoal.totalSubgoals);
      insights.push({
        id: `stalled-goal-${stalledGoal.id}`,
        tone: 'primary',
        badge: 'Meta parada há 30+ dias',
        title: `${stalledGoal.title} sem submeta concluída`,
        body: `Nenhuma submeta foi marcada nos últimos 30 dias (${pct}% no total). Quebrar o próximo marco em passos menores facilita retomar.`,
        actionLabel: 'Abrir detalhe da meta →',
        actionTarget: { type: 'open_goal', goalId: stalledGoal.id },
      });
    }
  }

  // Regra 5: Imprevisto recorrente (ex.: viagens no ano)
  const topException = reasonBreakdown.topReasons.find((r) => r.kind === 'exception');
  if (topException && topException.count >= 3 && insights.length < 3) {
    insights.push({
      id: `top-exception-${topException.key}`,
      tone: 'primary',
      badge: period === 'year' ? 'Padrão sazonal' : 'Imprevisto frequente',
      title: `${topException.name} gerou ${topException.count} interrupções`,
      body: 'Criar uma versão reduzida das rotinas essenciais para dias fora do padrão preserva sua constância.',
      actionLabel: 'Ver metas cadastradas →',
      actionTarget: { type: 'open_metas' },
    });
  }

  // Regra 6: Tarefas sem motivo informado (quando ainda há espaço na lista)
  if (reasonBreakdown.missingCount > 0 && insights.length < 3) {
    insights.push({
      id: 'missing-reasons',
      tone: 'warning',
      badge: 'Motivos pendentes',
      title: `${reasonBreakdown.missingCount} ${
        reasonBreakdown.missingCount === 1 ? 'tarefa está' : 'tarefas estão'
      } sem motivo informado`,
      body: 'Registrar o motivo de tarefas não feitas melhora o diagnóstico e revela o que mais trava sua rotina.',
      actionLabel: 'Filtrar tarefas sem motivo →',
      actionTarget: { type: 'filter_missing_reasons' },
    });
  }

  return insights.slice(0, 3);
}

// Consolida todo o relatório determinístico do período selecionado
export function buildReportSummary(params: {
  period: ReportPeriod;
  range: PeriodRange;
  entries: readonly ReportEntryRow[];
  previousEntries: readonly ReportEntryRow[];
  goals: readonly ReportGoalRow[];
  filters: ReportFilters;
  todayDate?: Date;
}): ReportSummary {
  const { period, range, goals, filters, todayDate = new Date() } = params;

  const filteredEntries = applyEntryFilters(params.entries, filters);
  const filteredPrevEntries = applyEntryFilters(params.previousEntries, filters);

  let completedCount = 0;
  let skippedCount = 0;
  let missedCount = 0;
  let pendingCount = 0;

  for (const entry of filteredEntries) {
    if (entry.status === 'done') completedCount += 1;
    else if (entry.status === 'skipped') skippedCount += 1;
    else if (entry.status === 'missed') missedCount += 1;
    else pendingCount += 1;
  }

  const totalEntries = filteredEntries.length;
  const completionRate = calcPercentage(completedCount, totalEntries);

  let previousCompletionRate: number | null = null;
  let completionDelta: number | null = null;
  if (filteredPrevEntries.length > 0) {
    const prevDone = filteredPrevEntries.filter((e) => e.status === 'done').length;
    previousCompletionRate = calcPercentage(prevDone, filteredPrevEntries.length);
    completionDelta = completionRate - previousCompletionRate;
  }

  const fixedBreakdown = buildTypeBreakdown(
    filteredEntries.filter((e) => e.entryType === 'routine'),
  );
  const oneOffBreakdown = buildTypeBreakdown(
    filteredEntries.filter((e) => e.entryType === 'one_off'),
  );

  const topSkippedReason = findTopReason(filteredEntries, 'skipped');
  const topMissedReason = findTopReason(filteredEntries, 'missed');

  const evolution = buildEvolutionSeries(period, range, filteredEntries);
  const smartGoals = buildSmartGoalsProgress(period, range, goals);
  const calendarCells =
    period === 'month' ? buildMonthCalendarCells(range, filteredEntries) : [];
  const rankings = buildRoutineRankings(filteredEntries);
  const weekday = buildWeekdayConsistency(filteredEntries);
  const goalDedication = buildGoalDedication(filteredEntries, goals);
  const reasonBreakdown = buildReasonBreakdown(filteredEntries);

  const insights = buildLocalInsights({
    period,
    range,
    entries: filteredEntries,
    goals,
    weakestRoutines: rankings.weakest,
    weekdayConsistency: weekday.items,
    reasonBreakdown,
    completionRate,
    todayIso: toIsoDate(todayDate),
  });

  return {
    totalEntries,
    completedCount,
    skippedCount,
    missedCount,
    pendingCount,
    completionRate,
    previousCompletionRate,
    completionDelta,
    fixedBreakdown,
    oneOffBreakdown,
    topSkippedReason,
    topMissedReason,
    evolutionPoints: evolution.points,
    evolutionCaption: evolution.caption,
    smartGoalsProgress: smartGoals.items,
    subgoalsCompletedInPeriod: smartGoals.subgoalsCompletedInPeriod,
    completedGoalsCount: smartGoals.completedGoalsCount,
    totalGoalsCount: smartGoals.totalGoalsCount,
    calendarCells,
    strongestRoutines: rankings.strongest,
    weakestRoutines: rankings.weakest,
    weekdayConsistency: weekday.items,
    weekdayCaption: weekday.caption,
    goalDedication,
    reasonBreakdown,
    insights,
  };
}

// Monta os dados do Bottom Sheet "Detalhe do Dia" ao tocar em um dia do heatmap ou semana
export function buildDayDetail(
  dateIso: string,
  entries: readonly ReportEntryRow[],
): DayDetailData {
  const date = parseIsoDate(dateIso);
  const weekdayShort = WEEKDAY_SHORT_PT[date.getDay()];
  const monthName = MONTHS_CAPITALIZED_PT[date.getMonth()];
  const formattedTitle = `${weekdayShort}, ${date.getDate()} de ${monthName}`;

  const dayEntries = entries.filter((e) => e.entryDate === dateIso);
  let completedCount = 0;
  let skippedCount = 0;
  let missedCount = 0;

  for (const entry of dayEntries) {
    if (entry.status === 'done') completedCount += 1;
    else if (entry.status === 'skipped') skippedCount += 1;
    else if (entry.status === 'missed') missedCount += 1;
  }

  return {
    dateIso,
    formattedTitle,
    totalCount: dayEntries.length,
    completedCount,
    skippedCount,
    missedCount,
    completionRate: calcPercentage(completedCount, dayEntries.length),
    entries: dayEntries,
  };
}
