import Database from 'better-sqlite3'
import type { Db } from '../store/openDb.js'
import { defaultDbPath } from '../store/openDb.js'
import { scopeCondition } from './scope.js'
import { ALL_VIEWS } from './views.js'

const scopedFileIds = (scope: readonly string[] | undefined): string => `SELECT id FROM main.files WHERE ${scopeCondition(scope)}`

const shadowViews = (scope: readonly string[] | undefined): string[] => [
  `CREATE TEMP VIEW files AS SELECT * FROM main.files WHERE id IN (${scopedFileIds(scope)})`,
  `CREATE TEMP VIEW games AS SELECT * FROM main.games WHERE file_id IN (SELECT id FROM files)`,
  `CREATE TEMP VIEW players AS SELECT * FROM main.players WHERE game_id IN (SELECT id FROM games)`,
  `CREATE TEMP VIEW events AS SELECT * FROM main.events WHERE game_id IN (SELECT id FROM games)`,
  `CREATE TEMP VIEW frames AS SELECT * FROM main.frames WHERE game_id IN (SELECT id FROM games)`,
]

const helperViews = (): string[] => ALL_VIEWS.map((view) => `CREATE TEMP VIEW ${view.name} AS ${view.sql}`)

export const openSqlSession = (scope?: readonly string[], dbPath: string = defaultDbPath()): Db => {
  const db = new Database(dbPath, { readonly: true })
  db.exec([...shadowViews(scope), ...helperViews()].join(';\n'))
  db.pragma('query_only = ON')
  return db
}
