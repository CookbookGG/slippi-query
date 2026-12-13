import { readFileSync } from 'node:fs'
import type { SlippiGame, GameStartType } from '@slippi/slippi-js/node'
import { slippi } from './slippiJs.js'
import { toGameRecord } from './toGameRecord.js'
import { completeFrameNumbers, toItemFrames, toStageEvents, toTrack } from './toPlayerFrames.js'
import { toConversions, toStocks } from './toStats.js'
import type { ParsedGame, ReadResult } from './types.js'
import { MIN_REPLAY_VERSION, isOlderThan } from './utils/versions.js'

const skip = (reason: string): ReadResult => ({ kind: 'skip', reason })

const unsupportedReason = (settings: GameStartType | undefined): string | null => {
  if (settings === undefined) return 'no game settings'
  if (settings.players.length !== 2 || settings.isTeams) return 'not a 1v1 game (doubles or free-for-all)'
  if (settings.gameMode !== undefined && settings.gameMode !== 2 && settings.gameMode !== 8) return `unsupported game mode ${settings.gameMode}`
  if (isOlderThan(settings.slpVersion ?? '0.0.0', MIN_REPLAY_VERSION)) return `replay version ${settings.slpVersion} is older than ${MIN_REPLAY_VERSION}`
  return null
}

const buildGame = (path: string, game: SlippiGame, settings: GameStartType): ReadResult => {
  const frames = game.getFrames()
  const indexes = settings.players.map((player) => player.playerIndex)
  const frameNumbers = completeFrameNumbers(frames, indexes)
  if (frameNumbers.length === 0) return skip('no playable frames')
  const tracks = settings.players.map((player) =>
    toTrack(frames, frameNumbers)(player.port, player.playerIndex, player.characterId ?? -1),
  )
  const finalStocks = Object.fromEntries(tracks.map((track) => [track.index, track.frames[track.frames.length - 1]!.stocks]))
  const stats = game.getStats() ?? undefined
  const parsed: ParsedGame = {
    record: toGameRecord(path, settings, game.getMetadata(), game.getGameEnd(), frameNumbers[frameNumbers.length - 1]!, finalStocks),
    tracks,
    items: toItemFrames(frames, frameNumbers),
    stageEvents: toStageEvents(frames, frameNumbers),
    conversions: toConversions(stats, tracks),
    stocks: toStocks(stats, tracks),
  }
  return { kind: 'ok', game: parsed }
}

export const readReplay = (path: string): ReadResult => {
  try {
    const game = new slippi.SlippiGame(readFileSync(path))
    const settings = game.getSettings() ?? undefined
    const reason = unsupportedReason(settings)
    return reason !== null || settings === undefined ? skip(reason ?? 'no game settings') : buildGame(path, game, settings)
  } catch (error) {
    return skip(`unreadable replay: ${error instanceof Error ? error.message : String(error)}`)
  }
}
