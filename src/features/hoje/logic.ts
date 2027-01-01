import { getDayOfWeek } from './dateUtils';
import {
  DailyEntryView,
  DayProgress,
  PeriodGroup,
  PeriodOfDay,
  RoutineRecord,
  YesterdayPendingSummary,
} from './types';

// Ordem canônica dos períodos do dia na tela Hoje
export const PERIOD_ORDER: PeriodOfDay[] = ['morning', 'afternoon', 'night', 'anytime'];

export const PERIOD_LABELS: Record<PeriodOfDay, string> = {
  morning: 'Manhã',
  afternoon: 'Tarde',
  night: 'Noite',
  anytime: 'Qualquer hora',
};

// Marcadores internos gravados em reason_note para ações de revisão de pontuais de ontem
// sem apagar o histórico original dos relatórios.
export const INTERNAL_NOTE_CARRIED = '__CARRIED_TO_TODAY__';
export const INTERNAL_NOTE_DISMISSED = '__DISMISSED_ONE_OFF__';

// Filtra marcadores internos para exibir somente observações escritas pelo usuário
export function getVisibleReasonNote(note: string | null): string | null {
  if (!note) return null;
  if (note === INTERNAL_NOTE_CARRIED || note === INTERNAL_NOTE_DISMISSED) return null;
  return note;
}

// Verifica se uma rotina ativa está agendada para o dia informado sem aplicá-la retroativamente
export function isRoutineScheduledForDate(routine: RoutineRecord, entryDate: string): boolean {
  if (routine.isArchived) return false;

  const createdDate = routine.createdAt.slice(0, 10);
  if (createdDate > entryDate) return false;

  return routine.daysOfWeek.includes(getDayOfWeek(entryDate));
}

// Calcula o percentual e a contagem de atividades concluídas no dia
export function computeDayProgress(entries: DailyEntryView[]): DayProgress {
  const total = entries.length;
  if (total === 0) {
    return { completed: 0, total: 0, percentage: 0 };
  }

  const completed = entries.filter((item) => item.status === 'done').length;
  return {
    completed,
    total,
    percentage: Math.round((completed / total) * 100),
  };
}

// Agrupa atividades por período na ordem fixa, ocultando períodos vazios e mantendo
// tarefas concluídas dentro do próprio período (no estilo riscado).
export function groupEntriesByPeriod(entries: DailyEntryView[]): PeriodGroup[] {
  const buckets: Record<PeriodOfDay, DailyEntryView[]> = {
    morning: [],
    afternoon: [],
    night: [],
    anytime: [],
  };

  for (const entry of entries) {
    const bucket = buckets[entry.periodOfDay] ?? buckets.anytime;
    bucket.push(entry);
  }

  return PERIOD_ORDER.filter((period) => buckets[period].length > 0).map((period) => {
    const list = buckets[period];
    const completedCount = list.filter((item) => item.status === 'done').length;
    return {
      period,
      label: PERIOD_LABELS[period],
      completedCount,
      totalCount: list.length,
      entries: list,
    };
  });
}

// Separa pendências de ontem entre rotinas sem motivo e pontuais ainda não resolvidas
export function classifyYesterdayPending(
  yesterdayDate: string,
  yesterdayEntries: DailyEntryView[],
): YesterdayPendingSummary {
  const routinesWithoutReason = yesterdayEntries.filter(
    (entry) =>
      entry.entryType === 'routine' &&
      (entry.status === 'missed' || entry.status === 'pending') &&
      !entry.reasonId,
  );

  const unfinishedOneOffs = yesterdayEntries.filter(
    (entry) =>
      entry.entryType === 'one_off' &&
      (entry.status === 'pending' || entry.status === 'missed') &&
      entry.reasonNote !== INTERNAL_NOTE_CARRIED &&
      entry.reasonNote !== INTERNAL_NOTE_DISMISSED,
  );

  return {
    yesterdayDate,
    routinesWithoutReason,
    unfinishedOneOffs,
    totalCount: routinesWithoutReason.length + unfinishedOneOffs.length,
  };
}

// Formata legenda do motivo nas linhas de tarefas Puladas ou Não feitas
export function formatEntryReasonLabel(entry: DailyEntryView): string | null {
  if (entry.status !== 'skipped' && entry.status !== 'missed') return null;

  const prefix = entry.status === 'skipped' ? 'Pulada' : 'Não feita';
  const reasonText = entry.reasonName ?? 'Sem motivo informado';
  return `${prefix} · ${reasonText}`;
}
