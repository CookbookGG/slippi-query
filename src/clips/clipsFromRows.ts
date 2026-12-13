import type { Db } from '../store/openDb.js'
import { toClipRange } from './toClipRange.js'

export type ClipOptions = { padBefore: number; padAfter: number }

export type Clip = { file: string; startFrame: number; endFrame: number; label: string | null; interactionFrame?: number }

type Row = Record<string, unknown>

const pick = (row: Row, names: string[]): unknown => names.map((name) => row[name]).find((value) => value !== undefined && value !== null)

const asNumber = (value: unknown): number | undefined => (typeof value === 'number' ? value : typeof value === 'bigint' ? Number(value) : undefined)

export const hasClipColumns = (columns: string[]): boolean =>
  columns.includes('file') && ['start_frame', 'frame'].some((c) => columns.includes(c))

const durationsByFile = (db: Db, files: string[]): Record<string, number> =>
  Object.fromEntries(
    files.flatMap((file) => {
      const row = db.prepare('SELECT duration FROM v_games WHERE file = ? LIMIT 1').get(file) as { duration: number } | undefined
      return row === undefined ? [] : [[file, row.duration] as const]
    }),
  )

export const clipsFromRows = (db: Db, rows: Row[], options: ClipOptions): Clip[] => {
  const durations = durationsByFile(db, [...new Set(rows.map((row) => String(pick(row, ['file']))))])
  return rows.flatMap((row) => {
    const file = pick(row, ['file'])
    const start = asNumber(pick(row, ['start_frame', 'frame']))
    const end = asNumber(pick(row, ['end_frame', 'start_frame', 'frame']))
    if (typeof file !== 'string' || start === undefined || end === undefined) return []
    const label = pick(row, ['label'])
    const interactionFrame = asNumber(pick(row, ['interaction_frame']))
    return [
      {
        file,
        ...toClipRange(start, end, options.padBefore, options.padAfter, durations[file]),
        label: label === undefined ? null : String(label),
        ...(interactionFrame === undefined ? {} : { interactionFrame }),
      },
    ]
  })
}
