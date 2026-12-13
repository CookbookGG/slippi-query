import { createHash } from 'node:crypto'

export const DERIVE_REVISION = 2

export const deriveConfig = Object.freeze({
  recoveryHitWindow: 120,
  selfDestructWindow: 300,
  edgeguardProximity: 40,
  edgeguardProximityFrames: 10,
  offstageMargin: 5,
  killWindow: 300,
  shortHopMaxKneeBendFrames: 3,
  decisionWindow: 60,
  exitWindow: 30,
  displacementFrames: 5,
  conversionKillLookahead: 180,
})

export const deriveVersion = (): string =>
  createHash('sha1').update(JSON.stringify({ revision: DERIVE_REVISION, config: deriveConfig })).digest('hex').slice(0, 12)
