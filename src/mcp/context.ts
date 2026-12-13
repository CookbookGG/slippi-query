import { defaultDbPath, openDb, type Db } from '../store/openDb.js'
import { openSqlSession } from '../sql/session.js'

export type AppContext = {
  writer: () => Db
  dbPath: string
}

export const makeContext = (dbPath: string = defaultDbPath()): AppContext => {
  const holder: { db?: Db } = {}
  return {
    dbPath,
    writer: () => (holder.db ??= openDb(dbPath)),
  }
}

export const withSession = <T>(ctx: AppContext, run: (db: Db) => T): T => {
  ctx.writer()
  const db = openSqlSession(ctx.dbPath)
  try {
    return run(db)
  } finally {
    db.close()
  }
}
