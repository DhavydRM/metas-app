import * as SQLite from 'expo-sqlite';
import { runMigrations } from './migrations';
import { SqlDatabase } from './types';

const DB_NAME = 'metas_mvp.db';

let dbPromise: Promise<SqlDatabase> | null = null;

// Mantém uma única conexão inicializada com PRAGMA foreign_keys e migrações aplicadas
export function getDatabase(): Promise<SqlDatabase> {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
      await runMigrations(db);
      return db;
    })();
  }
  return dbPromise;
}
