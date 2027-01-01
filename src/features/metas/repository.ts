import { SqlDatabase } from '@/db/types';
import { calculateGoalProgress } from './logic';
import {
  Goal,
  GoalCategory,
  GoalStatus,
  GoalWithDetails,
  LinkedRoutine,
  PeriodOfDay,
  SaveGoalInput,
  Subgoal,
} from './types';

interface GoalRow {
  id: string;
  year: number;
  title: string;
  description: string | null;
  achievable_note: string | null;
  relevant_note: string | null;
  deadline: string;
  category: string | null;
  status: string;
  created_at: string;
}

interface SubgoalRow {
  id: string;
  goal_id: string;
  title: string;
  deadline: string | null;
  position: number;
  is_completed: number;
  completed_at: string | null;
}

interface RoutineRow {
  id: string;
  title: string;
  days_of_week_json: string;
  period_of_day: string;
  goal_id: string | null;
  is_archived: number;
  created_at: string;
}

// Gera identificador único offline sem depender de módulo nativo de crypto
function generateId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${random}`;
}

function mapGoalRow(row: GoalRow): Goal {
  return {
    id: row.id,
    year: row.year,
    title: row.title,
    description: row.description,
    achievableNote: row.achievable_note,
    relevantNote: row.relevant_note,
    deadline: row.deadline,
    category: (row.category as GoalCategory | null) ?? null,
    status: row.status as GoalStatus,
    createdAt: row.created_at,
  };
}

function mapSubgoalRow(row: SubgoalRow): Subgoal {
  return {
    id: row.id,
    goalId: row.goal_id,
    title: row.title,
    deadline: row.deadline,
    position: row.position,
    isCompleted: row.is_completed === 1,
    completedAt: row.completed_at,
  };
}

function mapRoutineRow(row: RoutineRow): LinkedRoutine {
  let daysOfWeek: number[] = [0, 1, 2, 3, 4, 5, 6];
  try {
    const parsed = JSON.parse(row.days_of_week_json);
    if (Array.isArray(parsed)) {
      daysOfWeek = parsed.filter((n): n is number => typeof n === 'number');
    }
  } catch {
    daysOfWeek = [0, 1, 2, 3, 4, 5, 6];
  }

  return {
    id: row.id,
    title: row.title,
    daysOfWeek,
    periodOfDay: (row.period_of_day as PeriodOfDay) || 'anytime',
    goalId: row.goal_id,
    isArchived: row.is_archived === 1,
    createdAt: row.created_at,
  };
}

// Lista todas as metas com suas submetas, rotinas vinculadas ativas e progresso calculado
export async function listGoalsWithDetails(
  db: SqlDatabase,
): Promise<GoalWithDetails[]> {
  const [goalRows, subgoalRows, routineRows] = await Promise.all([
    db.getAllAsync<GoalRow>(
      'SELECT * FROM goals ORDER BY deadline ASC, created_at DESC',
    ),
    db.getAllAsync<SubgoalRow>(
      'SELECT * FROM subgoals ORDER BY position ASC, id ASC',
    ),
    db.getAllAsync<RoutineRow>(
      'SELECT * FROM routines WHERE goal_id IS NOT NULL AND is_archived = 0 ORDER BY created_at ASC',
    ),
  ]);

  const subgoalsByGoal = new Map<string, Subgoal[]>();
  for (const row of subgoalRows) {
    const list = subgoalsByGoal.get(row.goal_id) ?? [];
    list.push(mapSubgoalRow(row));
    subgoalsByGoal.set(row.goal_id, list);
  }

  const routinesByGoal = new Map<string, LinkedRoutine[]>();
  for (const row of routineRows) {
    if (!row.goal_id) continue;
    const list = routinesByGoal.get(row.goal_id) ?? [];
    list.push(mapRoutineRow(row));
    routinesByGoal.set(row.goal_id, list);
  }

  return goalRows.map((row) => {
    const goal = mapGoalRow(row);
    const subgoals = subgoalsByGoal.get(goal.id) ?? [];
    const linkedRoutines = routinesByGoal.get(goal.id) ?? [];
    return {
      ...goal,
      subgoals,
      linkedRoutines,
      progress: calculateGoalProgress(subgoals),
    };
  });
}

// Busca uma meta específica com todos os seus vínculos
export async function getGoalWithDetails(
  db: SqlDatabase,
  goalId: string,
): Promise<GoalWithDetails | null> {
  const row = await db.getFirstAsync<GoalRow>(
    'SELECT * FROM goals WHERE id = ?',
    goalId,
  );
  if (!row) return null;

  const [subgoalRows, routineRows] = await Promise.all([
    db.getAllAsync<SubgoalRow>(
      'SELECT * FROM subgoals WHERE goal_id = ? ORDER BY position ASC, id ASC',
      goalId,
    ),
    db.getAllAsync<RoutineRow>(
      'SELECT * FROM routines WHERE goal_id = ? AND is_archived = 0 ORDER BY created_at ASC',
      goalId,
    ),
  ]);

  const subgoals = subgoalRows.map(mapSubgoalRow);
  const linkedRoutines = routineRows.map(mapRoutineRow);

  return {
    ...mapGoalRow(row),
    subgoals,
    linkedRoutines,
    progress: calculateGoalProgress(subgoals),
  };
}

// Cria uma meta SMART já no ano atual, salvando submetas opcionais e rotinas vinculadas na mesma transação
export async function createGoal(
  db: SqlDatabase,
  input: SaveGoalInput,
  now = new Date(),
): Promise<string> {
  const goalId = generateId('goal');
  const createdAt = now.toISOString();
  const currentYear = now.getFullYear();

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO goals (
        id, year, title, description, achievable_note, relevant_note, deadline, category, status, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?)`,
      goalId,
      currentYear,
      input.title.trim(),
      input.description?.trim() || null,
      input.achievableNote?.trim() || null,
      input.relevantNote?.trim() || null,
      input.deadline,
      input.category,
      createdAt,
    );

    for (let index = 0; index < input.subgoals.length; index++) {
      const subgoal = input.subgoals[index];
      const title = subgoal.title.trim();
      if (!title) continue;

      await db.runAsync(
        `INSERT INTO subgoals (id, goal_id, title, deadline, position, is_completed, completed_at)
         VALUES (?, ?, ?, ?, ?, 0, NULL)`,
        generateId('sub'),
        goalId,
        title,
        subgoal.deadline || null,
        index,
      );
    }

    for (const routine of input.routines) {
      const title = routine.title.trim();
      if (!title) continue;

      const days =
        routine.daysOfWeek.length > 0 ? routine.daysOfWeek : [0, 1, 2, 3, 4, 5, 6];

      await db.runAsync(
        `INSERT INTO routines (id, title, days_of_week_json, period_of_day, goal_id, is_archived, created_at)
         VALUES (?, ?, ?, ?, ?, 0, ?)`,
        generateId('rtn'),
        title,
        JSON.stringify(days),
        routine.periodOfDay,
        goalId,
        createdAt,
      );
    }
  });

  return goalId;
}

