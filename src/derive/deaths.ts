import { slippi } from '../parse/slippiJs.js'
import { moveName } from '../names/slippi.js'
import { stateName } from '../names/states.js'
import type { PlayerFrame } from '../parse/types.js'
import { deriveConfig } from './config.js'
import type { Deriver } from './types.js'
import { makeEvent } from './utils/event.js'
import { perspectivesOf } from './utils/perspectives.js'
import { round } from './utils/rounding.js'

const deathIndexes = (frames: PlayerFrame[]): number[] =>
  frames.flatMap((frame, index) => (index > 0 && frame.stocks < frames[index - 1]!.stocks ? [index] : []))

export const deriveDeaths: Deriver = (ctx) =>
  perspectivesOf(ctx).flatMap(({ me: victim, opp: attacker }) =>
    deathIndexes(victim.frames).map((index) => {
      const frame = victim.frames[index]!
      const before = victim.frames[index - 1]!
      const lastHit = victim.frames.slice(Math.max(0, index - deriveConfig.selfDestructWindow), index).findLast((f, i, all) => i > 0 && f.percent > all[i - 1]!.percent)
      const selfDestruct = lastHit === undefined || lastHit.lastHitBy !== attacker.index
      const lastMove = selfDestruct ? null : attacker.frames[victim.frames.indexOf(lastHit)]!.lastAttack
      return makeEvent('death', frame.frame, frame.frame, {
        byPort: selfDestruct ? null : attacker.port,
        onPort: victim.port,
        moveId: lastMove,
        stateId: frame.state,
        pct: round(before.percent),
        outcome: selfDestruct ? 'self_destruct' : 'killed',
        x: round(before.x),
        y: round(before.y),
        payload: {
          pctAtDeath: round(before.percent),
          stocksLeft: frame.stocks,
          selfDestruct,
          lastMove: lastMove === null ? null : moveName(lastMove),
          lastHitBy: lastHit?.lastHitBy ?? -1,
          deathState: stateName(frame.state),
          direction: slippi.animations.getDeathDirection(frame.state) ?? 'unknown',
          framesSinceLastHit: lastHit === undefined ? null : frame.frame - lastHit.frame,
        },
      })
    }),
  )
