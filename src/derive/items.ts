import type { ItemFrame } from '../parse/types.js'
import type { Deriver } from './types.js'
import { groupBy } from '../utils/arrays/groupBy.js'
import { makeEvent } from './utils/event.js'
import { round } from './utils/rounding.js'

const itemKey = (item: ItemFrame): string => `${item.typeId}:${item.spawnId}`

export const deriveItems: Deriver = (ctx) =>
  Object.values(groupBy(itemKey)(ctx.items)).map((frames) => {
    const first = frames[0]!
    const final = frames[frames.length - 1]!
    const owner = ctx.tracks.find((track) => track.port === first.ownerPort)
    const other = ctx.tracks.find((track) => track.port !== first.ownerPort)
    return makeEvent('item', first.frame, final.frame, {
      byPort: first.ownerPort,
      onPort: first.ownerPort === null ? null : (other?.port ?? null),
      x: round(first.x),
      y: round(first.y),
      payload: {
        typeId: first.typeId,
        spawnId: first.spawnId,
        ownerPort: first.ownerPort,
        ownerChar: owner?.charId ?? null,
        frames: final.frame - first.frame + 1,
        startX: round(first.x),
        startY: round(first.y),
        endX: round(final.x),
        endY: round(final.y),
        maxDamage: Math.max(...frames.map((f) => f.damage)),
        missileType: first.missileType,
        maxChargePower: Math.max(...frames.map((f) => f.chargePower)),
        states: [...new Set(frames.map((f) => f.state))],
        direction: first.facing >= 0 ? 'right' : 'left',
      },
    })
  })
