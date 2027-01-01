import { SqlDatabase } from '@/db/types';
import { addDays, getMonthDateRange } from './dateUtils';
import {
  classifyYesterdayPending,
  INTERNAL_NOTE_CARRIED,
  INTERNAL_NOTE_DISMISSED,
  isRoutineScheduledForDate,
} from './logic';
import {
  CalendarDayMarker,
  DailyEntryStatus,
  DailyEntryView,
  GoalOption,
  PeriodOfDay,
  ReasonCategory,
  ReasonKind,
  RoutineRecord,
  YesterdayPendingSummary,
} from './types';

interface RawRoutineRow {
  id: string;
  title: string;
  days_of_week_json: string;
  period_of_day: PeriodOfDay;
  goal_id: string | null;
  is_archived: number;
  created_at: string;
}

interface RawEntryRow {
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
  carried_from_date: string | null;
  updated_at: string;
}

interface RawReasonRow {
  id: string;
  name: string;
  kind: ReasonKind;
  is_default: number;
  is_archived: number;
}

// Gera identificador offline-safe sem depender de API nativa de crypto
function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function mapRawRoutine(row: RawRoutineRow): RoutineRecord {
  let daysOfWeek: number[] = [0, 1, 2, 3, 4, 5, 6];
  try {
    const parsed = JSON.parse(row.days_of_week_json);
    if (Array.isArray(parsed)) {
      daysOfWeek = parsed.map(Number);
    }
  } catch {
    daysOfWeek = [0, 1, 2, 3, 4, 5, 6];
  }

  return {
    id: row.id,
    title: row.title,
    daysOfWeek,
    periodOfDay: row.period_of_day,
    goalId: row.goal_id,
    isArchived: row.is_archived === 1,
    createdAt: row.created_at,
  };
}

function mapRawEntry(row: RawEntryRow): DailyEntryView {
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
    carriedFromDate: row.carried_from_date,
    updatedAt: row.updated_at,
  };
}

// Repositório SQLite da jornada Hoje (snapshots diários, virada de dia, pontuais e motivos)
export class HojeRepository {
  constructor(private readonly db: SqlDatabase) {}

  // Indica se já existe ao menos uma rotina fixa ativa cadastrada no app
  async hasAnyActiveRoutines(): Promise<boolean> {
    const row = await this.db.getFirstAsync<{ total: number }>(
      `SELECT COUNT(*) AS total FROM routines WHERE is_archived = 0;`,
    );
    return (row?.total ?? 0) > 0;
  }

  // Lista rotinas fixas ativas ordenadas por criação
  async listActiveRoutines(): Promise<RoutineRecord[]> {
    const rows = await this.db.getAllAsync<RawRoutineRow>(
      `SELECT id, title, days_of_week_json, period_of_day, goal_id, is_archived, created_at
       FROM routines
       WHERE is_archived = 0
       ORDER BY created_at ASC;`,
    );
    return rows.map(mapRawRoutine);
  }

  // Cadastra rotina fixa (padrão: todos os dias e período "Qualquer hora")
  async createRoutine(input: {
    title: string;
    daysOfWeek?: number[];
    periodOfDay?: PeriodOfDay;
    goalId?: string | null;
    createdAt?: string;
  }): Promise<RoutineRecord> {
    const id = generateId('rtn');
    const daysOfWeek =
      input.daysOfWeek && input.daysOfWeek.length > 0
        ? input.daysOfWeek
        : [0, 1, 2, 3, 4, 5, 6];
    const periodOfDay = input.periodOfDay ?? 'anytime';
    const goalId = input.goalId ?? null;
    const createdAt = input.createdAt ?? new Date().toISOString();

    await this.db.runAsync(
      `INSERT INTO routines (id, title, days_of_week_json, period_of_day, goal_id, is_archived, created_at)
       VALUES (?, ?, ?, ?, ?, 0, ?);`,
      id,
      input.title.trim(),
      JSON.stringify(daysOfWeek),
      periodOfDay,
      goalId,
      createdAt,
    );

    return {
      id,
      title: input.title.trim(),
      daysOfWeek,
      periodOfDay,
      goalId,
      isArchived: false,
      createdAt,
    };
  }

