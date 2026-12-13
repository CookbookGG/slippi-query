import type { StatsType } from '@slippi/slippi-js/node'
import type { ConversionRecord, StockRecord, Track } from './types.js'

const portOfIndex = (tracks: Track[]) => (index: number | undefined): number | null =>
  tracks.find((track) => track.index === index)?.port ?? null

export const toConversions = (stats: StatsType | undefined, tracks: Track[]): ConversionRecord[] =>
  (stats?.conversions ?? []).map((conversion) => ({
    victimPort: portOfIndex(tracks)(conversion.playerIndex) ?? 0,
    attackerPort: portOfIndex(tracks)(conversion.lastHitBy),
    startFrame: conversion.startFrame,
    endFrame: conversion.endFrame ?? conversion.startFrame,
    startPercent: conversion.startPercent,
    endPercent: conversion.endPercent ?? conversion.currentPercent,
    openingType: conversion.openingType,
    didKill: conversion.didKill,
    moves: conversion.moves.map(({ frame, moveId, hitCount, damage }) => ({ frame, moveId, hitCount, damage })),
  }))

export const toStocks = (stats: StatsType | undefined, tracks: Track[]): StockRecord[] =>
  (stats?.stocks ?? []).map((stock) => ({
    port: portOfIndex(tracks)(stock.playerIndex) ?? 0,
    count: stock.count,
    startFrame: stock.startFrame,
    endFrame: stock.endFrame ?? stock.startFrame,
    startPercent: stock.startPercent,
    endPercent: stock.endPercent ?? stock.currentPercent,
    deathAnimation: stock.deathAnimation ?? null,
  }))
