import type { Deriver } from './types.js'
import { makeEvent } from './utils/event.js'

export const deriveStageEvents: Deriver = (ctx) =>
  ctx.stageEvents.map((event) =>
    makeEvent('stage_event', event.frame, event.frame, { outcome: event.type, payload: { type: event.type, data: event.data } }),
  )
