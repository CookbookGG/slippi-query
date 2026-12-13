import type { ParsedGame } from '../parse/types.js'
import { geometryOf } from './utils/stages/geometry.js'
import { isOffstage } from './utils/geometry/isOffstage.js'
import { round } from './utils/rounding.js'

export type FrameRow = {
  frame: number
  port: number
  x: number
  y: number
  percent: number
  stocks: number
  state: number
  stateCounter: number
  facing: number
  airborne: number
  shield: number
  jumps: number
  hitlag: number
  offstage: number
  dx: number
  dy: number
  distance: number
  stickX: number
  stickY: number
  cStickX: number
  cStickY: number
  trigger: number
  buttons: number
  lastAttack: number
  lastHitBy: number
  lastGroundId: number
}

export const deriveFrameRows = (game: ParsedGame): FrameRow[] => {
  const offstage = isOffstage(geometryOf(game.record.stageId))
  return game.tracks.flatMap((track) => {
    const opp = game.tracks.find((other) => other.port !== track.port)!
    return track.frames.map((f, i) => {
      const o = opp.frames[i]!
      return {
        frame: f.frame,
        port: track.port,
        x: round(f.x),
        y: round(f.y),
        percent: round(f.percent),
        stocks: f.stocks,
        state: f.state,
        stateCounter: round(f.stateCounter),
        facing: f.facing,
        airborne: f.airborne ? 1 : 0,
        shield: round(f.shield),
        jumps: f.jumps,
        hitlag: round(f.hitlag),
        offstage: offstage(f) ? 1 : 0,
        dx: round(o.x - f.x),
        dy: round(o.y - f.y),
        distance: round(Math.hypot(o.x - f.x, o.y - f.y)),
        stickX: round(f.stickX),
        stickY: round(f.stickY),
        cStickX: round(f.cStickX),
        cStickY: round(f.cStickY),
        trigger: round(f.trigger),
        buttons: f.buttons,
        lastAttack: f.lastAttack,
        lastHitBy: f.lastHitBy,
        lastGroundId: f.lastGroundId,
      }
    })
  })
}
