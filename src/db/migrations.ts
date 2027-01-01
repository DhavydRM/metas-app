import { SqlDatabase } from './types';

interface Migration {
  version: number;
  name: string;
  up: (db: SqlDatabase) => Promise<void>;
}

// 7 categorias padrão de motivos previstas no plano do MVP (Imprevisto vs Atrito)
const DEFAULT_REASON_CATEGORIES = [
  { id: 'reason_viagem', name: 'Viagem / Fora da rotina', kind: 'exception' },
  { id: 'reason_saude', name: 'Saúde / Indisposição', kind: 'exception' },
  { id: 'reason_imprevisto', name: 'Imprevisto externo', kind: 'exception' },
  { id: 'reason_cansaco', name: 'Cansaço / Sem energia', kind: 'friction' },
  { id: 'reason_tempo', name: 'Falta de tempo', kind: 'friction' },
  { id: 'reason_esqueci', name: 'Esqueci', kind: 'friction' },
  { id: 'reason_procrastinacao', name: 'Procrastinação / Falta de foco', kind: 'friction' },
] as const;

// Migração inicial alinhada ao modelo conceitual em docs/plano-elaboracao.md.
// Regras de integridade críticas:
// - Excluir meta remove submetas em cascata (ON DELETE CASCADE)
// - Excluir meta apenas desvincula rotinas e registros diários (ON DELETE SET NULL)
const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: 'initial_schema',
    up: async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS goals (
          id TEXT PRIMARY KEY NOT NULL,
          year INTEGER NOT NULL,
          title TEXT NOT NULL,
          description TEXT,
          achievable_note TEXT,
          relevant_note TEXT,
          deadline TEXT NOT NULL,
          category TEXT,
          status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'archived')),
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS subgoals (
          id TEXT PRIMARY KEY NOT NULL,
          goal_id TEXT NOT NULL REFERENCES goals(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          deadline TEXT,
          position INTEGER NOT NULL DEFAULT 0,
          is_completed INTEGER NOT NULL DEFAULT 0,
          completed_at TEXT
        );

        CREATE TABLE IF NOT EXISTS routines (
          id TEXT PRIMARY KEY NOT NULL,
          title TEXT NOT NULL,
          days_of_week_json TEXT NOT NULL DEFAULT '[0,1,2,3,4,5,6]',
          period_of_day TEXT NOT NULL DEFAULT 'anytime',
          goal_id TEXT REFERENCES goals(id) ON DELETE SET NULL,
          is_archived INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS reason_categories (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          kind TEXT NOT NULL CHECK (kind IN ('exception', 'friction')),
          is_default INTEGER NOT NULL DEFAULT 0,
          is_archived INTEGER NOT NULL DEFAULT 0
        );

        CREATE TABLE IF NOT EXISTS daily_entries (
          id TEXT PRIMARY KEY NOT NULL,
          entry_date TEXT NOT NULL,
          entry_type TEXT NOT NULL CHECK (entry_type IN ('routine', 'one_off')),
          routine_id TEXT REFERENCES routines(id) ON DELETE SET NULL,
          title_snapshot TEXT NOT NULL,
          period_of_day TEXT NOT NULL DEFAULT 'anytime',
          goal_id TEXT REFERENCES goals(id) ON DELETE SET NULL,
          status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'done', 'skipped', 'missed')),
          reason_id TEXT REFERENCES reason_categories(id) ON DELETE SET NULL,
          reason_note TEXT,
          carried_from_date TEXT,
          updated_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_goals_status ON goals(status);
        CREATE INDEX IF NOT EXISTS idx_subgoals_goal_position ON subgoals(goal_id, position);
        CREATE INDEX IF NOT EXISTS idx_routines_goal ON routines(goal_id);
        CREATE INDEX IF NOT EXISTS idx_daily_entries_date ON daily_entries(entry_date);
      `);

      // Seed idempotente das categorias padrão de motivos
      for (const reason of DEFAULT_REASON_CATEGORIES) {
        await db.runAsync(
          `INSERT OR IGNORE INTO reason_categories (id, name, kind, is_default, is_archived)
           VALUES (?, ?, ?, 1, 0)`,
          reason.id,
          reason.name,
          reason.kind,
        );
      }
    },
  },
  {
    version: 2,
    name: 'hoje_snapshot_indexes',
    up: async (db) => {
      // Garante unicidade de snapshot por rotina/dia e acelera listagem de rotinas ativas
      await db.execAsync(`
        CREATE UNIQUE INDEX IF NOT EXISTS idx_daily_entries_routine_date
          ON daily_entries(routine_id, entry_date)
          WHERE routine_id IS NOT NULL;
        CREATE INDEX IF NOT EXISTS idx_routines_active
          ON routines(is_archived);
      `);
    },
  },
];

// Executa migrações versionadas pendentes de forma transacional e idempotente
export async function runMigrations(db: SqlDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const applied = await db.getAllAsync<{ version: number }>(
    'SELECT version FROM schema_migrations ORDER BY version ASC',
  );
  const appliedVersions = new Set(applied.map((row) => row.version));

  for (const migration of MIGRATIONS) {
    if (appliedVersions.has(migration.version)) {
      continue;
    }

    await db.withTransactionAsync(async () => {
      await migration.up(db);
      await db.runAsync(
        'INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)',
        migration.version,
        migration.name,
        new Date().toISOString(),
      );
    });
  }
}
