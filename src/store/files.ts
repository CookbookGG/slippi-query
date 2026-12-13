import { nameKey } from '../utils/names/fileName.js'
import type { Db } from './openDb.js'

export type FileRow = { id: number; name: string; fingerprint: string; derive_version: string; status: string }

export const readFileRows = (db: Db): Record<string, FileRow> =>
  Object.fromEntries((db.prepare('SELECT id, name, fingerprint, derive_version, status FROM files').all() as FileRow[]).map((row) => [nameKey(row.name), row]))

export const upsertFile = (db: Db, name: string, fingerprint: string, status: string, error: string | null, deriveVersion: string): number =>
  db.transaction(() => {
    db.prepare('DELETE FROM files WHERE name = ?').run(name)
    return Number(
      db
        .prepare('INSERT INTO files (name, fingerprint, parsed_at, status, error, derive_version) VALUES (?, ?, ?, ?, ?, ?)')
        .run(name, fingerprint, new Date().toISOString(), status, error, deriveVersion).lastInsertRowid,
    )
  })()
