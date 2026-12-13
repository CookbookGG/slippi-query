import type { EventRow } from '../types.js'

export type EventInit = Partial<Omit<EventRow, 'kind' | 'startFrame' | 'endFrame'>>

export const makeEvent = (kind: string, startFrame: number, endFrame: number, init: EventInit = {}): EventRow => ({
  kind,
  startFrame,
  endFrame,
  byPort: null,
  onPort: null,
  byChar: null,
  onChar: null,
  moveId: null,
  stateId: null,
  pct: null,
  outcome: null,
  x: null,
  y: null,
  payload: {},
  ...init,
})
