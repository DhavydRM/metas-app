import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it } from 'vitest';
import { runMigrations } from '@/db/migrations';
import { SqlBindValue, SqlDatabase } from '@/db/types';
import { DEFAULT_REPORT_FILTERS } from '@/features/relatorios/constants';
import { buildReportSummary, getPeriodRange } from '@/features/relatorios/logic';
import {
  fetchDayEntries,
  loadReportDataset,
} from '@/features/relatorios/repository';

// Adaptador SQLite em memória (node:sqlite) espelhado da suíte de Metas
function createTestDatabase(): SqlDatabase {
  const sqlite = new DatabaseSync(':memory:');

  return {
    async execAsync(source: string) {
      sqlite.exec(source);
    },
    async runAsync(source: string, ...params: SqlBindValue[]) {
      const stmt = sqlite.prepare(source);
      const result = stmt.run(...params);
      return { changes: Number(result.changes ?? 0) };
    },
    async getFirstAsync<T>(source: string, ...params: SqlBindValue[]) {
      const stmt = sqlite.prepare(source);
      const row = stmt.get(...params) as T | undefined;
      return row ?? null;
    },
    async getAllAsync<T>(source: string, ...params: SqlBindValue[]) {
      const stmt = sqlite.prepare(source);
      return stmt.all(...params) as T[];
    },
    async withTransactionAsync(task: () => Promise<void>) {
      sqlite.exec('BEGIN IMMEDIATE');
      try {
        await task();
        sqlite.exec('COMMIT');
      } catch (err) {
        sqlite.exec('ROLLBACK');
        throw err;
      }
    },
  };
}

