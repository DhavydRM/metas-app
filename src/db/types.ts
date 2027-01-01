// Interface mínima compatível com SQLiteDatabase (expo-sqlite) e adaptadores de teste.
// Permite testar as queries SQL reais do repositório em memória sem depender do runtime nativo.
export type SqlBindValue = string | number | null;

export interface SqlDatabase {
  execAsync(source: string): Promise<void>;
  runAsync(source: string, ...params: SqlBindValue[]): Promise<{ changes: number }>;
  getFirstAsync<T>(source: string, ...params: SqlBindValue[]): Promise<T | null>;
  getAllAsync<T>(source: string, ...params: SqlBindValue[]): Promise<T[]>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}
