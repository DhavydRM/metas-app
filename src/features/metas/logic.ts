import { MONTHS_FULL_PT, MONTHS_SHORT_PT, PERIOD_OF_DAY_LABELS, WEEKDAYS } from './constants';
import {
  Goal,
  GoalFilters,
  GoalProgress,
  GoalWithDetails,
  PeriodOfDay,
  Subgoal,
} from './types';

// Calcula progresso da meta com peso igual entre todas as submetas (0% se não houver submetas)
export function calculateGoalProgress(
  subgoals: readonly Pick<Subgoal, 'isCompleted'>[],
): GoalProgress {
  const total = subgoals.length;
  if (total === 0) {
    return { completed: 0, total: 0, percentage: 0 };
  }

  const completed = subgoals.filter((item) => item.isCompleted).length;
  const percentage = Math.round((completed / total) * 100);
  return { completed, total, percentage };
}

// Exibe o banner discreto de conclusão apenas quando todas as submetas chegarem a 100%
// e a meta ainda estiver ativa (sem mudar o status silenciosamente)
export function shouldShowCompleteBanner(
  goal: Pick<Goal, 'status'>,
  subgoals: readonly Pick<Subgoal, 'isCompleted'>[],
): boolean {
  if (goal.status !== 'active' || subgoals.length === 0) {
    return false;
  }
  return subgoals.every((item) => item.isCompleted);
}

// Reordena submetas explicitamente para cima ou para baixo e normaliza o campo position
export function reorderSubgoals<T extends { id: string; position: number }>(
  subgoals: readonly T[],
  index: number,
  direction: 'up' | 'down',
): T[] {
  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (
    index < 0 ||
    index >= subgoals.length ||
    targetIndex < 0 ||
    targetIndex >= subgoals.length
  ) {
    return [...subgoals];
  }

  const next = [...subgoals];
  const [moved] = next.splice(index, 1);
  next.splice(targetIndex, 0, moved);

  return next.map((item, idx) => ({
    ...item,
    position: idx,
  }));
}

// Extrai o ano de uma data ISO YYYY-MM-DD (retorna null se inválida)
export function getYearFromIsoDate(isoDate: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  return Number(match[1]);
}

// Regra de continuidade entre anos: uma meta criada no ano X com prazo até o ano Y
// permanece visível em todos os anos do intervalo [X, Y] ao filtrar por ano.
export function isGoalActiveInYear(
  goal: Pick<Goal, 'year' | 'deadline'>,
  year: number,
): boolean {
  const deadlineYear = getYearFromIsoDate(goal.deadline) ?? goal.year;
  const startYear = Math.min(goal.year, deadlineYear);
  const endYear = Math.max(goal.year, deadlineYear);
  return year >= startYear && year <= endYear;
}

// Filtra a lista de metas por status, categoria opcional e ano opcional
export function filterGoals(
  goals: readonly GoalWithDetails[],
  filters: GoalFilters,
): GoalWithDetails[] {
  return goals.filter((goal) => {
    if (goal.status !== filters.status) {
      return false;
    }
    if (filters.category && goal.category !== filters.category) {
      return false;
    }
    if (filters.year !== null && !isGoalActiveInYear(goal, filters.year)) {
      return false;
    }
    return true;
  });
}

// Gera lista ordenada de anos disponíveis para o filtro (sempre incluindo ano anterior, atual e próximo)
export function getAvailableFilterYears(
  goals: readonly Pick<Goal, 'year' | 'deadline'>[],
  referenceYear = new Date().getFullYear(),
): number[] {
  const years = new Set<number>([referenceYear - 1, referenceYear, referenceYear + 1]);

  for (const goal of goals) {
    years.add(goal.year);
    const deadlineYear = getYearFromIsoDate(goal.deadline);
    if (deadlineYear !== null) {
      years.add(deadlineYear);
    }
  }

  return Array.from(years).sort((a, b) => a - b);
}

