import { clamp } from '../utils/arrays/basics.js'

export const FIRST_FRAME = -123

export type ClipRange = { startFrame: number; endFrame: number }

export const toClipRange = (start: number, end: number, padBefore: number, padAfter: number, lastFrame: number | undefined): ClipRange => ({
  startFrame: Math.max(FIRST_FRAME, Math.trunc(start - padBefore)),
  endFrame: lastFrame === undefined ? Math.trunc(end + padAfter) : clamp(Math.trunc(end + padAfter), FIRST_FRAME, lastFrame),
})
