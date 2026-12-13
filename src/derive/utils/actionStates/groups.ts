export type StateRange = readonly [number, number]

export const GROUPS = {
  dead: [0, 10],
  rebirth: [12, 13],
  damage: [75, 91],
  damageFall: [38, 38],
  shield: [178, 182],
  down: [183, 198],
  tech: [199, 204],
  shieldBreak: [205, 211],
  grab: [212, 218],
  throw: [219, 222],
  captured: [223, 232],
  thrown: [239, 243],
  ledge: [252, 263],
  attack: [44, 69],
  special: [341, 1000],
} as const satisfies Record<string, StateRange>

export type GroupName = keyof typeof GROUPS

export const inGroup = (group: GroupName) => (state: number): boolean => state >= GROUPS[group][0] && state <= GROUPS[group][1]

export const isHitstunLike = (state: number): boolean =>
  inGroup('damage')(state) || inGroup('damageFall')(state) || inGroup('captured')(state) || inGroup('thrown')(state) || inGroup('shieldBreak')(state)
