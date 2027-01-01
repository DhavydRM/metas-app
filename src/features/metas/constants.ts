import { GoalCategory, GoalStatus, PeriodOfDay } from './types';

export const GOAL_CATEGORIES: readonly GoalCategory[] = [
  'Saúde',
  'Estudos',
  'Finanças',
  'Trabalho',
  'Pessoal',
] as const;

export const GOAL_STATUS_OPTIONS: readonly { value: GoalStatus; label: string }[] = [
  { value: 'active', label: 'Em andamento' },
  { value: 'completed', label: 'Concluída' },
  { value: 'archived', label: 'Arquivada' },
] as const;

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  active: 'Em andamento',
  completed: 'Concluída',
  archived: 'Arquivada',
};

export const WEEKDAYS: readonly { day: number; short: string; label: string }[] = [
  { day: 0, short: 'D', label: 'Dom' },
  { day: 1, short: 'S', label: 'Seg' },
  { day: 2, short: 'T', label: 'Ter' },
  { day: 3, short: 'Q', label: 'Qua' },
  { day: 4, short: 'Q', label: 'Qui' },
  { day: 5, short: 'S', label: 'Sex' },
  { day: 6, short: 'S', label: 'Sáb' },
] as const;

export const PERIOD_OF_DAY_OPTIONS: readonly { value: PeriodOfDay; label: string }[] = [
  { value: 'anytime', label: 'Qualquer hora' },
  { value: 'morning', label: 'Manhã' },
  { value: 'afternoon', label: 'Tarde' },
  { value: 'night', label: 'Noite' },
] as const;

export const PERIOD_OF_DAY_LABELS: Record<PeriodOfDay, string> = {
  anytime: 'Qualquer hora',
  morning: 'Manhã',
  afternoon: 'Tarde',
  night: 'Noite',
};

export const MONTHS_SHORT_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
] as const;

export const MONTHS_FULL_PT = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
] as const;
