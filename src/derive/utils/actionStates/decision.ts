import type { PlayerFrame } from '../../../parse/types.js'
import { optionOf, isDecisive } from './optionOf.js'

export const firstDecision = (frames: readonly PlayerFrame[], from: number, window: number, ignoredState: number | null): string | null => {
  const found = frames
    .slice(from, from + window + 1)
    .find((frame) => frame.state !== ignoredState && isDecisive(frame.state))
  return found === undefined ? null : optionOf(found.state)
}
