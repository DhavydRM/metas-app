import { SqlDatabase } from '@/db/types';
import { GoalStatus, PeriodOfDay } from '@/features/metas/types';
import {
  DailyEntryStatus,
  PeriodRange,
  ReasonKind,
  ReportEntryRow,
  ReportFilterGoalOption,
  ReportGoalRow,
} from './types';

interface RawEntrySqlRow {
  id: string;
  entry_date: string;
  entry_type: 'routine' | 'one_off';
  routine_id: string | null;
  title_snapshot: string;
  period_of_day: PeriodOfDay;
  goal_id: string | null;
  goal_title: string | null;
  status: DailyEntryStatus;
  reason_id: string | null;
  reason_name: string | null;
  reason_kind: ReasonKind | null;
  reason_note: string | null;
}

interface RawGoalSqlRow {
  id: string;
  year: number;
  title: string;
  status: GoalStatus;
  created_at: string;
  total_subgoals: number;
  completed_subgoals: number;
  completed_in_period: number;
  last_subgoal_completed_at: string | null;
  linked_routines_count: number;
}

function mapEntryRow(row: RawEntrySqlRow): ReportEntryRow {
  return {
    id: row.id,
    entryDate: row.entry_date,
    entryType: row.entry_type,
    routineId: row.routine_id,
    title: row.title_snapshot,
    periodOfDay: row.period_of_day,
    goalId: row.goal_id,
    goalTitle: row.goal_title,
    status: row.status,
    reasonId: row.reason_id,
    reasonName: row.reason_name,
    reasonKind: row.reason_kind,
    reasonNote: row.reason_note,
  };
}

// Busca registros diários no intervalo [startDate, endDate] já enriquecidos com motivo e meta
export async function fetchReportEntries(
  db: SqlDatabase,
  startDate: string,
  endDate: string,
): Promise<ReportEntryRow[]> {
  const rows = await db.getAllAsync<RawEntrySqlRow>(
    `SELECT
       de.id,
       de.entry_date,
       de.entry_type,
       de.routine_id,
       de.title_snapshot,
       de.period_of_day,
       de.goal_id,
       g.title AS goal_title,
       de.status,
       de.reason_id,
       rc.name AS reason_name,
       rc.kind AS reason_kind,
       de.reason_note
     FROM daily_entries de
     LEFT JOIN reason_categories rc ON rc.id = de.reason_id
     LEFT JOIN goals g ON g.id = de.goal_id
     WHERE de.entry_date >= ? AND de.entry_date <= ?
     ORDER BY de.entry_date ASC, de.updated_at ASC`,
    startDate,
    endDate,
  );

  return rows.map(mapEntryRow);
}

// Consolida progresso das Metas SMART, submetas concluídas no período e rotinas vinculadas
export async function fetchReportGoals(
  db: SqlDatabase,
  startDate: string,
  endDate: string,
): Promise<ReportGoalRow[]> {
  const rows = await db.getAllAsync<RawGoalSqlRow>(
    `SELECT
       g.id,
       g.year,
       g.title,
       g.status,
       g.created_at,
       (SELECT COUNT(*) FROM subgoals s WHERE s.goal_id = g.id) AS total_subgoals,
       (SELECT COUNT(*) FROM subgoals s WHERE s.goal_id = g.id AND s.is_completed = 1) AS completed_subgoals,
       (SELECT COUNT(*) FROM subgoals s
          WHERE s.goal_id = g.id
            AND s.is_completed = 1
            AND s.completed_at IS NOT NULL
            AND substr(s.completed_at, 1, 10) >= ?
            AND substr(s.completed_at, 1, 10) <= ?) AS completed_in_period,
       (SELECT MAX(substr(s.completed_at, 1, 10)) FROM subgoals s
          WHERE s.goal_id = g.id
            AND s.is_completed = 1
            AND s.completed_at IS NOT NULL) AS last_subgoal_completed_at,
       (SELECT COUNT(*) FROM routines r
          WHERE r.goal_id = g.id AND r.is_archived = 0) AS linked_routines_count
     FROM goals g
     WHERE g.status != 'archived'
     ORDER BY g.year DESC, g.created_at ASC`,
    startDate,
    endDate,
  );

  return rows.map((row) => ({
    id: row.id,
    year: Number(row.year),
    title: row.title,
    status: row.status,
    createdAt: row.created_at.slice(0, 10),
    totalSubgoals: Number(row.total_subgoals ?? 0),
    completedSubgoals: Number(row.completed_subgoals ?? 0),
    completedInPeriod: Number(row.completed_in_period ?? 0),
    lastSubgoalCompletedAt: row.last_subgoal_completed_at,
    linkedRoutinesCount: Number(row.linked_routines_count ?? 0),
  }));
}

// Lista metas disponíveis para os chips do modal "Filtrar relatório"
export async function fetchFilterGoalOptions(
  db: SqlDatabase,
): Promise<ReportFilterGoalOption[]> {
  return db.getAllAsync<ReportFilterGoalOption>(
    `SELECT id, title
     FROM goals
     WHERE status != 'archived'
     ORDER BY year DESC, title ASC`,
  );
}

// Busca exatamente as atividades de um dia específico para o Bottom Sheet "Detalhe do Dia"
export async function fetchDayEntries(
  db: SqlDatabase,
  dateIso: string,
): Promise<ReportEntryRow[]> {
  return fetchReportEntries(db, dateIso, dateIso);
}

export interface ReportDataset {
  entries: ReportEntryRow[];
  previousEntries: ReportEntryRow[];
  goals: ReportGoalRow[];
  filterGoalOptions: ReportFilterGoalOption[];
}

// Carrega em paralelo todos os dados locais necessários para montar o relatório do período
export async function loadReportDataset(
  db: SqlDatabase,
  range: PeriodRange,
): Promise<ReportDataset> {
  const [entries, previousEntries, goals, filterGoalOptions] = await Promise.all([
    fetchReportEntries(db, range.startDate, range.endDate),
    fetchReportEntries(db, range.previousStartDate, range.previousEndDate),
    fetchReportGoals(db, range.startDate, range.endDate),
    fetchFilterGoalOptions(db),
  ]);

  return {
    entries,
    previousEntries,
    goals,
    filterGoalOptions,
  };
}
