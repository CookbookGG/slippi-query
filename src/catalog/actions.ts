import { OPTION_VALUES } from './options.js'
import { f, type EventKindSpec } from './types.js'

const OPP_DISTANCE = f('oppDistance', 'number', 'distance to the opponent at start')

const ACTOR = { by: 'acting player', on: 'opponent', pct: 'own percent' } as const

export const ACTION_KINDS: readonly EventKindSpec[] = [
  {
    kind: 'state_change',
    description: 'One row per contiguous action state of a player (state id and name, with duration).',
    ...ACTOR, stateId: 'action state id',
    fields: [
      f('stateName', 'string', 'state name'), f('fromState', 'state', 'previous state id'), f('fromStateName', 'string', 'previous state name'),
      f('option', 'option', 'coarse action label', OPTION_VALUES), f('airborne', 'boolean', 'airborne'), f('facing', 'number', 'facing'),
      f('frames', 'number', 'duration'), f('stocks', 'number', 'stocks'),
    ],
  },
  {
    kind: 'move',
    description: 'Every attack, aerial, special, throw or pummel state a player entered, whether or not it hit.',
    ...ACTOR, moveId: 'move id (null for character specials)', stateId: 'attack action state', outcome: ['landed', 'whiffed'],
    fields: [
      f('moveName', 'string', 'move name, special for character specials'), f('stateName', 'string', 'state name'), f('group', 'string', 'option group'),
      f('airborne', 'boolean', 'airborne'), f('facing', 'number', 'facing'), f('frames', 'number', 'duration'),
      f('oppPct', 'number', 'opponent percent'), f('special', 'boolean', 'character specific special'),
    ],
  },
  {
    kind: 'shield',
    description: 'A shield run, from shield on to shield off.',
    ...ACTOR, stateId: 'first shield state',
    fields: [
      f('frames', 'number', 'duration'), f('startSize', 'number', 'shield size at start'), f('minSize', 'number', 'smallest shield size'),
      f('hitlagFrames', 'number', 'frames in hitlag (shield took a hit)'), OPP_DISTANCE, f('oppState', 'state', 'opponent state at start'),
    ],
  },
  ...(['roll', 'spotdodge', 'airdodge'] as const).map(
    (kind): EventKindSpec => ({
      kind,
      description: `${kind} state run.`,
      ...ACTOR,
      stateId: 'dodge state',
      outcome: kind === 'airdodge' ? ['landed_cancel', 'air'] : ['left', 'right'],
      fields: [
        f('frames', 'number', 'duration'), f('stickX', 'number', 'stick x at start'), f('stickY', 'number', 'stick y at start (airdodge angle)'),
        f('airborne', 'boolean', 'airborne'), f('direction', 'string', 'roll direction'), f('endX', 'number', 'end x'), f('endY', 'number', 'end y'),
        OPP_DISTANCE, f('landedAfter', 'boolean', 'grounded right after'),
      ],
    }),
  ),
  {
    kind: 'jump',
    description: 'Ground jump or aerial jump.',
    ...ACTOR, stateId: 'jump state', outcome: ['short_hop', 'full_hop', 'aerial'],
    fields: [
      f('aerial', 'boolean', 'double jump'), f('kneeBendFrames', 'number', 'jumpsquat frames'), f('direction', 'string', 'forward or backward'),
      f('jumpsLeft', 'number', 'jumps remaining'), f('stateName', 'string', 'state name'), f('stickX', 'number', 'stick x'),
    ],
  },
  {
    kind: 'landing',
    description: 'Transition from airborne to grounded.',
    ...ACTOR, stateId: 'landing state', outcome: ['aerial', 'plain'],
    fields: [
      f('fromState', 'string', 'state before landing'), f('landingState', 'string', 'state after landing'),
      f('fallSpeedY', 'number', 'y change on the landing frame'), f('stickY', 'number', 'stick y'), f('groundId', 'number', 'ground id'),
    ],
  },
  {
    kind: 'l_cancel',
    description: 'An l-cancel attempt result on an aerial landing.',
    ...ACTOR, outcome: ['success', 'fail'],
    fields: [f('success', 'boolean', 'l-cancel succeeded'), f('trigger', 'number', 'trigger'), f('buttons', 'number', 'buttons')],
  },
  ...(['dash', 'turnaround'] as const).map(
    (kind): EventKindSpec => ({
      kind,
      description: kind === 'dash' ? 'Dash state run.' : 'Turn state run (turnaround).',
      ...ACTOR,
      stateId: 'state',
      outcome: ['left', 'right'],
      fields: [
        f('frames', 'number', 'duration'), f('stickX', 'number', 'stick x'), f('facing', 'number', 'facing'),
        f('fromState', 'string', 'previous state name'), OPP_DISTANCE,
      ],
    }),
  ),
]
