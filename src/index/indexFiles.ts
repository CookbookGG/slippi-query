import { deriveVersion } from '../derive/config.js'
import { deriveFrameRows } from '../derive/frameRows.js'
import { deriveGame } from '../derive/deriveGame.js'
import { readReplay } from '../parse/readReplay.js'
import type { Db } from '../store/openDb.js'
import { readFileRows, upsertFile } from '../store/files.js'
import { writeGame } from '../store/writeGame.js'
import { fingerprintOf } from './utils/fingerprint.js'
import { walkSlp } from './utils/walkSlp.js'
import { planIndexWork, type WorkItem } from './planIndexWork.js'

export type IndexOptions = {
  paths: string[]
  recursive?: boolean
  force?: boolean
  onProgress?: (done: number, total: number, name: string) => void
}

export type IndexReport = {
  indexed: number
  skipped: number
  unsupported: { name: string; reason: string }[]
  failed: { name: string; error: string }[]
  games: number
  durationMs: number
}

type FileOutcome = { kind: 'indexed' } | { kind: 'unsupported'; reason: string } | { kind: 'failed'; error: string }

const indexOne = (db: Db, version: string) => (file: WorkItem): FileOutcome => {
  try {
    const result = readReplay(file.path)
    if (result.kind === 'skip') {
      upsertFile(db, file.name, file.fingerprint, 'unsupported', result.reason, version)
      return { kind: 'unsupported', reason: result.reason }
    }
    const fileId = upsertFile(db, file.name, file.fingerprint, 'indexed', null, version)
    writeGame(db, fileId, { record: result.game.record, events: deriveGame(result.game), frames: deriveFrameRows(result.game) })
    return { kind: 'indexed' }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    upsertFile(db, file.name, file.fingerprint, 'failed', message, version)
    return { kind: 'failed', error: message }
  }
}

const processAll = (db: Db, version: string, work: WorkItem[], onProgress: IndexOptions['onProgress']) =>
  work.map((file, position) => {
    const outcome = indexOne(db, version)(file)
    onProgress?.(position + 1, work.length, file.name)
    return { name: file.name, outcome }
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
    unsupported: results.flatMap((r) => (r.outcome.kind === 'unsupported' ? [{ name: r.name, reason: r.outcome.reason }] : [])),
    failed: results.flatMap((r) => (r.outcome.kind === 'failed' ? [{ name: r.name, error: r.outcome.error }] : [])),
    games: Number((db.prepare('SELECT COUNT(*) AS n FROM games').get() as { n: number }).n),
    durationMs: Date.now() - started,
  }
}