// Atualiza a meta SMART preservando o status de conclusão das submetas mantidas
// e sincronizando rotinas vinculadas (desvincula removidas sem apagar histórico)
export async function updateGoal(
  db: SqlDatabase,
  goalId: string,
  input: SaveGoalInput,
  now = new Date(),
): Promise<void> {
  const createdAt = now.toISOString();

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE goals
       SET title = ?, description = ?, achievable_note = ?, relevant_note = ?, deadline = ?, category = ?
       WHERE id = ?`,
      input.title.trim(),
      input.description?.trim() || null,
      input.achievableNote?.trim() || null,
      input.relevantNote?.trim() || null,
      input.deadline,
      input.category,
      goalId,
    );

    // Sincroniza submetas mantendo progresso das que já existiam
    const existingSubgoals = await db.getAllAsync<{ id: string }>(
      'SELECT id FROM subgoals WHERE goal_id = ?',
      goalId,
    );
    const keptSubgoalIds = new Set(
      input.subgoals.map((s) => s.id).filter((id): id is string => Boolean(id)),
    );

    for (const existing of existingSubgoals) {
      if (!keptSubgoalIds.has(existing.id)) {
        await db.runAsync('DELETE FROM subgoals WHERE id = ?', existing.id);
      }
    }

    for (let index = 0; index < input.subgoals.length; index++) {
      const subgoal = input.subgoals[index];
      const title = subgoal.title.trim();
      if (!title) continue;

      if (subgoal.id && keptSubgoalIds.has(subgoal.id)) {
        await db.runAsync(
          'UPDATE subgoals SET title = ?, deadline = ?, position = ? WHERE id = ? AND goal_id = ?',
          title,
          subgoal.deadline || null,
          index,
          subgoal.id,
          goalId,
        );
      } else {
        await db.runAsync(
          `INSERT INTO subgoals (id, goal_id, title, deadline, position, is_completed, completed_at)
           VALUES (?, ?, ?, ?, ?, 0, NULL)`,
          generateId('sub'),
          goalId,
          title,
          subgoal.deadline || null,
          index,
        );
      }
    }

    // Sincroniza rotinas vinculadas: remover da lista apenas desvincula (goal_id = NULL)
    const existingRoutines = await db.getAllAsync<{ id: string }>(
      'SELECT id FROM routines WHERE goal_id = ? AND is_archived = 0',
      goalId,
    );
    const keptRoutineIds = new Set(
      input.routines.map((r) => r.id).filter((id): id is string => Boolean(id)),
    );

    for (const existing of existingRoutines) {
      if (!keptRoutineIds.has(existing.id)) {
        await db.runAsync(
          'UPDATE routines SET goal_id = NULL WHERE id = ?',
          existing.id,
        );
      }
    }

    for (const routine of input.routines) {
      const title = routine.title.trim();
      if (!title) continue;

      const days =
        routine.daysOfWeek.length > 0 ? routine.daysOfWeek : [0, 1, 2, 3, 4, 5, 6];

      if (routine.id && keptRoutineIds.has(routine.id)) {
        await db.runAsync(
          `UPDATE routines
           SET title = ?, days_of_week_json = ?, period_of_day = ?
           WHERE id = ?`,
          title,
          JSON.stringify(days),
          routine.periodOfDay,
          routine.id,
        );
      } else {
        await db.runAsync(
          `INSERT INTO routines (id, title, days_of_week_json, period_of_day, goal_id, is_archived, created_at)
           VALUES (?, ?, ?, ?, ?, 0, ?)`,
          generateId('rtn'),
          title,
          JSON.stringify(days),
          routine.periodOfDay,
          goalId,
          createdAt,
        );
      }
    }
  });
}

export async function updateGoalStatus(
  db: SqlDatabase,
  goalId: string,
  status: GoalStatus,
): Promise<void> {
  await db.runAsync('UPDATE goals SET status = ? WHERE id = ?', status, goalId);
}

// Exclusão segura: remove a meta e suas submetas permanentemente, mas apenas desvincula
// das rotinas e dos registros diários sem apagar nenhum histórico.
export async function deleteGoal(db: SqlDatabase, goalId: string): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE routines SET goal_id = NULL WHERE goal_id = ?', goalId);
    await db.runAsync('UPDATE daily_entries SET goal_id = NULL WHERE goal_id = ?', goalId);
    await db.runAsync('DELETE FROM subgoals WHERE goal_id = ?', goalId);
    await db.runAsync('DELETE FROM goals WHERE id = ?', goalId);
  });
}

export async function addSubgoal(
  db: SqlDatabase,
  goalId: string,
  input: { title: string; deadline: string | null },
): Promise<string> {
  const maxRow = await db.getFirstAsync<{ max_pos: number | null }>(
    'SELECT MAX(position) AS max_pos FROM subgoals WHERE goal_id = ?',
    goalId,
  );
  const nextPosition = (maxRow?.max_pos ?? -1) + 1;
  const subgoalId = generateId('sub');

  await db.runAsync(
    `INSERT INTO subgoals (id, goal_id, title, deadline, position, is_completed, completed_at)
     VALUES (?, ?, ?, ?, ?, 0, NULL)`,
    subgoalId,
    goalId,
    input.title.trim(),
    input.deadline || null,
    nextPosition,
  );

  return subgoalId;
}

export async function updateSubgoal(
  db: SqlDatabase,
  subgoalId: string,
  input: { title: string; deadline: string | null },
): Promise<void> {
  await db.runAsync(
    'UPDATE subgoals SET title = ?, deadline = ? WHERE id = ?',
    input.title.trim(),
    input.deadline || null,
    subgoalId,
  );
}

export async function toggleSubgoalCompletion(
  db: SqlDatabase,
  subgoalId: string,
  isCompleted: boolean,
  now = new Date(),
): Promise<void> {
  await db.runAsync(
    'UPDATE subgoals SET is_completed = ?, completed_at = ? WHERE id = ?',
    isCompleted ? 1 : 0,
    isCompleted ? now.toISOString() : null,
    subgoalId,
  );
}

export async function deleteSubgoal(
  db: SqlDatabase,
  subgoalId: string,
): Promise<void> {
  await db.runAsync('DELETE FROM subgoals WHERE id = ?', subgoalId);
}

// Persiste nova ordem das submetas em uma única transação atômica
export async function persistSubgoalOrder(
  db: SqlDatabase,
  goalId: string,
  orderedSubgoalIds: readonly string[],
): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (let position = 0; position < orderedSubgoalIds.length; position++) {
      await db.runAsync(
        'UPDATE subgoals SET position = ? WHERE id = ? AND goal_id = ?',
        position,
        orderedSubgoalIds[position],
        goalId,
      );
    }
  });
}
