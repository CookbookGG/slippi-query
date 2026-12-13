import type { PlayerFrame } from '../../../parse/types.js'
import { deriveConfig } from '../../config.js'
import { inGroup } from '../actionStates/groups.js'
import type { StageGeometry } from '../stages/geometry.js'

const excluded = (state: number): boolean => inGroup('ledge')(state) || inGroup('dead')(state) || inGroup('rebirth')(state)

export const isOffstage = (geometry: StageGeometry) => (frame: PlayerFrame): boolean =>
  frame.airborne &&
  !excluded(frame.state) &&
  (Math.abs(frame.x) > geometry.ledgeX || frame.y < geometry.floorY - deriveConfig.offstageMargin)

export const distanceBetween = (a: PlayerFrame, b: PlayerFrame): number => Math.hypot(a.x - b.x, a.y - b.y)
