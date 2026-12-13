import { stateName } from '../names/states.js'
import type { Deriver } from './types.js'
import { optionOf } from './utils/actionStates/optionOf.js'
import { makeEvent } from './utils/event.js'
import { perspectivesOf } from './utils/perspectives.js'
import { runsOf } from './utils/runs/runsOf.js'
import { round } from './utils/rounding.js'

export const deriveStateChanges: Deriver = (ctx) =>
  perspectivesOf(ctx).flatMap(({ me, opp }) => {
    const runs = runsOf((frame: (typeof me.frames)[number]) => frame.state)(me.frames)
    return runs.map((run, index) => {
      const first = me.frames[run.start]!
      const previous = runs[index - 1]
      return makeEvent('state_change', first.frame, me.frames[run.end]!.frame, {
        byPort: me.port,
        onPort: opp.port,
        stateId: run.key,
        pct: first.percent,
        x: round(first.x),
        y: round(first.y),
        payload: {
          stateName: stateName(run.key),
          fromState: previous?.key ?? null,
          fromStateName: previous === undefined ? null : stateName(previous.key),
          option: optionOf(run.key),
          airborne: first.airborne,
          facing: first.facing,
          frames: run.end - run.start + 1,
          stocks: first.stocks,
        },
      })
    })
  })
