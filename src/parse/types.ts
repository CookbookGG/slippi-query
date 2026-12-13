export type PlayerFrame = {
  frame: number
  x: number
  y: number
  facing: number
  state: number
  stateCounter: number
  percent: number
  stocks: number
  airborne: boolean
  lastGroundId: number
  jumps: number
  lastAttack: number
  lastHitBy: number
  hitlag: number
  shield: number
  internalChar: number
  lCancel: number
  comboCount: number
  stickX: number
  stickY: number
  cStickX: number
  cStickY: number
  trigger: number
  buttons: number
}

export type Track = { port: number; index: number; charId: number; frames: PlayerFrame[] }

export type ItemFrame = {
  frame: number
  spawnId: number
  typeId: number
  state: number
  ownerPort: number | null
  x: number
  y: number
  facing: number
  damage: number
  missileType: number
  chargePower: number
}

export type StageEventRow = { frame: number; type: string; data: Record<string, unknown> }

export type PlayerRecord = {
  port: number
  index: number
  charId: number
  costume: number
  tag: string
  name: string
  code: string
  startStocks: number
  meta: Record<string, unknown>
}

export type GameRecord = {
  path: string
  replayVersion: string
  startAt: string | null
  platform: string | null
  stageId: number
  durationFrames: number
  endMethod: string
  winnerPort: number | null
  meta: Record<string, unknown>
  players: PlayerRecord[]
}

export type MoveLanded = { frame: number; moveId: number; hitCount: number; damage: number }

export type ConversionRecord = {
  victimPort: number
  attackerPort: number | null
  startFrame: number
  endFrame: number
  startPercent: number
  endPercent: number
  openingType: string
  didKill: boolean
  moves: MoveLanded[]
}

export type StockRecord = {
  port: number
  count: number
  startFrame: number
  endFrame: number
  startPercent: number
  endPercent: number
  deathAnimation: number | null
}

export type ParsedGame = {
  record: GameRecord
  tracks: Track[]
  items: ItemFrame[]
  stageEvents: StageEventRow[]
  conversions: ConversionRecord[]
  stocks: StockRecord[]
}

export type ReadResult = { kind: 'ok'; game: ParsedGame } | { kind: 'skip'; reason: string }
