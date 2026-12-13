import type { Db } from './openDb.js'

export type FileRow = { id: number; path: string; fingerprint: string; derive_version: string; status: string }

export const readFileRows = (db: Db): Record<string, FileRow> =>
  Object.fromEntries((db.prepare('SELECT id, path, fingerprint, derive_version, status FROM files').all() as FileRow[]).map((row) => [row.path, row]))

export const upsertFile = (db: Db, path: string, fingerprint: string, status: string, error: string | null, deriveVersion: string): number =>
  db.transaction(() => {
    db.prepare('DELETE FROM files WHERE path = ?').run(path)
    return Number(
      db
        .prepare('INSERT INTO files (path, fingerprint, parsed_at, status, error, derive_version) VALUES (?, ?, ?, ?, ?, ?)')
        .run(path, fingerprint, new Date().toISOString(), status, error, deriveVersion).lastInsertRowid,
    )
  })()
