import type { ParsedGame, Track } from '../parse/types.js'
import type { StageGeometry } from './utils/stages/geometry.js'

export type EventRow = {
  kind: string
  startFrame: number
  endFrame: number
  byPort: number | null
  onPort: number | null
  byChar: number | null
  onChar: number | null
  moveId: number | null
  stateId: number | null
  pct: number | null
  outcome: string | null
  x: number | null
  y: number | null
  payload: Record<string, unknown>
}

export type GameCtx = ParsedGame & { geometry: StageGeometry }

export type Perspective = { me: Track; opp: Track }

export type Deriver = (ctx: GameCtx) => EventRow[]
