import type { ParsedGame } from '../parse/types.js'
import { deriveConversions } from './conversions.js'
import { deriveDeaths } from './deaths.js'
import { deriveDodges, deriveShields } from './defense.js'
import { deriveGrabs } from './grabs.js'
import { deriveHits, deriveShieldHits } from './hits.js'
import { deriveItems } from './items.js'
import { deriveLedgeGrabs } from './ledgeGrabs.js'
import { deriveMoves } from './moves.js'
import { deriveDashes, deriveJumps, deriveLCancels, deriveLandings, deriveTurnarounds } from './movement.js'
import { deriveOffstage } from './offstage.js'
import { deriveOffstageAfterHit } from './recoveries.js'
import { deriveStageEvents } from './stageEvents.js'
import { deriveStateChanges } from './stateChanges.js'
import { deriveStocks } from './stocks.js'
import { deriveTechs } from './techs.js'
import { deriveTransforms } from './transforms.js'
import type { Deriver, EventRow, GameCtx } from './types.js'
import { geometryOf } from './utils/stages/geometry.js'

const DERIVERS: readonly Deriver[] = [
  deriveStateChanges,
  deriveMoves,
  deriveHits,
  deriveShieldHits,
  deriveDeaths,
  deriveStocks,
  deriveLedgeGrabs,
  deriveOffstage,
  deriveOffstageAfterHit,
  deriveConversions,
  deriveGrabs,
  deriveTechs,
  deriveDodges,
  deriveShields,
  deriveJumps,
  deriveLandings,
  deriveLCancels,
  deriveDashes,
  deriveTurnarounds,
  deriveItems,
  deriveStageEvents,
  deriveTransforms,
]

const withCharacters = (ctx: GameCtx) => (event: EventRow): EventRow => ({
  ...event,
  byChar: ctx.tracks.find((track) => track.port === event.byPort)?.charId ?? null,
  onChar: ctx.tracks.find((track) => track.port === event.onPort)?.charId ?? null,
})

const byTime = (a: EventRow, b: EventRow): number => a.startFrame - b.startFrame

export const deriveGame = (game: ParsedGame): EventRow[] => {
  const ctx: GameCtx = { ...game, geometry: geometryOf(game.record.stageId) }
  return DERIVERS.flatMap((derive) => derive(ctx)).map(withCharacters(ctx)).sort(byTime)
}
