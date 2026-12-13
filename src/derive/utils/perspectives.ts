import type { GameCtx, Perspective } from '../types.js'

export const perspectivesOf = (ctx: GameCtx): Perspective[] => {
  const [first, second] = ctx.tracks
  return first !== undefined && second !== undefined
    ? [
        { me: first, opp: second },
        { me: second, opp: first },
      ]
    : []
}

export const portOfIndex = (ctx: GameCtx, index: number): number | null => ctx.tracks.find((track) => track.index === index)?.port ?? null
