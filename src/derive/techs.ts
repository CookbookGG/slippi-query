import type { PlayerFrame } from '../parse/types.js'
import type { Deriver } from './types.js'
import { stateName } from '../names/states.js'
import { makeEvent } from './utils/event.js'
import { perspectivesOf } from './utils/perspectives.js'
import { runsOf } from './utils/runs/runsOf.js'
import { round } from './utils/rounding.js'

const TECH_TYPES: Record<number, string> = {
  199: 'tech_in_place',
  200: 'tech_forward',
  201: 'tech_back',
  202: 'wall_tech',
  203: 'wall_tech_jump',
  204: 'ceiling_tech',
  183: 'missed_tech_up',
  191: 'missed_tech_down',
}

const isTechState = (state: number): boolean => TECH_TYPES[state] !== undefined

export const deriveTechs: Deriver = (ctx) =>
  perspectivesOf(ctx).flatMap(({ me, opp }) =>
    runsOf((f: PlayerFrame) => f.state)(me.frames)
      .filter((run) => isTechState(run.key))
      .map((run) => {
        const first = me.frames[run.start]!
        return makeEvent('tech', first.frame, me.frames[run.end]!.frame, {
          byPort: me.port,
          onPort: opp.port,
          stateId: run.key,
          pct: round(first.percent),
          outcome: TECH_TYPES[run.key],
          x: round(first.x),
          y: round(first.y),
          payload: {
            techType: TECH_TYPES[run.key],
            stateName: stateName(run.key),
            missed: run.key === 183 || run.key === 191,
            oppDistance: round(Math.hypot(first.x - opp.frames[run.start]!.x, first.y - opp.frames[run.start]!.y)),
            stickX: first.stickX,
            stickY: first.stickY,
          },
        })
      }),
  )
