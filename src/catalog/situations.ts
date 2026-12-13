import { f, type EventKindSpec } from './types.js'

const RECOVERY_FIELDS = [
  f('pctStart', 'number', 'defender percent when offstage began'),
  f('attackerHits', 'number', 'hits by the attacker in the window'),
  f('attackerOffstage', 'boolean', 'attacker went offstage'),
  f('attackerOnLedge', 'boolean', 'attacker held the ledge (ledgehog)'),
  f('attackerNear', 'boolean', 'attacker stayed within 40 units for at least 10 frames'),
  f('offstageFrames', 'number', 'frames the defender was offstage'),
  f('offstageStartFrame', 'number', 'frame the defender went offstage'),
  f('jumpsAtStart', 'number', 'defender jumps remaining at start'),
]

const WITH_MOVES = [...RECOVERY_FIELDS, f('attackerMoves', 'string', 'move names the attacker hit with')]

const RECOVERY_OUTCOMES = ['recovered', 'ledge', 'kill', 'reset'] as const

export const SITUATION_KINDS: readonly EventKindSpec[] = [
  {
    kind: 'offstage',
    description: 'Every continuous stretch of a player being offstage (airborne beyond the ledge or below the stage).',
    by: 'player offstage', on: 'opponent', pct: 'own percent at start', outcome: RECOVERY_OUTCOMES,
    fields: [
      f('frames', 'number', 'duration'), f('minY', 'number', 'lowest y'), f('maxAbsX', 'number', 'furthest |x|'),
      f('hitBefore', 'boolean', 'was hit by the opponent within 120 frames before'), f('oppAirborne', 'boolean', 'opponent airborne at start'),
      f('oppPct', 'number', 'opponent percent'), f('jumpsAtStart', 'number', 'jumps remaining at start'),
    ],
  },
  {
    kind: 'offstage_after_hit',
    description: 'Offstage stretch that began within 120 frames of the defender being hit by the opponent. A factual segment only: it does not say whether the opponent applied pressure or whether the situation is an edgeguard. Decide that in the query from hits, moves, positions and frames.',
    by: 'opponent who hit the defender', on: 'defender who went offstage', pct: 'defender percent at offstage start', outcome: RECOVERY_OUTCOMES,
    fields: WITH_MOVES,
  },
  {
    kind: 'ledge_grab',
    description: 'A player held the ledge, from catching it to leaving it.',
    by: 'player on the ledge', on: 'opponent', stateId: 'cliff catch state', pct: 'own percent', outcome: ['getup', 'roll', 'attack', 'jump', 'drop', 'none'],
    fields: [
      f('ledgeOption', 'option', 'what the player did off the ledge', ['getup', 'roll', 'attack', 'jump', 'drop', 'none']),
      f('hangFrames', 'number', 'frames in cliff wait'), f('side', 'option', 'ledge side', ['left', 'right']),
      f('oppDistance', 'number', 'distance to the opponent'), f('oppOffstage', 'boolean', 'opponent airborne'),
      f('stocks', 'number', 'own stocks'), f('oppPct', 'number', 'opponent percent'),
    ],
  },
  {
    kind: 'tech',
    description: 'Tech or missed tech.',
    by: 'player teching', on: 'opponent', stateId: 'tech or down state', pct: 'own percent',
    outcome: ['tech_in_place', 'tech_forward', 'tech_back', 'wall_tech', 'wall_tech_jump', 'ceiling_tech', 'missed_tech_up', 'missed_tech_down'],
    fields: [
      f('techType', 'string', 'tech type'), f('stateName', 'string', 'state name'), f('missed', 'boolean', 'missed tech'),
      f('oppDistance', 'number', 'distance to opponent'), f('stickX', 'number', 'stick x'), f('stickY', 'number', 'stick y'),
    ],
  },
]
