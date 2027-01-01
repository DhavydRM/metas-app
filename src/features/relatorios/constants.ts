import { SegmentedOption } from '@/components/ui/MetasSegmentedControl';
import {
  EntryTypeFilter,
  PeriodOfDayFilter,
  ReasonGroupFilter,
  ReportFilters,
  ReportPeriod,
} from './types';

export const REPORT_PERIOD_OPTIONS: readonly SegmentedOption<ReportPeriod>[] = [
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mês' },
  { value: 'year', label: 'Ano' },
] as const;

export const DEFAULT_REPORT_FILTERS: ReportFilters = {
  entryType: 'all',
  periodOfDay: 'all',
  goalFilter: 'all',
  reasonGroup: 'all',
};

export const ENTRY_TYPE_FILTER_OPTIONS: readonly {
  value: EntryTypeFilter;
  label: string;
}[] = [
  { value: 'all', label: 'Todas' },
  { value: 'routine', label: 'Rotinas fixas' },
  { value: 'one_off', label: 'Tarefas pontuais' },
] as const;

export const PERIOD_OF_DAY_FILTER_OPTIONS: readonly {
  value: PeriodOfDayFilter;
  label: string;
}[] = [
  { value: 'all', label: 'Todos' },
  { value: 'morning', label: 'Manhã' },
  { value: 'afternoon', label: 'Tarde' },
  { value: 'night', label: 'Noite' },
  { value: 'anytime', label: 'Qualquer hora' },
] as const;

export const REASON_GROUP_FILTER_OPTIONS: readonly {
  value: ReasonGroupFilter;
  label: string;
}[] = [
  { value: 'all', label: 'Todos' },
  { value: 'exception', label: 'Imprevisto / Exceção' },
  { value: 'friction', label: 'Atrito / Procrastinação' },
  { value: 'missing', label: 'Sem motivo' },
] as const;

export const WEEKDAY_INITIALS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'] as const;

export const WEEKDAY_SHORT_PT = [
  'Dom',
  'Seg',
  'Ter',
  'Qua',
  'Qui',
  'Sex',
  'Sáb',
] as const;

export const WEEKDAY_FULL_PT = [
  'Domingo',
  'Segunda',
  'Terça',
  'Quarta',
  'Quinta',
  'Sexta',
  'Sábado',
] as const;

export const MONTHS_CAPITALIZED_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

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

export const MONTHS_LOWER_SHORT_PT = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
] as const;

export const MONTH_INITIALS_PT = [
  'J',
  'F',
  'M',
  'A',
  'M',
  'J',
  'J',
  'A',
  'S',
  'O',
  'N',
  'D',
] as const;
