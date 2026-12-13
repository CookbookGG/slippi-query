import type { GameEndType, GameStartType, MetadataType, PlayerType } from '@slippi/slippi-js/node'
import type { GameRecord, PlayerRecord } from './types.js'

const END_METHODS: Record<number, string> = { 0: 'unresolved', 1: 'timeout', 2: 'game', 3: 'resolved', 7: 'no_contest' }

const toPlayerRecord = (player: PlayerType, metadata: MetadataType | undefined): PlayerRecord => ({
  port: player.port,
  index: player.playerIndex,
  charId: player.characterId ?? -1,
  costume: player.characterColor ?? 0,
  tag: player.nametag ?? '',
  name: player.displayName || metadata?.players?.[player.playerIndex]?.names?.netplay || '',
  code: player.connectCode || metadata?.players?.[player.playerIndex]?.names?.code || '',
  startStocks: player.startStocks ?? 4,
  meta: {
    type: player.type,
    cpuLevel: player.cpuLevel,
    handicap: player.handicap,
    teamId: player.teamId,
    controllerFix: player.controllerFix,
    offenseRatio: player.offenseRatio,
    defenseRatio: player.defenseRatio,
    modelScale: player.modelScale,
    metal: player.metal,
    invisible: player.invisible,
    lowGravity: player.lowGravity,
    userId: player.userId,
  },
})

const endMethodOf = (end: GameEndType | undefined): string =>
  end === undefined
    ? 'unknown'
    : (end.lrasInitiatorIndex ?? -1) >= 0
      ? 'lras'
      : (END_METHODS[end.gameEndMethod ?? -1] ?? 'unknown')

export const winnerPortOf = (
  end: GameEndType | undefined,
  players: PlayerRecord[],
  finalStocks: Record<number, number>,
): number | null => {
  const placed = end?.placements?.find((placement) => placement.position === 0)
  if (placed !== undefined) return players.find((p) => p.index === placed.playerIndex)?.port ?? null
  const [first, second] = [...players].sort((a, b) => (finalStocks[b.index] ?? 0) - (finalStocks[a.index] ?? 0))
  return first !== undefined && second !== undefined && (finalStocks[first.index] ?? 0) > (finalStocks[second.index] ?? 0)
    ? first.port
    : null
}

export const toGameRecord = (
  path: string,
  settings: GameStartType,
  metadata: MetadataType | undefined,
  end: GameEndType | undefined,
  durationFrames: number,
  finalStocks: Record<number, number>,
): GameRecord => {
  const players = settings.players.map((player) => toPlayerRecord(player, metadata))
  return {
    path,
    replayVersion: settings.slpVersion ?? '0.0.0',
    startAt: metadata?.startAt ?? null,
    platform: metadata?.playedOn ?? null,
    stageId: settings.stageId ?? -1,
    durationFrames,
    endMethod: endMethodOf(end),
    winnerPort: winnerPortOf(end, players, finalStocks),
    players,
    meta: {
      gameMode: settings.gameMode,
      inGameMode: settings.inGameMode,
      timerType: settings.timerType,
      startingTimerSeconds: settings.startingTimerSeconds,
      itemSpawnBehavior: settings.itemSpawnBehavior,
      enabledItems: settings.enabledItems,
      isPAL: settings.isPAL,
      isFrozenPS: settings.isFrozenPS,
      friendlyFireEnabled: settings.friendlyFireEnabled,
      isTeams: settings.isTeams,
      randomSeed: settings.randomSeed,
      scene: settings.scene,
      consoleNick: metadata?.consoleNick,
      matchInfo: settings.matchInfo,
      damageRatio: settings.gameInfoBlock?.damageRatio,
      bombRainEnabled: settings.gameInfoBlock?.bombRainEnabled,
    },
  }
}
