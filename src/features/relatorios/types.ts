import { GoalStatus, PeriodOfDay } from '@/features/metas/types';

// Recortes temporais principais sempre visíveis no topo da tela
export type ReportPeriod = 'week' | 'month' | 'year';

// Modos de visualização: Simples (padrão) e Completo (sob demanda)
export type ReportViewMode = 'simple' | 'full';

// Filtros específicos centralizados no Bottom Sheet "Filtrar relatório"
export type EntryTypeFilter = 'all' | 'routine' | 'one_off';
export type PeriodOfDayFilter = 'all' | PeriodOfDay;
export type GoalLinkFilter = 'all' | 'unlinked' | string;
export type ReasonGroupFilter = 'all' | 'exception' | 'friction' | 'missing';

export interface ReportFilters {
  entryType: EntryTypeFilter;
  periodOfDay: PeriodOfDayFilter;
  goalFilter: GoalLinkFilter;
  reasonGroup: ReasonGroupFilter;
}

export type DailyEntryStatus = 'pending' | 'done' | 'skipped' | 'missed';
export type ReasonKind = 'exception' | 'friction';

// Escala oficial de 5 níveis do Calendário Visual (DS · 02) + célula sem registros
export type HeatmapLevel = 'empty' | 'zero' | 'low' | 'mid' | 'high' | 'skipped';

// Registro diário retornado do SQLite já enriquecido com motivo e título da meta
export interface ReportEntryRow {
  id: string;
  entryDate: string; // YYYY-MM-DD
  entryType: 'routine' | 'one_off';
  routineId: string | null;
  title: string;
  periodOfDay: PeriodOfDay;
  goalId: string | null;
  goalTitle: string | null;
  status: DailyEntryStatus;
  reasonId: string | null;
  reasonName: string | null;
  reasonKind: ReasonKind | null;
  reasonNote: string | null;
}

// Dados consolidados de Meta SMART necessários para progresso e regra de estagnação
export interface ReportGoalRow {
  id: string;
  year: number;
  title: string;
  status: GoalStatus;
  createdAt: string;
  totalSubgoals: number;
  completedSubgoals: number;
  completedInPeriod: number;
  lastSubgoalCompletedAt: string | null;
  linkedRoutinesCount: number;
}

export interface ReportFilterGoalOption {
  id: string;
  title: string;
}

export interface PeriodRange {
  period: ReportPeriod;
  startDate: string; // YYYY-MM-DD inclusivo
  endDate: string; // YYYY-MM-DD inclusivo
  previousStartDate: string;
  previousEndDate: string;
  label: string;
  sublabel: string;
  isCurrentPeriod: boolean;
  year: number;
  monthIndex: number; // 0..11
}

export interface TypeBreakdown {
  completed: number;
  skipped: number;
  missed: number;
  total: number;
  completionRate: number;
}

export interface EvolutionPoint {
  key: string;
  label: string;
  shortLabel: string;
  dateIso: string | null;
  monthIndex: number | null;
  rate: number;
  total: number;
  completed: number;
  skipped: number;
  missed: number;
  heatmapLevel: HeatmapLevel;
}

export interface CalendarCell {
  key: string;
  dayNumber: number | null;
  dateIso: string | null;
  rate: number;
  total: number;
  heatmapLevel: HeatmapLevel;
}

export interface SmartGoalProgressItem {
  goalId: string;
  title: string;
  percentage: number;
  completedSubgoals: number;
  totalSubgoals: number;
  completedInPeriod: number;
  label: string;
  tone: 'primary' | 'success' | 'warning';
}

export interface RoutineRankingItem {
  key: string;
  title: string;
  completed: number;
  total: number;
  rate: number;
  goalTitle: string | null;
}

export interface WeekdayConsistencyItem {
  dayOfWeek: number; // 0 (Dom) a 6 (Sáb)
  label: string;
  rate: number;
  completed: number;
  total: number;
  isBest: boolean;
  isCritical: boolean;
}

export interface GoalDedicationItem {
  goalId: string;
  title: string;
  completedCount: number;
  totalCount: number;
  adherenceRate: number;
  linkedRoutinesCount: number;
}

export interface ReasonStatItem {
  key: string;
  name: string;
  kind: ReasonKind;
  count: number;
}

export interface ReasonBreakdown {
  totalIssues: number;
  frictionCount: number;
  frictionPct: number;
  exceptionCount: number;
  exceptionPct: number;
  missingCount: number;
  missingPct: number;
  topReasons: ReasonStatItem[];
}

export type InsightTone = 'danger' | 'warning' | 'primary';

export type InsightActionTarget =
  | { type: 'open_ajustes' }
  | { type: 'open_hoje' }
  | { type: 'open_goal'; goalId: string }
  | { type: 'filter_period_of_day'; periodOfDay: PeriodOfDay }
  | { type: 'filter_missing_reasons' }
  | { type: 'open_metas' };

export interface ReportInsight {
  id: string;
  tone: InsightTone;
  badge: string;
  title: string;
  body: string;
  actionLabel: string;
  actionTarget: InsightActionTarget;
}

export interface ReportSummary {
  totalEntries: number;
  completedCount: number;
  skippedCount: number;
  missedCount: number;
  pendingCount: number;
  completionRate: number;
  previousCompletionRate: number | null;
  completionDelta: number | null;
  fixedBreakdown: TypeBreakdown;
  oneOffBreakdown: TypeBreakdown;
  topSkippedReason: { name: string; count: number } | null;
  topMissedReason: { name: string; count: number } | null;
  evolutionPoints: EvolutionPoint[];
  evolutionCaption: string;
  smartGoalsProgress: SmartGoalProgressItem[];
  subgoalsCompletedInPeriod: number;
  completedGoalsCount: number;
  totalGoalsCount: number;
  calendarCells: CalendarCell[];
  strongestRoutines: RoutineRankingItem[];
  weakestRoutines: RoutineRankingItem[];
  weekdayConsistency: WeekdayConsistencyItem[];
  weekdayCaption: string;
  goalDedication: GoalDedicationItem[];
  reasonBreakdown: ReasonBreakdown;
  insights: ReportInsight[];
}

export interface DayDetailData {
  dateIso: string;
  formattedTitle: string;
  totalCount: number;
  completedCount: number;
  skippedCount: number;
  missedCount: number;
  completionRate: number;
  entries: ReportEntryRow[];
}
