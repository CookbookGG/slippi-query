import { moveName } from '../names/slippi.js'
import type { Deriver } from './types.js'
import { makeEvent } from './utils/event.js'

export const deriveConversions: Deriver = (ctx) =>
  ctx.conversions.map((conversion) => {
    const lastMove = conversion.moves[conversion.moves.length - 1]
    return makeEvent('conversion', conversion.startFrame, conversion.endFrame, {
      byPort: conversion.attackerPort,
      onPort: conversion.victimPort,
      moveId: conversion.moves[0]?.moveId ?? null,
      pct: conversion.startPercent,
      outcome: conversion.didKill ? 'kill' : 'dropped',
      payload: {
        openingType: conversion.openingType,
        hits: conversion.moves.reduce((total, move) => total + move.hitCount, 0),
        moveCount: conversion.moves.length,
        moves: conversion.moves.map((move) => moveName(move.moveId)),
        damage: conversion.endPercent - conversion.startPercent,
        startPct: conversion.startPercent,
        endPct: conversion.endPercent,
        didKill: conversion.didKill,
        lastMove: lastMove === undefined ? null : moveName(lastMove.moveId),
      },
    })
  })
