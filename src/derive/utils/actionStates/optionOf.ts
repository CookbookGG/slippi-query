import { inGroup } from './groups.js'

type Rule = readonly [(state: number) => boolean, string]

const between = (low: number, high: number) => (state: number) => state >= low && state <= high

const RULES: readonly Rule[] = [
  [inGroup('dead'), 'dead'],
  [inGroup('rebirth'), 'rebirth'],
  [between(14, 14), 'idle'],
  [between(15, 17), 'walk'],
  [between(18, 19), 'turn'],
  [between(20, 20), 'dash'],
  [between(21, 23), 'run'],
  [between(24, 24), 'jumpsquat'],
  [between(25, 28), 'jump'],
  [between(29, 37), 'fall'],
  [between(39, 41), 'crouch'],
  [between(42, 43), 'landing'],
  [between(70, 74), 'landing'],
  [between(65, 69), 'aerial'],
  [between(44, 64), 'attack'],
  [inGroup('damageFall'), 'damage'],
  [inGroup('damage'), 'damage'],
  [between(178, 182), 'shield'],
  [between(183, 186), 'down'],
  [between(187, 188), 'getup_attack'],
  [between(189, 190), 'getup_roll'],
  [between(191, 194), 'down'],
  [between(195, 196), 'getup_attack'],
  [between(197, 198), 'getup_roll'],
  [between(199, 199), 'tech_in_place'],
  [between(200, 201), 'tech_roll'],
  [between(202, 204), 'tech_wall'],
  [inGroup('shieldBreak'), 'shield_break'],
  [inGroup('grab'), 'grab'],
  [inGroup('throw'), 'throw'],
  [inGroup('captured'), 'captured'],
  [inGroup('thrown'), 'thrown'],
  [between(233, 234), 'roll'],
  [between(235, 235), 'spotdodge'],
  [between(236, 236), 'airdodge'],
  [between(252, 253), 'ledge_hang'],
  [between(254, 255), 'ledge_getup'],
  [between(256, 257), 'ledge_roll'],
  [between(258, 259), 'ledge_attack'],
  [between(260, 263), 'ledge_jump'],
  [between(264, 265), 'taunt'],
  [inGroup('special'), 'special'],
]

export const optionOf = (state: number): string => RULES.find(([matches]) => matches(state))?.[1] ?? 'other'

const PASSIVE_OPTIONS = ['idle', 'fall', 'landing', 'damage', 'captured', 'thrown', 'dead', 'rebirth', 'ledge_hang', 'down', 'shield_break', 'walk', 'crouch', 'turn', 'taunt', 'other']

export const isDecisive = (state: number): boolean => !PASSIVE_OPTIONS.includes(optionOf(state))