  // Arquiva rotina via soft delete sem alterar snapshots de dias passados
  async archiveRoutine(routineId: string): Promise<void> {
    await this.db.runAsync(`UPDATE routines SET is_archived = 1 WHERE id = ?;`, routineId);
  }

  // Materializa snapshots faltantes até a data atual e aplica a virada de dia para rotinas em branco
  async ensureDaySnapshots(entryDate: string, todayDate: string): Promise<void> {
    const nowIso = new Date().toISOString();

    if (entryDate <= todayDate) {
      const activeRoutines = await this.listActiveRoutines();
      const scheduled = activeRoutines.filter((routine) =>
        isRoutineScheduledForDate(routine, entryDate),
      );

      for (const routine of scheduled) {
        const initialStatus: DailyEntryStatus = entryDate < todayDate ? 'missed' : 'pending';
        await this.db.runAsync(
          `INSERT OR IGNORE INTO daily_entries (
             id, entry_date, entry_type, routine_id, title_snapshot,
             period_of_day, goal_id, status, reason_id, reason_note,
             carried_from_date, updated_at
           )
           VALUES (?, ?, 'routine', ?, ?, ?, ?, ?, NULL, NULL, NULL, ?);`,
          generateId('ent'),
          entryDate,
          routine.id,
          routine.title,
          routine.periodOfDay,
          routine.goalId,
          initialStatus,
          nowIso,
        );
      }
    }

    // Rotinas deixadas pendentes antes de hoje passam automaticamente a "Não feita — sem motivo"
    await this.db.runAsync(
      `UPDATE daily_entries
       SET status = 'missed', updated_at = ?
       WHERE entry_date < ?
         AND entry_type = 'routine'
         AND status = 'pending';`,
      nowIso,
      todayDate,
    );
  }

