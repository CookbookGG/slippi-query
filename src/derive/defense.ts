import type { PlayerFrame } from '../parse/types.js'
import type { Deriver } from './types.js'
import { makeEvent } from './utils/event.js'
import { perspectivesOf } from './utils/perspectives.js'
import { runsOf } from './utils/runs/runsOf.js'
import { round } from './utils/rounding.js'

const DEFENSE_KINDS: Record<number, string> = { 233: 'roll', 234: 'roll', 235: 'spotdodge', 236: 'airdodge' }

const rollDirection = (state: number, facing: number): string => (state === 233 ? (facing > 0 ? 'right' : 'left') : facing > 0 ? 'left' : 'right')

const dodgeRuns = (frames: PlayerFrame[]) =>
  runsOf((f: PlayerFrame) => f.state)(frames).filter((run) => DEFENSE_KINDS[run.key] !== undefined)

const shieldRuns = (frames: PlayerFrame[]) =>
  runsOf((f: PlayerFrame) => f.state >= 178 && f.state <= 182)(frames).filter((run) => run.key)

export const deriveDodges: Deriver = (ctx) =>
  perspectivesOf(ctx).flatMap(({ me, opp }) =>
    dodgeRuns(me.frames).map((run) => {
      const first = me.frames[run.start]!
      return makeEvent(DEFENSE_KINDS[run.key]!, first.frame, me.frames[run.end]!.frame, {
        byPort: me.port,
        onPort: opp.port,
        stateId: run.key,
        pct: round(first.percent),
        outcome: run.key === 236 ? (me.frames[run.end + 1]?.airborne === false ? 'landed_cancel' : 'air') : rollDirection(run.key, first.facing),
        x: round(first.x),
        y: round(first.y),
        payload: {
          frames: run.end - run.start + 1,
          stickX: first.stickX,
          stickY: first.stickY,
          airborne: first.airborne,
          direction: run.key === 236 ? null : rollDirection(run.key, first.facing),
          endX: round(me.frames[run.end]!.x),
          endY: round(me.frames[run.end]!.y),
          oppDistance: round(Math.hypot(first.x - opp.frames[run.start]!.x, first.y - opp.frames[run.start]!.y)),
          landedAfter: me.frames[run.end + 1]?.airborne === false,
        },
      })
    }),
  )

export const deriveShields: Deriver = (ctx) =>
  perspectivesOf(ctx).flatMap(({ me, opp }) =>
    shieldRuns(me.frames).map((run) => {
      const frames = me.frames.slice(run.start, run.end + 1)
      const first = frames[0]!
      return makeEvent('shield', first.frame, me.frames[run.end]!.frame, {
        byPort: me.port,
        onPort: opp.port,
        stateId: first.state,
        pct: round(first.percent),
        x: round(first.x),
        y: round(first.y),
        payload: {
          frames: frames.length,
          startSize: round(first.shield),
          minSize: round(Math.min(...frames.map((f) => f.shield))),
          hitlagFrames: frames.filter((f) => f.hitlag > 0).length,
          oppDistance: round(Math.hypot(first.x - opp.frames[run.start]!.x, first.y - opp.frames[run.start]!.y)),
          oppState: opp.frames[run.start]!.state,
        },
      })
    }),
  )
