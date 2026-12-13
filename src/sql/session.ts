import Database from 'better-sqlite3'
import type { Db } from '../store/openDb.js'
import { defaultDbPath } from '../store/openDb.js'
import { ALL_VIEWS } from './views.js'

const helperViews = (): string[] => ALL_VIEWS.map((view) => `CREATE TEMP VIEW ${view.name} AS ${view.sql}`)

export const openSqlSession = (dbPath: string = defaultDbPath()): Db => {
  const db = new Database(dbPath, { readonly: true })
  db.exec(helperViews().join(';\n'))
  db.pragma('query_only = ON')
  return db
}
