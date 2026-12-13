import type { Db } from './openDb.js'

export const LEGACY_SCHEMA_MESSAGE = 'this database was built by an older version of slippi-query (files table stores paths)'

export const LEGACY_SCHEMA_FIX = 're-index your replays into a new or empty database: slpq --db <new name> index <folder>'

export const hasLegacySchema = (db: Db): boolean =>
  (db.prepare("SELECT name FROM pragma_table_info('files')").all() as { name: string }[]).some((column) => column.name === 'path')

export const assertCurrentSchema = (db: Db): void => {
  if (!hasLegacySchema(db)) return
  db.close()
  throw new Error(`${LEGACY_SCHEMA_MESSAGE}; ${LEGACY_SCHEMA_FIX}`)
}