describe('Repositório SQLite — Relatórios Locais', () => {
  let db: SqlDatabase;

  beforeEach(async () => {
    db = createTestDatabase();
    await runMigrations(db);
  });

  it('agrega daily_entries com motivos, rotinas e avanço de submetas SMART no intervalo', async () => {
    await db.runAsync(
      `INSERT INTO goals (id, year, title, deadline, category, status, created_at)
       VALUES ('g_ingles', 2027, 'Inglês B2', '2027-12-20', 'Estudos', 'active', '2026-11-01T10:00:00.000Z')`,
    );
    await db.runAsync(
      `INSERT INTO subgoals (id, goal_id, title, position, is_completed, completed_at)
       VALUES
         ('s1', 'g_ingles', 'Módulo B1', 0, 1, '2027-01-12T15:00:00.000Z'),
         ('s2', 'g_ingles', 'Simulado 1', 1, 0, NULL)`,
    );
    await db.runAsync(
      `INSERT INTO routines (id, title, days_of_week_json, period_of_day, goal_id, is_archived, created_at)
       VALUES ('r_ingles', 'Praticar 30 min de inglês', '[1,2,3,4,5]', 'morning', 'g_ingles', 0, '2027-01-01T08:00:00.000Z')`,
    );

    // Registros em Janeiro 2027 e um registro em Dezembro 2026 (mês anterior)
    await db.runAsync(
      `INSERT INTO daily_entries
         (id, entry_date, entry_type, routine_id, title_snapshot, period_of_day, goal_id, status, reason_id, updated_at)
       VALUES
         ('de1', '2027-01-18', 'routine', 'r_ingles', 'Praticar 30 min de inglês', 'morning', 'g_ingles', 'done', NULL, '2027-01-18T09:00:00.000Z'),
         ('de2', '2027-01-18', 'one_off', NULL, 'Varrer a casa', 'afternoon', NULL, 'missed', 'reason_cansaco', '2027-01-18T19:00:00.000Z'),
         ('de3', '2027-01-19', 'routine', 'r_ingles', 'Praticar 30 min de inglês', 'morning', 'g_ingles', 'skipped', 'reason_viagem', '2027-01-19T09:00:00.000Z'),
         ('de_prev', '2026-12-20', 'routine', 'r_ingles', 'Praticar 30 min de inglês', 'morning', 'g_ingles', 'done', NULL, '2026-12-20T09:00:00.000Z')`,
    );

    const anchor = new Date(2027, 0, 20, 12, 0, 0);
    const range = getPeriodRange('month', anchor, anchor);
    const dataset = await loadReportDataset(db, range);

    expect(dataset.entries).toHaveLength(3);
    expect(dataset.previousEntries).toHaveLength(1);
    expect(dataset.goals).toHaveLength(1);
    expect(dataset.goals[0].completedInPeriod).toBe(1);
    expect(dataset.goals[0].totalSubgoals).toBe(2);
    expect(dataset.goals[0].linkedRoutinesCount).toBe(1);
    expect(dataset.filterGoalOptions).toEqual([{ id: 'g_ingles', title: 'Inglês B2' }]);

    const summary = buildReportSummary({
      period: 'month',
      range,
      entries: dataset.entries,
      previousEntries: dataset.previousEntries,
      goals: dataset.goals,
      filters: DEFAULT_REPORT_FILTERS,
      todayDate: anchor,
    });

    expect(summary.completedCount).toBe(1);
    expect(summary.skippedCount).toBe(1);
    expect(summary.missedCount).toBe(1);
    expect(summary.subgoalsCompletedInPeriod).toBe(1);
    expect(summary.reasonBreakdown.frictionCount).toBe(1);
    expect(summary.reasonBreakdown.exceptionCount).toBe(1);

    const day18 = await fetchDayEntries(db, '2027-01-18');
    expect(day18).toHaveLength(2);
    expect(day18[0].goalTitle).toBe('Inglês B2');
    expect(day18[1].reasonName).toBe('Cansaço / Sem energia');
    expect(day18[1].reasonKind).toBe('friction');
  });

  it('consolida visão anual em 12 meses, exclui metas arquivadas e detecta meta parada há 30+ dias', async () => {
    await db.runAsync(
      `INSERT INTO goals (id, year, title, deadline, category, status, created_at)
       VALUES
         ('g_ativa', 2026, 'Reserva de emergência', '2026-12-31', 'Finanças', 'active', '2026-01-05T10:00:00.000Z'),
         ('g_arq', 2026, 'Meta arquivada', '2026-12-31', 'Pessoal', 'archived', '2026-01-05T10:00:00.000Z')`,
    );
    await db.runAsync(
      `INSERT INTO subgoals (id, goal_id, title, position, is_completed, completed_at)
       VALUES
         ('s_old', 'g_ativa', 'Primeiro aporte', 0, 1, '2026-03-10T10:00:00.000Z'),
         ('s_pend', 'g_ativa', 'Segundo aporte', 1, 0, NULL)`,
    );
    await db.runAsync(
      `INSERT INTO daily_entries
         (id, entry_date, entry_type, routine_id, title_snapshot, period_of_day, goal_id, status, reason_id, updated_at)
       VALUES
         ('y1', '2026-03-10', 'routine', NULL, 'Revisar gastos', 'night', 'g_ativa', 'done', NULL, '2026-03-10T20:00:00.000Z'),
         ('y2', '2026-10-15', 'routine', NULL, 'Revisar gastos', 'night', 'g_ativa', 'done', NULL, '2026-10-15T20:00:00.000Z'),
         ('y3', '2026-07-12', 'routine', NULL, 'Revisar gastos', 'night', 'g_ativa', 'missed', 'reason_cansaco', '2026-07-12T22:00:00.000Z')`,
    );

    const anchor2026 = new Date(2026, 5, 1, 12, 0, 0);
    const today2027 = new Date(2027, 0, 20, 12, 0, 0);
    const range = getPeriodRange('year', anchor2026, today2027);
    const dataset = await loadReportDataset(db, range);

    // Meta arquivada não aparece nas opções de filtro nem nos objetivos do relatório
    expect(dataset.goals.map((g) => g.id)).toEqual(['g_ativa']);
    expect(dataset.filterGoalOptions.map((g) => g.id)).toEqual(['g_ativa']);

    const summary = buildReportSummary({
      period: 'year',
      range,
      entries: dataset.entries,
      previousEntries: dataset.previousEntries,
      goals: dataset.goals,
      filters: DEFAULT_REPORT_FILTERS,
      todayDate: today2027,
    });

    expect(summary.evolutionPoints).toHaveLength(12);
    expect(summary.evolutionPoints[2].rate).toBe(100); // Março
    expect(summary.evolutionPoints[6].rate).toBe(0); // Julho
    expect(summary.evolutionPoints[9].rate).toBe(100); // Outubro
    expect(summary.insights.some((i) => i.badge === 'Meta parada há 30+ dias')).toBe(true);
  });
});
