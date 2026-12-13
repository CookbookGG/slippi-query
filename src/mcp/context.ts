import { defaultDbPath, openDb, type Db } from '../store/openDb.js'
import { openSqlSession } from '../sql/session.js'
import { indexFiles, type IndexReport } from '../index/indexFiles.js'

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

export const ensureIndexed = (ctx: AppContext, scope: string[] | undefined): IndexReport | null =>
  scope === undefined || scope.length === 0 ? null : indexFiles(ctx.writer(), { paths: scope })

export const withSession = <T>(ctx: AppContext, scope: string[] | undefined, run: (db: Db) => T): T => {
  ctx.writer()
  const db = openSqlSession(scope, ctx.dbPath)
  try {
    return run(db)
  } finally {
    db.close()
  }
}
