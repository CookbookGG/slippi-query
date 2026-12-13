import type { PlayerFrame } from '../parse/types.js'
import type { Deriver } from './types.js'
import { inGroup } from './utils/actionStates/groups.js'
import { optionOf } from './utils/actionStates/optionOf.js'
import { makeEvent } from './utils/event.js'
import { perspectivesOf } from './utils/perspectives.js'
import { segmentsWhere } from './utils/runs/segmentsWhere.js'
import { round } from './utils/rounding.js'

const ledgeOptionOf = (finalState: number, next: PlayerFrame | undefined): string => {
  const option = optionOf(finalState)
  if (option !== 'ledge_hang') return option.replace('ledge_', '')
  const nextOption = next === undefined ? 'none' : optionOf(next.state)
  return nextOption === 'fall' ? 'drop' : nextOption === 'jump' ? 'jump' : nextOption
}

export const deriveLedgeGrabs: Deriver = (ctx) =>
  perspectivesOf(ctx).flatMap(({ me, opp }) =>
    segmentsWhere((frame: PlayerFrame) => inGroup('ledge')(frame.state))(me.frames).map((segment) => {
      const first = me.frames[segment.start]!
      const ledgeFrames = me.frames.slice(segment.start, segment.end + 1)
      const option = ledgeOptionOf(me.frames[segment.end]!.state, me.frames[segment.end + 1])
      return makeEvent('ledge_grab', first.frame, me.frames[segment.end]!.frame, {
        byPort: me.port,
        onPort: opp.port,
        stateId: first.state,
        pct: round(first.percent),
        outcome: option,
        x: round(first.x),
        y: round(first.y),
        payload: {
          ledgeOption: option,
          hangFrames: ledgeFrames.filter((frame) => frame.state === 253).length,
          side: first.x < 0 ? 'left' : 'right',
          oppDistance: round(Math.hypot(first.x - opp.frames[segment.start]!.x, first.y - opp.frames[segment.start]!.y)),
          oppOffstage: opp.frames[segment.start]!.airborne,
          stocks: first.stocks,
          oppPct: round(opp.frames[segment.start]!.percent),
        },
      })
    }),
  )
