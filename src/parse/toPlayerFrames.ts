import type { FrameEntryType, ItemUpdateType, PostFrameUpdateType, PreFrameUpdateType } from '@slippi/slippi-js/node'
import type { ItemFrame, PlayerFrame, StageEventRow, Track } from './types.js'

type FrameMap = Record<number, FrameEntryType>

const FIRST_PLAYABLE_FRAME = -39

const n = (value: number | null | undefined): number => value ?? 0

const toPlayerFrame = (frame: number, pre: PreFrameUpdateType, post: PostFrameUpdateType): PlayerFrame => ({
  frame,
  x: n(post.positionX),
  y: n(post.positionY),
  facing: n(post.facingDirection),
  state: n(post.actionStateId),
  stateCounter: n(post.actionStateCounter),
  percent: n(post.percent),
  stocks: n(post.stocksRemaining),
  airborne: post.isAirborne ?? false,
  lastGroundId: n(post.lastGroundId),
  jumps: n(post.jumpsRemaining),
  lastAttack: n(post.lastAttackLanded),
  lastHitBy: post.lastHitBy ?? -1,
  hitlag: n(post.hitlagRemaining),
  shield: n(post.shieldSize),
  internalChar: n(post.internalCharacterId),
  lCancel: n(post.lCancelStatus),
  comboCount: n(post.currentComboCount),
  stickX: n(pre.joystickX),
  stickY: n(pre.joystickY),
  cStickX: n(pre.cStickX),
  cStickY: n(pre.cStickY),
  trigger: n(pre.trigger),
  buttons: n(pre.buttons),
})

export const playableFrameNumbers = (frames: FrameMap): number[] =>
  Object.keys(frames)
    .map(Number)
    .filter((frame) => frame >= FIRST_PLAYABLE_FRAME)
    .sort((a, b) => a - b)

const hasBothPlayers = (indexes: number[]) => (entry: FrameEntryType | undefined): boolean =>
  indexes.every((index) => entry?.players[index]?.post !== undefined && entry.players[index]?.pre !== undefined)

export const completeFrameNumbers = (frames: FrameMap, indexes: number[]): number[] =>
  playableFrameNumbers(frames).filter((frame) => hasBothPlayers(indexes)(frames[frame]))

export const toTrack = (frames: FrameMap, frameNumbers: number[]) => (port: number, index: number, charId: number): Track => ({
  port,
  index,
  charId,
  frames: frameNumbers.map((frame) => toPlayerFrame(frame, frames[frame]!.players[index]!.pre, frames[frame]!.players[index]!.post)),
})

const toItemFrame = (frame: number, item: ItemUpdateType): ItemFrame => ({
  frame,
  spawnId: n(item.spawnId),
  typeId: n(item.typeId),
  state: n(item.state),
  ownerPort: item.owner !== undefined && item.owner >= 0 && item.owner < 4 ? item.owner + 1 : null,
  x: n(item.positionX),
  y: n(item.positionY),
  facing: n(item.facingDirection),
  damage: n(item.damageTaken),
  missileType: n(item.missileType),
  chargePower: n(item.chargePower),
})

export const toItemFrames = (frames: FrameMap, frameNumbers: number[]): ItemFrame[] =>
  frameNumbers.flatMap((frame) => (frames[frame]?.items ?? []).map((item) => toItemFrame(frame, item)))

const stageEventType = (data: Record<string, unknown>): string =>
  'transformation' in data ? 'stadium_transformation' : 'blowDirection' in data || 'direction' in data ? 'whispy' : 'platform'

export const toStageEvents = (frames: FrameMap, frameNumbers: number[]): StageEventRow[] =>
  frameNumbers.flatMap((frame) =>
    (frames[frame]?.stageEvents ?? []).map((event) => {
      const data = event as unknown as Record<string, unknown>
      return { frame, type: stageEventType(data), data }
    }),
  )
