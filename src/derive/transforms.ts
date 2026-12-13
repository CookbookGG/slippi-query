import type { Deriver } from './types.js'
import { makeEvent } from './utils/event.js'
import { perspectivesOf } from './utils/perspectives.js'
import { pairwise } from './utils/runs/pairwise.js'
import { round } from './utils/rounding.js'

export const deriveTransforms: Deriver = (ctx) =>
  perspectivesOf(ctx).flatMap(({ me, opp }) =>
    pairwise(me.frames).flatMap(([before, now]) =>
      before.internalChar !== now.internalChar
        ? [
            makeEvent('transform', now.frame, now.frame, {
              byPort: me.port,
              onPort: opp.port,
              pct: round(now.percent),
              x: round(now.x),
              y: round(now.y),
              payload: { fromInternalChar: before.internalChar, toInternalChar: now.internalChar },
            }),
          ]
        : [],
    ),
  )
