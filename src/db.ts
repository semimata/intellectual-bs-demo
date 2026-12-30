// Minimal database interface shared by the modules.
// 各モジュールで共通のデータベースのインターフェース。
export type Row = Record<string, unknown>;
export type Db = { query: (sqlFile: string, params: unknown[]) => Promise<Row[]> };
