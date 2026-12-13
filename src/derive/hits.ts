import { moveName } from '../names/slippi.js'
import { stateName } from '../names/states.js'
import type { PlayerFrame } from '../parse/types.js'
import { deriveConfig } from './config.js'
import type { Deriver, GameCtx, Perspective } from './types.js'
import { inGroup } from './utils/actionStates/groups.js'
import { firstDecision } from './utils/actionStates/decision.js'
import { makeEvent } from './utils/event.js'
import { isOffstage } from './utils/geometry/isOffstage.js'
import { perspectivesOf } from './utils/perspectives.js'
import { anyBetween, firstIndexFrom } from './utils/runs/firstAfter.js'
import { round } from './utils/rounding.js'

const hitIndexes = (victim: PlayerFrame[]): number[] =>
  victim.flatMap((frame, index) => (index > 0 && frame.percent > victim[index - 1]!.percent ? [index] : []))

const killed = (victim: PlayerFrame[], index: number): boolean => {
  const death = firstIndexFrom(victim, index + 1, index + deriveConfig.selfDestructWindow, (frame, i) => frame.stocks < victim[i - 1]!.stocks)
  return death >= 0 && !anyBetween(victim, index + 1, death, (frame, i) => frame.percent > victim[i - 1]!.percent)
}

const displacement = (victim: PlayerFrame[], index: number) => {
  const later = victim[Math.min(victim.length - 1, index + deriveConfig.displacementFrames)]!
  return { dx: round(later.x - victim[index]!.x), dy: round(later.y - victim[index]!.y) }
}

const sourceOf = (attacker: Perspective['me'], lastHitBy: number): 'opponent' | 'self' | 'other' =>
  lastHitBy === attacker.index ? 'opponent' : lastHitBy < 0 ? 'other' : 'self'

const hitEvent = (ctx: GameCtx, { me: victim, opp: attacker }: Perspective, index: number) => {
  const now = victim.frames[index]!
  const before = victim.frames[index - 1]!
  const attackerFrame = attacker.frames[index]!
  const moveId = attackerFrame.lastAttack
  const displaced = displacement(victim.frames, index)
  const known = sourceOf(attacker, now.lastHitBy)
  return makeEvent('hit', now.frame, now.frame, {
    byPort: known === 'opponent' ? attacker.port : null,
    onPort: victim.port,
    moveId,
    stateId: attackerFrame.state,
    pct: round(before.percent),
    x: round(now.x),
    y: round(now.y),
    payload: {
      moveName: moveName(moveId),
      damage: round(now.percent - before.percent),
      pctBefore: round(before.percent),
      pctAfter: round(now.percent),
      attackerX: round(attackerFrame.x),
      attackerY: round(attackerFrame.y),
      victimX: round(now.x),
      victimY: round(now.y),
      attackerState: stateName(attackerFrame.state),
      victimStateBefore: stateName(before.state),
      attackerAirborne: attackerFrame.airborne,
      victimAirborne: before.airborne,
      offstage: isOffstage(ctx.geometry)(now),
      attackerOffstage: isOffstage(ctx.geometry)(attackerFrame),
      attackerFacing: attackerFrame.facing,
      victimFacing: now.facing,
      source: known,
      sourceId: now.lastHitBy,
      hitlag: attackerFrame.hitlag,
      kill: killed(victim.frames, index),
      exitAction: firstDecision(victim.frames, index + 1, deriveConfig.exitWindow + 60, null) ?? 'none',
      nextAction: firstDecision(attacker.frames, index + 1, deriveConfig.decisionWindow, attackerFrame.state) ?? 'none',
      displacementX: displaced.dx,
      displacementY: displaced.dy,
      combo: attackerFrame.comboCount,
    },
  })
}

export const deriveHits: Deriver = (ctx) =>
  perspectivesOf(ctx).flatMap((perspective) => hitIndexes(perspective.me.frames).map((index) => hitEvent(ctx, perspective, index)))

const shieldedIndexes = (attacker: PlayerFrame[], victim: PlayerFrame[]): number[] =>
  attacker.flatMap((frame, index) =>
    index > 0 &&
    frame.hitlag > 0 &&
    attacker[index - 1]!.hitlag === 0 &&
    inGroup('shield')(victim[index]!.state) &&
    victim[index]!.percent === victim[index - 1]!.percent
      ? [index]
      : [],
  )

export const deriveShieldHits: Deriver = (ctx) =>
  perspectivesOf(ctx).flatMap(({ me: attacker, opp: victim }) =>
    shieldedIndexes(attacker.frames, victim.frames).map((index) => {
      const frame = attacker.frames[index]!
      return makeEvent('shield_hit', frame.frame, frame.frame, {
        byPort: attacker.port,
        onPort: victim.port,
        moveId: frame.lastAttack,
        stateId: frame.state,
        pct: round(victim.frames[index]!.percent),
        x: round(victim.frames[index]!.x),
        y: round(victim.frames[index]!.y),
        payload: {
          moveName: moveName(frame.lastAttack),
          attackerState: stateName(frame.state),
          shieldSize: round(victim.frames[index]!.shield),
          hitlag: frame.hitlag,
        },
      })
    }),
  )
