import { MonthCalendarCell } from './types';

const SHORT_WEEKDAYS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;

const SHORT_MONTHS_PT = [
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

const FULL_MONTHS_PT = [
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

// Converte Date local para YYYY-MM-DD sem deslocamento de fuso UTC
export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Interpreta YYYY-MM-DD no horário local ao meio-dia, evitando viradas em horário de verão
export function parseIsoDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

// Retorna a data atual local no formato YYYY-MM-DD
export function getTodayIsoDate(now: Date = new Date()): string {
  return toIsoDate(now);
}

// Soma ou subtrai dias inteiros a partir de uma data YYYY-MM-DD
export function addDays(isoDate: string, deltaDays: number): string {
  const date = parseIsoDate(isoDate);
  date.setDate(date.getDate() + deltaDays);
  return toIsoDate(date);
}

// Retorna o índice do dia da semana (0 = Domingo ... 6 = Sábado)
export function getDayOfWeek(isoDate: string): number {
  return parseIsoDate(isoDate).getDay();
}

// Formata data para o cabeçalho principal (ex.: "Qui, 1 jan 2027")
export function formatHeaderDatePtBr(isoDate: string): string {
  const d = parseIsoDate(isoDate);
  return `${SHORT_WEEKDAYS_PT[d.getDay()]}, ${d.getDate()} ${SHORT_MONTHS_PT[d.getMonth()]} ${d.getFullYear()}`;
}

// Formata data compacta para subtítulos de bottom sheets (ex.: "Qui, 1 jan")
export function formatCompactDatePtBr(isoDate: string): string {
  const d = parseIsoDate(isoDate);
  return `${SHORT_WEEKDAYS_PT[d.getDay()]}, ${d.getDate()} ${SHORT_MONTHS_PT[d.getMonth()]}`;
}

// Formata mês e ano para o modal de calendário (ex.: "Janeiro 2027")
export function formatMonthYearPtBr(year: number, monthIndexZeroBased: number): string {
  return `${FULL_MONTHS_PT[monthIndexZeroBased]} ${year}`;
}

// Define o título contextual da tela Hoje conforme relação com a data atual
export function getRelativeDayTitle(selectedDate: string, todayDate: string): string {
  if (selectedDate === todayDate) return 'Hoje';
  if (selectedDate === addDays(todayDate, -1)) return 'Ontem';
  if (selectedDate === addDays(todayDate, 1)) return 'Amanhã';
  return formatCompactDatePtBr(selectedDate);
}

// Monta grade semanal completa (Domingo a Sábado) para renderizar o calendário mensal
export function buildMonthGrid(year: number, monthIndexZeroBased: number): MonthCalendarCell[] {
  const firstDayOfMonth = new Date(year, monthIndexZeroBased, 1, 12, 0, 0, 0);
  const startWeekday = firstDayOfMonth.getDay();
  const daysInMonth = new Date(year, monthIndexZeroBased + 1, 0, 12, 0, 0, 0).getDate();

  const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7;
  const cells: MonthCalendarCell[] = [];

  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, monthIndexZeroBased, 1 - startWeekday + i, 12, 0, 0, 0);
    cells.push({
      isoDate: toIsoDate(cellDate),
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndexZeroBased,
    });
  }

  return cells;
}

// Intervalo [startDate, endDate] da grade mensal visível para consultas SQL de marcadores
export function getMonthDateRange(year: number, monthIndexZeroBased: number): {
  startDate: string;
  endDate: string;
} {
  const grid = buildMonthGrid(year, monthIndexZeroBased);
  return {
    startDate: grid[0].isoDate,
    endDate: grid[grid.length - 1].isoDate,
  };
}
