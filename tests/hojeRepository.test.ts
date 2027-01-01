import { DatabaseSync } from 'node:sqlite';
import { beforeEach, describe, expect, it } from 'vitest';
import { runMigrations } from '@/db/migrations';
import { SqlBindValue, SqlDatabase } from '@/db/types';
import { HojeRepository } from '@/features/hoje/repository';
import { createGoal } from '@/features/metas/repository';

// Adaptador em memória baseado em node:sqlite (SQLite real) compatível com SqlDatabase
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

describe('Repositório SQLite — Jornada Hoje', () => {
  let db: SqlDatabase;
  let repo: HojeRepository;

  beforeEach(async () => {
    db = createTestDatabase();
    await runMigrations(db);
    repo = new HojeRepository(db);
  });

  it('inicia sem rotinas ativas, lê os 7 motivos padrão e lista metas SMART ativas para vínculo', async () => {
    expect(await repo.hasAnyActiveRoutines()).toBe(false);

    const reasons = await repo.listActiveReasons();
    expect(reasons).toHaveLength(7);

    // Verifica integração real com o módulo de Metas SMART já mesclado na main
    await createGoal(
      db,
      {
        title: 'Inglês B2',
        description: null,
        achievableNote: null,
        relevantNote: null,
        deadline: '2027-12-20',
        category: 'Estudos',
        subgoals: [],
        routines: [],
      },
      new Date('2027-01-01T10:00:00.000Z'),
    );

    const goals = await repo.listActiveGoals();
    expect(goals).toHaveLength(1);
    expect(goals[0].title).toBe('Inglês B2');
  });

  it('gera snapshots diários, permite concluir e preserva histórico ao arquivar rotina', async () => {
    const routine = await repo.createRoutine({
      title: 'Beber 500ml de água ao acordar',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      periodOfDay: 'morning',
      createdAt: '2026-12-30T08:00:00.000Z',
    });

    expect(await repo.hasAnyActiveRoutines()).toBe(true);

    const todayEntries = await repo.getDayEntries('2027-01-01', '2027-01-01');
    expect(todayEntries).toHaveLength(1);

    await repo.toggleComplete(todayEntries[0]);
    const afterDone = await repo.getDayEntries('2027-01-01', '2027-01-01');
    expect(afterDone[0].status).toBe('done');

    await repo.archiveRoutine(routine.id);

    // Snapshot histórico de 2027-01-01 permanece intacto
    const afterArchive = await repo.getDayEntries('2027-01-01', '2027-01-01');
    expect(afterArchive).toHaveLength(1);
    expect(afterArchive[0].status).toBe('done');

    // Dias futuros não recebem mais a rotina arquivada
    const nextDay = await repo.getDayEntries('2027-01-02', '2027-01-02');
    expect(nextDay).toHaveLength(0);
  });

  it('aplica virada de dia em rotinas de ontem e conclui fluxo de pendências unificadas', async () => {
    await repo.createRoutine({
      title: 'Meditar 10 minutos',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      periodOfDay: 'morning',
      createdAt: '2026-12-30T08:00:00.000Z',
    });

    await repo.createOneOffTask({
      entryDate: '2026-12-31',
      title: 'Pagar conta de luz',
      periodOfDay: 'afternoon',
    });

    const pending = await repo.getYesterdayPending('2027-01-01');
    expect(pending.totalCount).toBe(2);
    expect(pending.routinesWithoutReason).toHaveLength(1);
    expect(pending.unfinishedOneOffs).toHaveLength(1);

    await repo.markEntryWithReason({
      entry: pending.routinesWithoutReason[0],
      status: 'missed',
      reasonId: 'reason_cansaco',
      reasonNote: 'Dormi tarde',
    });

    await repo.bringOneOffToToday(pending.unfinishedOneOffs[0], '2027-01-01');

    const pendingAfter = await repo.getYesterdayPending('2027-01-01');
    expect(pendingAfter.totalCount).toBe(0);

    const todayEntries = await repo.getDayEntries('2027-01-01', '2027-01-01');
    const carried = todayEntries.find((e) => e.title === 'Pagar conta de luz');
    expect(carried?.entryType).toBe('one_off');
    expect(carried?.carriedFromDate).toBe('2026-12-31');

    const yesterdayEntries = await repo.getDayEntries('2026-12-31', '2027-01-01');
    const originalOneOff = yesterdayEntries.find((e) => e.title === 'Pagar conta de luz');
    expect(originalOneOff?.status).toBe('missed');
  });

  it('gera marcadores mensais e mantém pré-visualização limpa em datas futuras', async () => {
    await repo.createRoutine({
      title: 'Corrida 5km',
      daysOfWeek: [0, 1, 2, 3, 4, 5, 6],
      periodOfDay: 'afternoon',
      createdAt: '2026-12-30T08:00:00.000Z',
    });

    await repo.getYesterdayPending('2027-01-01');
    const markers = await repo.getMonthMarkers(2027, 0);
    expect(markers['2026-12-31']).toBe('pending');

    const tomorrowEntries = await repo.getDayEntries('2027-01-02', '2027-01-01');
    expect(tomorrowEntries).toHaveLength(1);
    expect(tomorrowEntries[0].isVirtualPreview).toBe(true);

    const countRow = await db.getFirstAsync<{ total: number }>(
      `SELECT COUNT(*) AS total FROM daily_entries WHERE entry_date = '2027-01-02';`,
    );
    expect(countRow?.total).toBe(0);
  });
});
