export const CHARACTER_ALIASES: Record<string, string[]> = {
  'Captain Falcon': ['falcon', 'cf', 'captainfalcon'],
  'Donkey Kong': ['dk'],
  'Game & Watch': ['gnw', 'gameandwatch', 'gw'],
  'Ice Climbers': ['ics', 'iceclimbers', 'popo'],
  Jigglypuff: ['puff', 'jiggs', 'jigglypuff'],
  Ganondorf: ['ganon'],
  'Dr. Mario': ['doc', 'drmario'],
  'Young Link': ['ylink', 'yink', 'younglink'],
  Mewtwo: ['m2'],
  Pikachu: ['pika'],
}

export const STAGE_ALIASES: Record<number, string[]> = {
  2: ['fod', 'fountain'],
  3: ['ps', 'stadium', 'pokemon'],
  8: ['ys', 'yoshis', 'yoshi'],
  28: ['dl', 'dreamland'],
  31: ['bf', 'battlefield'],
  32: ['fd', 'finaldestination'],
}

export type MoveAlias = { alias: string; moveId: number; chars?: number[] }

const FOX_FALCO = [2, 20]

export const MOVE_ALIASES: MoveAlias[] = [
  { alias: 'jab', moveId: 2 }, { alias: 'jab1', moveId: 2 }, { alias: 'jab2', moveId: 3 }, { alias: 'jab3', moveId: 4 },
  { alias: 'rapidjab', moveId: 5 }, { alias: 'jabs', moveId: 5 }, { alias: 'dashattack', moveId: 6 }, { alias: 'da', moveId: 6 },
  { alias: 'ftilt', moveId: 7 }, { alias: 'utilt', moveId: 8 }, { alias: 'dtilt', moveId: 9 },
  { alias: 'fsmash', moveId: 10 }, { alias: 'usmash', moveId: 11 }, { alias: 'dsmash', moveId: 12 },
  { alias: 'nair', moveId: 13 }, { alias: 'fair', moveId: 14 }, { alias: 'bair', moveId: 15 }, { alias: 'uair', moveId: 16 }, { alias: 'dair', moveId: 17 },
  { alias: 'neutralb', moveId: 18 }, { alias: 'nb', moveId: 18 }, { alias: 'sideb', moveId: 19 }, { alias: 'upb', moveId: 20 }, { alias: 'downb', moveId: 21 },
  { alias: 'getupattack', moveId: 50 }, { alias: 'getupattackslow', moveId: 51 }, { alias: 'pummel', moveId: 52 },
  { alias: 'fthrow', moveId: 53 }, { alias: 'bthrow', moveId: 54 }, { alias: 'uthrow', moveId: 55 }, { alias: 'dthrow', moveId: 56 },
  { alias: 'edgeattack', moveId: 62 }, { alias: 'edgeattackslow', moveId: 61 },
  { alias: 'shine', moveId: 21, chars: FOX_FALCO }, { alias: 'laser', moveId: 18, chars: FOX_FALCO },
  { alias: 'firefox', moveId: 20, chars: [2] }, { alias: 'firebird', moveId: 20, chars: [20] },
  { alias: 'knee', moveId: 14, chars: [0] }, { alias: 'falconpunch', moveId: 18, chars: [0] },
  { alias: 'raptorboost', moveId: 19, chars: [0] }, { alias: 'falcondive', moveId: 20, chars: [0] },
  { alias: 'rest', moveId: 21, chars: [15] }, { alias: 'sing', moveId: 18, chars: [15] },
]
