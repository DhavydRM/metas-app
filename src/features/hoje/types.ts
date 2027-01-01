// Tipos de domínio da jornada "Hoje" (rotinas, tarefas pontuais, motivos e calendário)

export type PeriodOfDay = 'morning' | 'afternoon' | 'night' | 'anytime';

export type DailyEntryStatus = 'pending' | 'done' | 'skipped' | 'missed';

export type EntryType = 'routine' | 'one_off';

export type ReasonKind = 'exception' | 'friction';

export interface RoutineRecord {
  id: string;
  title: string;
  daysOfWeek: number[]; // 0 = Domingo ... 6 = Sábado
  periodOfDay: PeriodOfDay;
  goalId: string | null;
  goalTitle?: string | null;
  isArchived: boolean;
  createdAt: string;
}

export interface ReasonCategory {
  id: string;
  name: string;
  kind: ReasonKind;
  isDefault: boolean;
  isArchived: boolean;
}

export interface GoalOption {
  id: string;
  title: string;
}

export interface DailyEntryView {
  id: string;
  entryDate: string; // YYYY-MM-DD
  entryType: EntryType;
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
  carriedFromDate: string | null;
  updatedAt: string;
  // True apenas para pré-visualização de rotinas em datas futuras ainda não materializadas
  isVirtualPreview?: boolean;
}

export interface DayProgress {
  completed: number;
  total: number;
  percentage: number;
}

export interface PeriodGroup {
  period: PeriodOfDay;
  label: string;
  completedCount: number;
  totalCount: number;
  entries: DailyEntryView[];
}

export interface YesterdayPendingSummary {
  yesterdayDate: string;
  routinesWithoutReason: DailyEntryView[];
  unfinishedOneOffs: DailyEntryView[];
  totalCount: number;
}

export type CalendarDayMarker = 'none' | 'done' | 'pending';

export interface MonthCalendarCell {
  isoDate: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}