  // Retorna atividades do dia (snapshots persistidos + pré-visualização em datas futuras)
  async getDayEntries(entryDate: string, todayDate: string): Promise<DailyEntryView[]> {
    await this.ensureDaySnapshots(entryDate, todayDate);

    const rows = await this.db.getAllAsync<RawEntryRow>(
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
         de.reason_note,
         de.carried_from_date,
         de.updated_at
       FROM daily_entries de
       LEFT JOIN goals g ON g.id = de.goal_id
       LEFT JOIN reason_categories rc ON rc.id = de.reason_id
       WHERE de.entry_date = ?
       ORDER BY de.entry_type ASC, de.updated_at ASC, de.id ASC;`,
      entryDate,
    );

    const persisted = rows.map(mapRawEntry);

    if (entryDate > todayDate) {
      const existingRoutineIds = new Set(
        persisted.map((e) => e.routineId).filter((id): id is string => Boolean(id)),
      );
      const goalsMap = new Map((await this.listActiveGoals()).map((g) => [g.id, g.title]));
      const activeRoutines = await this.listActiveRoutines();

      const previews: DailyEntryView[] = activeRoutines
        .filter(
          (routine) =>
            !existingRoutineIds.has(routine.id) && isRoutineScheduledForDate(routine, entryDate),
        )
        .map((routine) => ({
          id: `preview_${routine.id}_${entryDate}`,
          entryDate,
          entryType: 'routine',
          routineId: routine.id,
          title: routine.title,
          periodOfDay: routine.periodOfDay,
          goalId: routine.goalId,
          goalTitle: routine.goalId ? (goalsMap.get(routine.goalId) ?? null) : null,
          status: 'pending',
          reasonId: null,
          reasonName: null,
          reasonKind: null,
          reasonNote: null,
          carriedFromDate: null,
          updatedAt: routine.createdAt,
          isVirtualPreview: true,
        }));

      return [...persisted, ...previews];
    }

    return persisted;
  }

  // Alterna atividade entre Concluída e Pendente em 1 toque (limpa motivo anterior)
  async toggleComplete(entry: DailyEntryView): Promise<void> {
    const entryId = await this.ensurePersistedEntryId(entry);
    const nextStatus: DailyEntryStatus = entry.status === 'done' ? 'pending' : 'done';
    const nowIso = new Date().toISOString();

    await this.db.runAsync(
      `UPDATE daily_entries
       SET status = ?, reason_id = NULL, reason_note = NULL, updated_at = ?
       WHERE id = ?;`,
      nextStatus,
      nowIso,
      entryId,
    );
  }

  // Marca atividade como Pulada ou Não feita vinculando 1 motivo e observação curta opcional
  async markEntryWithReason(input: {
    entry: DailyEntryView;
    status: 'skipped' | 'missed';
    reasonId: string;
    reasonNote?: string | null;
  }): Promise<void> {
    const entryId = await this.ensurePersistedEntryId(input.entry);
    const trimmedNote = input.reasonNote?.trim() ? input.reasonNote.trim() : null;
    const nowIso = new Date().toISOString();

    await this.db.runAsync(
      `UPDATE daily_entries
       SET status = ?, reason_id = ?, reason_note = ?, updated_at = ?
       WHERE id = ?;`,
      input.status,
      input.reasonId,
      trimmedNote,
      nowIso,
      entryId,
    );
  }

  // Cria tarefa pontual vinculada apenas à data selecionada
  async createOneOffTask(input: {
    entryDate: string;
    title: string;
    periodOfDay: PeriodOfDay;
    goalId?: string | null;
    carriedFromDate?: string | null;
  }): Promise<string> {
    const id = generateId('ent');
    const nowIso = new Date().toISOString();

    await this.db.runAsync(
      `INSERT INTO daily_entries (
         id, entry_date, entry_type, routine_id, title_snapshot,
         period_of_day, goal_id, status, reason_id, reason_note,
         carried_from_date, updated_at
       )
       VALUES (?, ?, 'one_off', NULL, ?, ?, ?, 'pending', NULL, NULL, ?, ?);`,
      id,
      input.entryDate,
      input.title.trim(),
      input.periodOfDay,
      input.goalId ?? null,
      input.carriedFromDate ?? null,
      nowIso,
    );

    return id;
  }

  // Atualiza título, período e meta de uma tarefa pontual
  async updateEntry(input: {
    entryId: string;
    title: string;
    periodOfDay: PeriodOfDay;
    goalId: string | null;
  }): Promise<void> {
    await this.db.runAsync(
      `UPDATE daily_entries
       SET title_snapshot = ?, period_of_day = ?, goal_id = ?, updated_at = ?
       WHERE id = ?;`,
      input.title.trim(),
      input.periodOfDay,
      input.goalId,
      new Date().toISOString(),
      input.entryId,
    );
  }

  // Exclui apenas tarefas pontuais (rotinas fixas preservam integridade histórica)
  async deleteOneOffEntry(entryId: string): Promise<void> {
    await this.db.runAsync(
      `DELETE FROM daily_entries WHERE id = ? AND entry_type = 'one_off';`,
      entryId,
    );
  }

  // Consolida rotinas sem motivo + tarefas pontuais não concluídas de ontem
  async getYesterdayPending(todayDate: string): Promise<YesterdayPendingSummary> {
    const yesterdayDate = addDays(todayDate, -1);
    const yesterdayEntries = await this.getDayEntries(yesterdayDate, todayDate);
    return classifyYesterdayPending(yesterdayDate, yesterdayEntries);
  }

  // Traz pontual de ontem para hoje mantendo o registro original como não feito para relatórios
  async bringOneOffToToday(entry: DailyEntryView, todayDate: string): Promise<string> {
    const newId = await this.createOneOffTask({
      entryDate: todayDate,
      title: entry.title,
      periodOfDay: entry.periodOfDay,
      goalId: entry.goalId,
      carriedFromDate: entry.entryDate,
    });

    await this.db.runAsync(
      `UPDATE daily_entries
       SET status = 'missed', reason_note = ?, updated_at = ?
       WHERE id = ?;`,
      INTERNAL_NOTE_CARRIED,
      new Date().toISOString(),
      entry.id,
    );

    return newId;
  }

  // Descarta pendência pontual de ontem mantendo o histórico nos relatórios
  async dismissYesterdayOneOff(entryId: string): Promise<void> {
    await this.db.runAsync(
      `UPDATE daily_entries
       SET status = 'missed', reason_note = ?, updated_at = ?
       WHERE id = ?;`,
      INTERNAL_NOTE_DISMISSED,
      new Date().toISOString(),
      entryId,
    );
  }

  // Lista categorias de motivo ativas para o Bottom Sheet Registrar Motivo
  async listActiveReasons(): Promise<ReasonCategory[]> {
    const rows = await this.db.getAllAsync<RawReasonRow>(
      `SELECT id, name, kind, is_default, is_archived
       FROM reason_categories
       WHERE is_archived = 0
       ORDER BY is_default DESC, rowid ASC;`,
    );

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      kind: row.kind,
      isDefault: row.is_default === 1,
      isArchived: row.is_archived === 1,
    }));
  }

  // Lista metas SMART em andamento ("active") para vínculo opcional
  async listActiveGoals(): Promise<GoalOption[]> {
    return this.db.getAllAsync<GoalOption>(
      `SELECT id, title
       FROM goals
       WHERE status = 'active'
       ORDER BY deadline ASC, created_at ASC;`,
    );
  }

  // Calcula marcadores discretos (com registros / com pendências) para o modal de calendário
  async getMonthMarkers(
    year: number,
    monthIndexZeroBased: number,
  ): Promise<Record<string, CalendarDayMarker>> {
    const { startDate, endDate } = getMonthDateRange(year, monthIndexZeroBased);
    const rows = await this.db.getAllAsync<{
      entry_date: string;
      total_count: number;
      missing_reason_count: number;
    }>(
      `SELECT
         entry_date,
         COUNT(*) AS total_count,
         SUM(
           CASE
             WHEN status = 'missed' AND reason_id IS NULL
                  AND (reason_note IS NULL OR (reason_note != ? AND reason_note != ?))
             THEN 1 ELSE 0
           END
         ) AS missing_reason_count
       FROM daily_entries
       WHERE entry_date >= ? AND entry_date <= ?
       GROUP BY entry_date;`,
      INTERNAL_NOTE_CARRIED,
      INTERNAL_NOTE_DISMISSED,
      startDate,
      endDate,
    );

    const markers: Record<string, CalendarDayMarker> = {};
    for (const row of rows) {
      if (row.missing_reason_count > 0) {
        markers[row.entry_date] = 'pending';
      } else if (row.total_count > 0) {
        markers[row.entry_date] = 'done';
      }
    }
    return markers;
  }

  // Materializa pré-visualização futura em registro real quando o usuário interage com ela
  private async ensurePersistedEntryId(entry: DailyEntryView): Promise<string> {
    if (!entry.isVirtualPreview) {
      return entry.id;
    }

    const id = generateId('ent');
    const nowIso = new Date().toISOString();
    await this.db.runAsync(
      `INSERT OR IGNORE INTO daily_entries (
         id, entry_date, entry_type, routine_id, title_snapshot,
         period_of_day, goal_id, status, reason_id, reason_note,
         carried_from_date, updated_at
       )
       VALUES (?, ?, 'routine', ?, ?, ?, ?, 'pending', NULL, NULL, NULL, ?);`,
      id,
      entry.entryDate,
      entry.routineId,
      entry.title,
      entry.periodOfDay,
      entry.goalId,
      nowIso,
    );

    const existing = await this.db.getFirstAsync<{ id: string }>(
      `SELECT id FROM daily_entries WHERE routine_id = ? AND entry_date = ?;`,
      entry.routineId,
      entry.entryDate,
    );
    return existing?.id ?? id;
  }
}
