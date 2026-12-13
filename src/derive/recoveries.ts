import { moveName } from '../names/slippi.js'
import { deriveConfig } from './config.js'
import type { Deriver } from './types.js'
import { inGroup } from './utils/actionStates/groups.js'
import { makeEvent } from './utils/event.js'
import { isOffstage } from './utils/geometry/isOffstage.js'
import { anyBetween } from './utils/runs/firstAfter.js'
import { round } from './utils/rounding.js'
import { endOutcome, offstageSegments, proximityFrames, wasHitRecently, type OffstageSegment } from './offstage.js'
import type { GameCtx } from './types.js'

const window = ({ segment }: OffstageSegment) => ({ from: Math.max(0, segment.start - deriveConfig.recoveryHitWindow), to: segment.end })

const attackerHitIndexes = ({ victim, attacker }: OffstageSegment, from: number, to: number): number[] =>
  victim.frames.flatMap((f, i) => (i >= from && i <= to && i > 0 && f.percent > victim.frames[i - 1]!.percent && f.lastHitBy === attacker.index ? [i] : []))

const recoveryFacts = (ctx: GameCtx, entry: OffstageSegment) => {
  const { from, to } = window(entry)
  const { victim, attacker } = entry
  const hits = attackerHitIndexes(entry, from, to)
  const attackerOffstage = anyBetween(attacker.frames, from, to, isOffstage(ctx.geometry))
  const attackerOnLedge = anyBetween(attacker.frames, from, to, (f) => inGroup('ledge')(f.state))
  const near = proximityFrames(victim, attacker, entry.segment) >= deriveConfig.edgeguardProximityFrames
  return {
    hits,
    attackerOffstage,
    attackerOnLedge,
    near,
  }
}

const toEvent = (ctx: GameCtx, entry: OffstageSegment) => {
  const { segment, victim, attacker } = entry
  const facts = recoveryFacts(ctx, entry)
  const first = victim.frames[segment.start]!
  return makeEvent('offstage_after_hit', victim.frames[window(entry).from]!.frame, victim.frames[segment.end]!.frame, {
    byPort: attacker.port,
    onPort: victim.port,
    pct: round(first.percent),
    outcome: endOutcome(entry),
    x: round(first.x),
    y: round(first.y),
    payload: {
      pctStart: round(first.percent),
      attackerHits: facts.hits.length,
      attackerMoves: facts.hits.map((i) => moveName(attacker.frames[i]!.lastAttack)),
      attackerOffstage: facts.attackerOffstage,
      attackerOnLedge: facts.attackerOnLedge,
      attackerNear: facts.near,
      offstageFrames: segment.end - segment.start + 1,
      offstageStartFrame: first.frame,
      jumpsAtStart: first.jumps,
    },
  })
}

const recoveryEntries = (ctx: GameCtx): OffstageSegment[] => offstageSegments(ctx).filter(wasHitRecently)

export const deriveOffstageAfterHit: Deriver = (ctx) => recoveryEntries(ctx).map((entry) => toEvent(ctx, entry))
