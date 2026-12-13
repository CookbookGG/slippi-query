import { deriveVersion } from '../derive/config.js'
import { deriveFrameRows } from '../derive/frameRows.js'
import { deriveGame } from '../derive/deriveGame.js'
import { readReplay } from '../parse/readReplay.js'
import type { Db } from '../store/openDb.js'
import { readFileRows, upsertFile } from '../store/files.js'
import { writeGame } from '../store/writeGame.js'
import { fingerprintOf } from './utils/fingerprint.js'
import { walkSlp } from './utils/walkSlp.js'
import { planIndexWork } from './planIndexWork.js'

export type IndexOptions = {
  paths: string[]
  recursive?: boolean
  force?: boolean
  onProgress?: (done: number, total: number, path: string) => void
}

export type IndexReport = {
  indexed: number
  skipped: number
  unsupported: { path: string; reason: string }[]
  failed: { path: string; error: string }[]
  games: number
  durationMs: number
}

type FileOutcome = { kind: 'indexed' } | { kind: 'unsupported'; reason: string } | { kind: 'failed'; error: string }

const indexOne = (db: Db, version: string) => (file: { path: string; fingerprint: string }): FileOutcome => {
  try {
    const result = readReplay(file.path)
    if (result.kind === 'skip') {
      upsertFile(db, file.path, file.fingerprint, 'unsupported', result.reason, version)
      return { kind: 'unsupported', reason: result.reason }
    }
    const fileId = upsertFile(db, file.path, file.fingerprint, 'indexed', null, version)
    writeGame(db, fileId, { record: result.game.record, events: deriveGame(result.game), frames: deriveFrameRows(result.game) })
    return { kind: 'indexed' }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    upsertFile(db, file.path, file.fingerprint, 'failed', message, version)
    return { kind: 'failed', error: message }
  }
}

const processAll = (db: Db, version: string, work: { path: string; fingerprint: string }[], onProgress: IndexOptions['onProgress']) =>
  work.map((file, position) => {
    const outcome = indexOne(db, version)(file)
    onProgress?.(position + 1, work.length, file.path)
    return { path: file.path, outcome }
  })

export const indexFiles = (db: Db, options: IndexOptions): IndexReport => {
  const started = Date.now()
  const version = deriveVersion()
  const paths = walkSlp(options.paths, options.recursive ?? true)
  const plan = planIndexWork(paths, readFileRows(db), fingerprintOf, version, options.force ?? false)
  const results = processAll(db, version, plan.toIndex, options.onProgress)
  return {
    indexed: results.filter((r) => r.outcome.kind === 'indexed').length,
    skipped: plan.skipped.length,
    unsupported: results.flatMap((r) => (r.outcome.kind === 'unsupported' ? [{ path: r.path, reason: r.outcome.reason }] : [])),
    failed: results.flatMap((r) => (r.outcome.kind === 'failed' ? [{ path: r.path, error: r.outcome.error }] : [])),
    games: Number((db.prepare('SELECT COUNT(*) AS n FROM games').get() as { n: number }).n),
    durationMs: Date.now() - started,
  }
}
