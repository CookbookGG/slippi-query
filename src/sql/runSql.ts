import type { Db } from '../store/openDb.js'

export const DEFAULT_ROW_LIMIT = 100
export const MAX_ROW_LIMIT = 1000

export type SqlResult = { columns: string[]; rows: Record<string, unknown>[]; rowCount: number; truncated: boolean }

const isSelectLike = (sql: string): boolean => /^\s*(select|with)\b/i.test(sql)

const takeRows = (rows: Iterable<Record<string, unknown>>, count: number): Record<string, unknown>[] => {
  const iterator = rows[Symbol.iterator]()
  const taken = Array.from({ length: count }).reduce<{ rows: Record<string, unknown>[]; done: boolean }>(
    (state) => {
      if (state.done) return state
      const next = iterator.next()
      return next.done ? { ...state, done: true } : { rows: [...state.rows, next.value], done: false }
    },
    { rows: [], done: false },
  ).rows
  iterator.return?.()
  return taken
}

export const runSql = (db: Db, sql: string, limit: number = DEFAULT_ROW_LIMIT): SqlResult => {
  const text = sql.trim().replace(/;+\s*$/, '')
  if (!isSelectLike(text)) throw new Error('only SELECT queries (or WITH ... SELECT) are allowed')
  const statement = db.prepare(text)
  if (!statement.reader || !statement.readonly) throw new Error('only read-only SELECT queries are allowed')
  const cap = Math.min(Math.max(1, limit), MAX_ROW_LIMIT)
  const fetched = takeRows(statement.iterate() as Iterable<Record<string, unknown>>, cap + 1)
  const rows = fetched.slice(0, cap)
  return { columns: statement.columns().map((c) => c.name), rows, rowCount: rows.length, truncated: fetched.length > cap }
}
