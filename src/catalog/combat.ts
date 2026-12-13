import { OPTION_VALUES } from './options.js'
import { f, type EventKindSpec } from './types.js'

export const COMBAT_KINDS: readonly EventKindSpec[] = [
  {
    kind: 'hit',
    description: 'Victim percent increased on this frame. One row per hit landed; the same row is the hit received by the victim.',
    by: 'attacker (null when the damage source is not the opponent)',
    on: 'victim',
    moveId: 'move id of the attack (attacker lastAttackLanded on the hit frame)',
    stateId: 'attacker action state',
    pct: 'victim percent before the hit',
    fields: [
      f('moveName', 'string', 'short move name'),
      f('damage', 'number', 'percent added'),
      f('pctBefore', 'number', 'victim percent before'),
      f('pctAfter', 'number', 'victim percent after'),
      f('attackerX', 'number', 'attacker x'), f('attackerY', 'number', 'attacker y'),
      f('victimX', 'number', 'victim x'), f('victimY', 'number', 'victim y'),
      f('attackerState', 'string', 'attacker action state name'),
      f('victimStateBefore', 'string', 'victim action state name before the hit'),
      f('attackerAirborne', 'boolean', 'attacker was airborne'),
      f('victimAirborne', 'boolean', 'victim was airborne before the hit'),
      f('offstage', 'boolean', 'victim was offstage'),
      f('attackerOffstage', 'boolean', 'attacker was offstage'),
      f('attackerFacing', 'number', 'attacker facing'), f('victimFacing', 'number', 'victim facing'),
      f('source', 'option', 'who caused the damage', ['opponent', 'self', 'other']),
      f('sourceId', 'number', 'raw lastHitBy value'),
      f('hitlag', 'number', 'attacker hitlag frames'),
      f('kill', 'boolean', 'victim lost a stock within 300 frames with no further hit in between'),
      f('exitAction', 'option', 'first decisive action the victim took after hitstun', OPTION_VALUES),
      f('nextAction', 'option', 'first decisive action the attacker took afterwards', OPTION_VALUES),
      f('displacementX', 'number', 'victim x displacement over 5 frames after the hit (knockback proxy)'),
      f('displacementY', 'number', 'victim y displacement over 5 frames after the hit'),
      f('combo', 'number', 'attacker combo counter'),
    ],
  },
  {
    kind: 'shield_hit',
    description: 'Attack that connected with a shielding victim (attacker entered hitlag, victim percent unchanged).',
    by: 'attacker', on: 'shielding victim', moveId: 'attack move id', stateId: 'attacker action state', pct: 'victim percent',
    fields: [
      f('moveName', 'string', 'short move name'), f('attackerState', 'string', 'attacker state name'),
      f('shieldSize', 'number', 'victim shield size'), f('hitlag', 'number', 'attacker hitlag'),
    ],
  },
  {
    kind: 'death',
    description: 'A player lost a stock.',
    by: 'killer (null on self destruct)', on: 'player who died', moveId: 'killing move id', stateId: 'death action state', pct: 'victim percent at death',
    outcome: ['killed', 'self_destruct'],
    fields: [
      f('pctAtDeath', 'number', 'percent at death'), f('stocksLeft', 'number', 'stocks remaining after'),
      f('selfDestruct', 'boolean', 'no hit by the opponent within 300 frames'),
      f('lastMove', 'string', 'killing move name'), f('lastHitBy', 'number', 'raw lastHitBy'),
      f('deathState', 'string', 'death action state name'), f('direction', 'option', 'blast zone', ['up', 'down', 'left', 'right', 'unknown']),
      f('framesSinceLastHit', 'number', 'frames since the last damage taken'),
    ],
  },
  {
    kind: 'stock',
    description: 'One stock of one player from the slippi-js stock stats.',
    by: 'stock owner', on: 'opponent', pct: 'percent at stock start', outcome: ['lost', 'survived'],
    fields: [
      f('stockNumber', 'number', 'stocks remaining at this stock'), f('startPercent', 'number', 'percent at start'),
      f('endPercent', 'number', 'percent at end'), f('deathAnimation', 'state', 'death animation state'), f('frames', 'number', 'duration'),
    ],
  },
  {
    kind: 'conversion',
    description: 'Opening plus follow-up hits until the victim recovered or died (slippi-js conversions).',
    by: 'attacker', on: 'victim', moveId: 'first move id', pct: 'victim percent at start', outcome: ['kill', 'dropped'],
    fields: [
      f('openingType', 'string', 'neutral-win, counter-attack or trade'), f('hits', 'number', 'hit count'), f('moveCount', 'number', 'move count'),
      f('damage', 'number', 'total damage'), f('startPct', 'number', 'start percent'), f('endPct', 'number', 'end percent'),
      f('didKill', 'boolean', 'ended in a kill'), f('lastMove', 'string', 'last move name'),
    ],
  },
  {
    kind: 'grab',
    description: 'Victim entered a captured state.',
    by: 'grabber', on: 'victim', moveId: 'throw move id if thrown', pct: 'victim percent', outcome: ['thrown', 'escaped'],
    fields: [
      f('throw', 'string', 'throw move name'), f('pummels', 'number', 'pummel count'), f('heldFrames', 'number', 'frames held'),
      f('grabberAirborne', 'boolean', 'grabber airborne (air grab)'), f('grabberState', 'state', 'grabber state at grab'),
    ],
  },
]
