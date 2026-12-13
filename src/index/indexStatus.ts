import { deriveVersion } from '../derive/config.js'
import { characterName } from '../names/slippi.js'
import type { Db } from '../store/openDb.js'

const count = (db: Db, sql: string): number => Number((db.prepare(sql).get() as { n: number }).n)

export const indexStatus = (db: Db) => {
  const byCharacter = db
    .prepare('SELECT char_id, COUNT(*) AS n FROM players GROUP BY char_id ORDER BY n DESC')
    .all() as { char_id: number; n: number }[]
  const range = db.prepare('SELECT MIN(start_at) AS oldest, MAX(start_at) AS newest FROM games').get() as { oldest: string | null; newest: string | null }
  return {
    files: count(db, "SELECT COUNT(*) AS n FROM files WHERE status = 'indexed'"),
    unsupportedFiles: count(db, "SELECT COUNT(*) AS n FROM files WHERE status = 'unsupported'"),
    failedFiles: count(db, "SELECT COUNT(*) AS n FROM files WHERE status = 'failed'"),
    games: count(db, 'SELECT COUNT(*) AS n FROM games'),
    events: count(db, 'SELECT COUNT(*) AS n FROM events'),
    frames: count(db, 'SELECT COUNT(*) AS n FROM frames'),
    byCharacter: Object.fromEntries(byCharacter.map((row) => [characterName(row.char_id), row.n])),
    oldestStartAt: range.oldest,
    newestStartAt: range.newest,
    deriveVersion: deriveVersion(),
  }
}
