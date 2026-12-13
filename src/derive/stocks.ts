import type { Deriver } from './types.js'
import { makeEvent } from './utils/event.js'

export const deriveStocks: Deriver = (ctx) =>
  ctx.stocks.map((stock) =>
    makeEvent('stock', stock.startFrame, stock.endFrame, {
      byPort: stock.port,
      onPort: ctx.tracks.find((track) => track.port !== stock.port)?.port ?? null,
      pct: stock.startPercent,
      outcome: stock.deathAnimation === null ? 'survived' : 'lost',
      payload: {
        stockNumber: stock.count,
        startPercent: stock.startPercent,
        endPercent: stock.endPercent,
        deathAnimation: stock.deathAnimation,
        frames: stock.endFrame - stock.startFrame,
      },
    }),
  )
