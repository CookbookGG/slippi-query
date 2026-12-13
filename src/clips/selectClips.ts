import { MAX_ROW_LIMIT, runSql } from '../sql/runSql.js'
import type { Db } from '../store/openDb.js'
import { clipsFromRows, hasClipColumns, type Clip, type ClipOptions } from './clipsFromRows.js'

export const CLIPS_FORMAT_VERSION = 2

export type SelectOptions = Partial<ClipOptions> & { sql: string; maxClips?: number }

export type ClipSelection = { version: typeof CLIPS_FORMAT_VERSION; truncated: boolean; clips: Clip[] }

export const selectClips = (db: Db, options: SelectOptions): ClipSelection => {
  const result = runSql(db, options.sql, options.maxClips ?? MAX_ROW_LIMIT)
  if (!hasClipColumns(result.columns)) throw new Error('the query must return a file column and a start_frame (or frame) column; optional end_frame, label and interaction_frame')
  return {
    version: CLIPS_FORMAT_VERSION,
    truncated: result.truncated,
    clips: clipsFromRows(db, result.rows, { padBefore: options.padBefore ?? 90, padAfter: options.padAfter ?? 60 }),
  }
}
