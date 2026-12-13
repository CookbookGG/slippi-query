import type { PlayerFrame, Track } from '../parse/types.js'
import { deriveConfig } from './config.js'
import type { Deriver, GameCtx } from './types.js'
import { inGroup } from './utils/actionStates/groups.js'
import { makeEvent } from './utils/event.js'
import { distanceBetween, isOffstage } from './utils/geometry/isOffstage.js'
import { perspectivesOf } from './utils/perspectives.js'
import { anyBetween } from './utils/runs/firstAfter.js'
import { segmentsWhere, type Segment } from './utils/runs/segmentsWhere.js'
import { round } from './utils/rounding.js'

export type OffstageSegment = { segment: Segment; victim: Track; attacker: Track }

export const offstageSegments = (ctx: GameCtx): OffstageSegment[] =>
  perspectivesOf(ctx).flatMap(({ me, opp }) =>
    segmentsWhere(isOffstage(ctx.geometry))(me.frames).map((segment) => ({ segment, victim: me, attacker: opp })),
  )

export const endOutcome = ({ segment, victim }: OffstageSegment): string => {
  const after = victim.frames[segment.end + 1]
  const lookahead = victim.frames[Math.min(victim.frames.length - 1, segment.end + 30)]!
  const hitLate = anyBetween(victim.frames, Math.max(1, segment.end - 10), segment.end, (f, i) => f.percent > victim.frames[i - 1]!.percent)
  return lookahead.stocks < victim.frames[segment.start]!.stocks
    ? 'kill'
    : after !== undefined && inGroup('ledge')(after.state)
      ? 'ledge'
      : hitLate
        ? 'reset'
        : 'recovered'
}

const hitIndexesOn = (victim: Track, attacker: Track): number[] =>
  victim.frames.flatMap((f, i) => (i > 0 && f.percent > victim.frames[i - 1]!.percent && f.lastHitBy === attacker.index ? [i] : []))

export const wasHitRecently = ({ segment, victim, attacker }: OffstageSegment): boolean =>
  hitIndexesOn(victim, attacker).some((i) => i >= segment.start - deriveConfig.recoveryHitWindow && i <= segment.end)

export const deriveOffstage: Deriver = (ctx) =>
  offstageSegments(ctx).map((entry) => {
    const { segment, victim, attacker } = entry
    const frames = victim.frames.slice(segment.start, segment.end + 1)
    const first = frames[0]!
    return makeEvent('offstage', first.frame, victim.frames[segment.end]!.frame, {
      byPort: victim.port,
      onPort: attacker.port,
      pct: round(first.percent),
      outcome: endOutcome(entry),
      x: round(first.x),
      y: round(first.y),
      payload: {
        frames: frames.length,
        minY: round(Math.min(...frames.map((f) => f.y))),
        maxAbsX: round(Math.max(...frames.map((f: PlayerFrame) => Math.abs(f.x)))),
        hitBefore: wasHitRecently(entry),
        oppAirborne: attacker.frames[segment.start]!.airborne,
        oppPct: round(attacker.frames[segment.start]!.percent),
        jumpsAtStart: first.jumps,
      },
    })
  })

export const proximityFrames = (victim: Track, attacker: Track, segment: Segment): number =>
  victim.frames.slice(segment.start, segment.end + 1).filter((f, i) => distanceBetween(f, attacker.frames[segment.start + i]!) <= deriveConfig.edgeguardProximity).length
