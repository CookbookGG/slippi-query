import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { selectDb } from './dbPath.js'
import { seedLookups } from './lookups/seedLookups.js'
import { assertCurrentSchema } from './legacySchema.js'
import { SCHEMA_SQL } from './schema.js'

export type Db = Database.Database

export const defaultDbPath = (): string => selectDb().path

export const openDb = (path: string = defaultDbPath()): Db => {
  mkdirSync(dirname(path), { recursive: true })
  const db = new Database(path)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  assertCurrentSchema(db)
  db.exec(SCHEMA_SQL)
  seedLookups(db)
  return db
}

export const openDbReadonly = (path: string): Db => new Database(path, { readonly: true, fileMustExist: true })