// Formata ISO YYYY-MM-DD para exibição compacta: "20 Dez 2027"
export function formatDateShortBR(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const [, year, monthStr, day] = match;
  const monthIdx = Number(monthStr) - 1;
  const month = MONTHS_SHORT_PT[monthIdx];
  if (!month) return isoDate;
  return `${day} ${month} ${year}`;
}

// Formata ISO YYYY-MM-DD por extenso para o bloco Temporal: "20 de dezembro de 2027"
export function formatDateLongBR(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const [, year, monthStr, dayStr] = match;
  const month = MONTHS_FULL_PT[Number(monthStr) - 1];
  if (!month) return isoDate;
  return `${Number(dayStr)} de ${month} de ${year}`;
}

// Converte ISO YYYY-MM-DD para entrada editável DD/MM/AAAA
export function formatIsoToInputBR(isoDate: string | null): string {
  if (!isoDate) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

// Aplica máscara progressiva DD/MM/AAAA enquanto o usuário digita
export function maskDateInputBR(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

// Valida e converte DD/MM/AAAA para ISO YYYY-MM-DD (rejeita datas inexistentes como 31/02/2027)
export function parseDateInputBRToIso(input: string): string | null {
  const trimmed = input.trim();
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 2000 || year > 2100) {
    return null;
  }

  const candidate = new Date(Date.UTC(year, month - 1, day));
  if (
    candidate.getUTCFullYear() !== year ||
    candidate.getUTCMonth() !== month - 1 ||
    candidate.getUTCDate() !== day
  ) {
    return null;
  }

  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

// Resumo legível de recorrência e período da rotina (ex.: "Seg, Qua, Sex · Manhã")
export function formatRoutineSchedule(
  daysOfWeek: readonly number[],
  periodOfDay: PeriodOfDay,
): string {
  const uniqueDays = Array.from(new Set(daysOfWeek))
    .filter((d) => d >= 0 && d <= 6)
    .sort((a, b) => a - b);

  let daysLabel: string;
  if (uniqueDays.length === 7 || uniqueDays.length === 0) {
    daysLabel = 'Todos os dias';
  } else if (
    uniqueDays.length === 5 &&
    uniqueDays.every((d, idx) => d === idx + 1)
  ) {
    daysLabel = 'Seg a Sex';
  } else {
    daysLabel = uniqueDays
      .map((d) => WEEKDAYS.find((w) => w.day === d)?.label ?? '')
      .filter(Boolean)
      .join(', ');
  }

  const periodLabel = PERIOD_OF_DAY_LABELS[periodOfDay] ?? 'Qualquer hora';
  return `${daysLabel} · ${periodLabel}`;
}

// Formata legenda de progresso e rotinas vinculadas com pluralização correta em pt-BR
export function formatSubgoalsProgressLabel(progress: GoalProgress): string {
  if (progress.total === 0) {
    return 'Nenhuma submeta cadastrada';
  }
  if (progress.total === 1) {
    return `${progress.completed} de 1 submeta concluída`;
  }
  return `${progress.completed} de ${progress.total} submetas concluídas`;
}

export function formatLinkedRoutinesCount(count: number): string {
  if (count === 0) return 'Nenhuma rotina vinculada';
  if (count === 1) return '1 rotina vinculada';
  return `${count} rotinas vinculadas`;
}

export interface GoalFormErrors {
  title?: string;
  deadline?: string;
}

// Valida apenas os campos obrigatórios da Meta SMART (título e prazo final)
export function validateGoalForm(input: {
  title: string;
  deadlineInput: string;
}): { isValid: boolean; errors: GoalFormErrors; deadlineIso: string | null } {
  const errors: GoalFormErrors = {};

  if (input.title.trim().length === 0) {
    errors.title = 'Informe o título da meta.';
  }

  const deadlineIso = parseDateInputBRToIso(input.deadlineInput);
  if (!deadlineIso) {
    errors.deadline = 'Informe uma data válida (DD/MM/AAAA).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    deadlineIso,
  };
}
