import { moveName } from '../names/slippi.js'
import { moveOfState } from './utils/actionStates/moveOfState.js'
import type { PlayerFrame } from '../parse/types.js'
import type { Deriver } from './types.js'
import { inGroup } from './utils/actionStates/groups.js'
import { makeEvent } from './utils/event.js'
import { perspectivesOf } from './utils/perspectives.js'
import { segmentsWhere } from './utils/runs/segmentsWhere.js'
import { round } from './utils/rounding.js'

const THROW_LOOKAHEAD = 12

const throwStateIn = (frames: PlayerFrame[], from: number): number | undefined =>
  frames.slice(from, from + THROW_LOOKAHEAD).find((f) => inGroup('throw')(f.state))?.state

export const deriveGrabs: Deriver = (ctx) =>
  perspectivesOf(ctx).flatMap(({ me: victim, opp: grabber }) =>
    segmentsWhere((f: PlayerFrame) => inGroup('captured')(f.state))(victim.frames).map((segment) => {
      const first = victim.frames[segment.start]!
      const heldWindow = grabber.frames.slice(Math.max(0, segment.start - 5), segment.end + THROW_LOOKAHEAD)
      const throwState = throwStateIn(grabber.frames, segment.end - 2)
      const throwMove = throwState === undefined ? null : moveOfState(throwState)
      return makeEvent('grab', first.frame, victim.frames[segment.end]!.frame, {
        byPort: grabber.port,
        onPort: victim.port,
        moveId: throwMove,
        pct: round(first.percent),
        outcome: throwMove === null ? 'escaped' : 'thrown',
        x: round(first.x),
        y: round(first.y),
        payload: {
          throw: throwMove === null ? null : moveName(throwMove),
          pummels: heldWindow.filter((f, i, all) => f.state === 217 && all[i - 1]?.state !== 217).length,
          heldFrames: segment.end - segment.start + 1,
          grabberAirborne: grabber.frames[segment.start]!.airborne,
          grabberState: grabber.frames[segment.start]!.state,
        },
      })
    }),
  )
