import type { Db } from '../store/openDb.js'
import { toClipRange } from './toClipRange.js'

export type ClipOptions = { padBefore: number; padAfter: number }

export type Clip = { path: string; startFrame: number; endFrame: number; label: string | null }

type Row = Record<string, unknown>

const pick = (row: Row, names: string[]): unknown => names.map((name) => row[name]).find((value) => value !== undefined && value !== null)

const asNumber = (value: unknown): number | undefined => (typeof value === 'number' ? value : typeof value === 'bigint' ? Number(value) : undefined)

export const hasClipColumns = (columns: string[]): boolean =>
  ['path', 'file'].some((c) => columns.includes(c)) && ['start_frame', 'frame'].some((c) => columns.includes(c))

const durationsByPath = (db: Db, paths: string[]): Record<string, number> =>
  Object.fromEntries(
    paths.flatMap((path) => {
      const row = db.prepare('SELECT duration FROM v_games WHERE path = ? LIMIT 1').get(path) as { duration: number } | undefined
      return row === undefined ? [] : [[path, row.duration] as const]
    }),
  )

export const clipsFromRows = (db: Db, rows: Row[], options: ClipOptions): Clip[] => {
  const durations = durationsByPath(db, [...new Set(rows.map((row) => String(pick(row, ['path', 'file']))))])
  return rows.flatMap((row) => {
    const path = pick(row, ['path', 'file'])
    const start = asNumber(pick(row, ['start_frame', 'frame']))
    const end = asNumber(pick(row, ['end_frame', 'start_frame', 'frame']))
    if (typeof path !== 'string' || start === undefined || end === undefined) return []
    const label = pick(row, ['label'])
    return [{ path, ...toClipRange(start, end, options.padBefore, options.padAfter, durations[path]), label: label === undefined ? null : String(label) }]
  })
}
