import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it } from 'vitest';
import { runMigrations } from '@/db/migrations';
import { SqlBindValue, SqlDatabase } from '@/db/types';
import {
  addSubgoal,
  createGoal,
  deleteGoal,
  deleteSubgoal,
  getGoalWithDetails,
  listGoalsWithDetails,
  persistSubgoalOrder,
  toggleSubgoalCompletion,
  updateGoal,
  updateGoalStatus,
  updateSubgoal,
} from '@/features/metas/repository';

// Adaptador em memória baseado em node:sqlite (SQLite real) para validar SQL,
// chaves estrangeiras, transações e preservação de histórico diário.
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

describe('Repositório SQLite — Metas SMART', () => {
  let db: SqlDatabase;

  beforeEach(async () => {
    db = createTestDatabase();
    await runMigrations(db);
  });

  it('executa migrações de forma idempotente e popula as 7 categorias padrão de motivos', async () => {
    await runMigrations(db);

    const reasons = await db.getAllAsync<{ id: string; kind: string }>(
      'SELECT id, kind FROM reason_categories',
    );
    expect(reasons).toHaveLength(7);
    expect(reasons.filter((r) => r.kind === 'exception')).toHaveLength(3);
    expect(reasons.filter((r) => r.kind === 'friction')).toHaveLength(4);
  });

  it('permite criar meta sem submetas atribuindo o ano atual automaticamente', async () => {
    const fixedDate = new Date('2027-02-10T12:00:00.000Z');
    const goalId = await createGoal(
      db,
      {
        title: 'Montar reserva de emergência',
        description: null,
        achievableNote: null,
        relevantNote: 'Segurança financeira',
        deadline: '2028-11-30',
        category: 'Finanças',
        subgoals: [],
        routines: [],
      },
      fixedDate,
    );

    const goal = await getGoalWithDetails(db, goalId);
    expect(goal).not.toBeNull();
    expect(goal?.year).toBe(2027);
    expect(goal?.deadline).toBe('2028-11-30');
    expect(goal?.subgoals).toHaveLength(0);
    expect(goal?.progress).toEqual({ completed: 0, total: 0, percentage: 0 });
  });

  it('cria meta com submetas e rotinas vinculadas automaticamente pelo bloco Alcançável', async () => {
    const goalId = await createGoal(db, {
      title: 'Alcançar fluência B2 em inglês',
      description: 'Leitura e conversação profissional',
      achievableNote: 'Praticar 30 min 3x por semana',
      relevantNote: 'Carreira internacional',
      deadline: '2027-12-20',
      category: 'Estudos',
      subgoals: [
        { title: 'Concluir módulo B1', deadline: '2027-06-30' },
        { title: 'Fazer 3 simulados B2', deadline: '2027-10-30' },
      ],
      routines: [
        {
          title: 'Praticar 30 min de inglês',
          daysOfWeek: [1, 3, 5],
          periodOfDay: 'morning',
        },
      ],
    });

    const goal = await getGoalWithDetails(db, goalId);
    expect(goal?.subgoals.map((s) => s.title)).toEqual([
      'Concluir módulo B1',
      'Fazer 3 simulados B2',
    ]);
    expect(goal?.linkedRoutines).toHaveLength(1);
    expect(goal?.linkedRoutines[0].title).toBe('Praticar 30 min de inglês');
    expect(goal?.linkedRoutines[0].goalId).toBe(goalId);
    expect(goal?.linkedRoutines[0].daysOfWeek).toEqual([1, 3, 5]);
  });

  it('gerencia ciclo completo de submetas: check, edição, adição, reordenação e exclusão', async () => {
    const goalId = await createGoal(db, {
      title: 'Correr meia maratona',
      description: null,
      achievableNote: null,
      relevantNote: null,
      deadline: '2027-10-15',
      category: 'Saúde',
      subgoals: [{ title: 'Correr 5km', deadline: null }],
      routines: [],
    });

    const sub2Id = await addSubgoal(db, goalId, {
      title: 'Correr 10km',
      deadline: '2027-07-01',
    });

    let goal = await getGoalWithDetails(db, goalId);
    const sub1Id = goal!.subgoals[0].id;

    await toggleSubgoalCompletion(db, sub1Id, true);
    await updateSubgoal(db, sub2Id, { title: 'Correr 12km', deadline: '2027-07-15' });
    await persistSubgoalOrder(db, goalId, [sub2Id, sub1Id]);

    goal = await getGoalWithDetails(db, goalId);
    expect(goal?.subgoals.map((s) => s.title)).toEqual(['Correr 12km', 'Correr 5km']);
    expect(goal?.progress).toEqual({ completed: 1, total: 2, percentage: 50 });

    await deleteSubgoal(db, sub2Id);
    goal = await getGoalWithDetails(db, goalId);
    expect(goal?.progress).toEqual({ completed: 1, total: 1, percentage: 100 });
  });

  it('atualiza meta preservando conclusão das submetas mantidas e desvinculando rotinas removidas', async () => {
    const goalId = await createGoal(db, {
      title: 'Meta original',
      description: null,
      achievableNote: null,
      relevantNote: null,
      deadline: '2027-12-20',
      category: 'Trabalho',
      subgoals: [{ title: 'Marco 1', deadline: null }],
      routines: [
        { title: 'Rotina A', daysOfWeek: [1, 2, 3, 4, 5], periodOfDay: 'morning' },
      ],
    });

    const before = await getGoalWithDetails(db, goalId);
    const subId = before!.subgoals[0].id;
    const routineId = before!.linkedRoutines[0].id;
    await toggleSubgoalCompletion(db, subId, true);

    await updateGoal(db, goalId, {
      title: 'Meta atualizada',
      description: 'Nova descrição',
      achievableNote: 'Plano revisado',
      relevantNote: null,
      deadline: '2028-03-01',
      category: 'Estudos',
      subgoals: [{ id: subId, title: 'Marco 1 editado', deadline: null }],
      routines: [],
    });

    const after = await getGoalWithDetails(db, goalId);
    expect(after?.title).toBe('Meta atualizada');
    expect(after?.subgoals[0].isCompleted).toBe(true);
    expect(after?.linkedRoutines).toHaveLength(0);

    // Rotina removida do vínculo continua existindo no banco (apenas desvinculada)
    const unlinkedRoutine = await db.getFirstAsync<{ id: string; goal_id: string | null }>(
      'SELECT id, goal_id FROM routines WHERE id = ?',
      routineId,
    );
    expect(unlinkedRoutine).toEqual({ id: routineId, goal_id: null });
  });

  it('exclui meta e submetas permanentemente sem apagar rotinas nem histórico diário', async () => {
    const goalId = await createGoal(db, {
      title: 'Meta a excluir',
      description: null,
      achievableNote: null,
      relevantNote: null,
      deadline: '2027-12-20',
      category: 'Pessoal',
      subgoals: [
        { title: 'Submeta 1', deadline: null },
        { title: 'Submeta 2', deadline: null },
      ],
      routines: [
        { title: 'Estudar 30 min', daysOfWeek: [1, 3, 5], periodOfDay: 'night' },
      ],
    });

    const loaded = await getGoalWithDetails(db, goalId);
    const routineId = loaded!.linkedRoutines[0].id;

    // Simula histórico diário registrado para esta rotina e meta
    await db.runAsync(
      `INSERT INTO daily_entries (
        id, entry_date, entry_type, routine_id, title_snapshot, period_of_day, goal_id, status, updated_at
      ) VALUES (?, ?, 'routine', ?, ?, 'night', ?, 'done', ?)`,
      'entry_1',
      '2027-01-15',
      routineId,
      'Estudar 30 min',
      goalId,
      '2027-01-15T21:00:00.000Z',
    );

    await deleteGoal(db, goalId);

    expect(await getGoalWithDetails(db, goalId)).toBeNull();
    expect(await listGoalsWithDetails(db)).toHaveLength(0);

    const remainingSubgoals = await db.getAllAsync<{ id: string }>(
      'SELECT id FROM subgoals WHERE goal_id = ?',
      goalId,
    );
    expect(remainingSubgoals).toHaveLength(0);

    const preservedRoutine = await db.getFirstAsync<{ id: string; goal_id: string | null }>(
      'SELECT id, goal_id FROM routines WHERE id = ?',
      routineId,
    );
    expect(preservedRoutine).toEqual({ id: routineId, goal_id: null });

    const preservedEntry = await db.getFirstAsync<{
      id: string;
      status: string;
      goal_id: string | null;
    }>('SELECT id, status, goal_id FROM daily_entries WHERE id = ?', 'entry_1');
    expect(preservedEntry).toEqual({
      id: 'entry_1',
      status: 'done',
      goal_id: null,
    });
  });

  it('alterna status da meta entre ativa, concluída e arquivada', async () => {
    const goalId = await createGoal(db, {
      title: 'Ler 10 livros',
      description: null,
      achievableNote: null,
      relevantNote: null,
      deadline: '2027-12-31',
      category: 'Pessoal',
      subgoals: [],
      routines: [],
    });

    await updateGoalStatus(db, goalId, 'completed');
    expect((await getGoalWithDetails(db, goalId))?.status).toBe('completed');

    await updateGoalStatus(db, goalId, 'archived');
    expect((await getGoalWithDetails(db, goalId))?.status).toBe('archived');

    await updateGoalStatus(db, goalId, 'active');
    expect((await getGoalWithDetails(db, goalId))?.status).toBe('active');
  });
});
