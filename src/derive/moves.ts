import { moveName } from '../names/slippi.js'
import { stateName } from '../names/states.js'
import type { PlayerFrame } from '../parse/types.js'
import type { Deriver } from './types.js'
import { GROUPS, inGroup } from './utils/actionStates/groups.js'
import { moveOfState } from './utils/actionStates/moveOfState.js'
import { optionOf } from './utils/actionStates/optionOf.js'
import { makeEvent } from './utils/event.js'
import { perspectivesOf } from './utils/perspectives.js'
import { runsOf } from './utils/runs/runsOf.js'
import { round } from './utils/rounding.js'

const isMoveState = (state: number): boolean =>
  inGroup('attack')(state) || inGroup('special')(state) || moveOfState(state) !== null || (state >= 217 && state <= 222)

const percentIncreased = (frames: readonly PlayerFrame[], index: number): boolean =>
  index > 0 && frames[index]!.percent > frames[index - 1]!.percent

export const deriveMoves: Deriver = (ctx) =>
  perspectivesOf(ctx).flatMap(({ me, opp }) =>
    runsOf((frame: PlayerFrame) => frame.state)(me.frames)
      .filter((run) => isMoveState(run.key))
      .map((run) => {
        const first = me.frames[run.start]!
        const moveId = moveOfState(run.key)
        const landed = opp.frames.some((frame, index) => index >= run.start && index <= run.end + 3 && percentIncreased(opp.frames, index) && frame.lastHitBy === me.index)
        return makeEvent('move', first.frame, me.frames[run.end]!.frame, {
          byPort: me.port,
          onPort: opp.port,
          moveId,
          stateId: run.key,
          pct: first.percent,
          x: round(first.x),
          y: round(first.y),
          outcome: landed ? 'landed' : 'whiffed',
          payload: {
            moveName: moveId === null ? 'special' : moveName(moveId),
            stateName: stateName(run.key),
            group: inGroup('special')(run.key) ? 'special' : optionOf(run.key),
            airborne: first.airborne,
            facing: first.facing,
            frames: run.end - run.start + 1,
            oppPct: opp.frames[run.start]!.percent,
            special: run.key >= GROUPS.special[0],
          },
        })
      }),
  )
