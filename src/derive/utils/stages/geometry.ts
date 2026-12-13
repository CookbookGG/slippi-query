export type StageGeometry = {
  ledgeX: number
  floorY: number
  blastLeft: number
  blastRight: number
  blastTop: number
  blastBottom: number
}

const DEFAULT: StageGeometry = { ledgeX: 70, floorY: 0, blastLeft: -230, blastRight: 230, blastTop: 190, blastBottom: -110 }

const GEOMETRY: Record<number, StageGeometry> = {
  2: { ledgeX: 63.35, floorY: 0, blastLeft: -198.75, blastRight: 198.75, blastTop: 202.5, blastBottom: -146.25 },
  3: { ledgeX: 87.75, floorY: 0, blastLeft: -230, blastRight: 230, blastTop: 180, blastBottom: -111 },
  8: { ledgeX: 56, floorY: 0, blastLeft: -175.7, blastRight: 175.7, blastTop: 168, blastBottom: -91 },
  28: { ledgeX: 77.27, floorY: 0, blastLeft: -255, blastRight: 255, blastTop: 250, blastBottom: -123 },
  31: { ledgeX: 68.4, floorY: 0, blastLeft: -224, blastRight: 224, blastTop: 200, blastBottom: -108.8 },
  32: { ledgeX: 85.57, floorY: 0, blastLeft: -246, blastRight: 246, blastTop: 188, blastBottom: -140 },
}

export const geometryOf = (stageId: number): StageGeometry => GEOMETRY[stageId] ?? DEFAULT
