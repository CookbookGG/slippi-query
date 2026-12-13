type Range = readonly [number, number, number]

const RANGES: readonly Range[] = [
  [44, 44, 2], [45, 45, 3], [46, 46, 4], [47, 49, 5], [50, 50, 6], [51, 55, 7], [56, 56, 8], [57, 57, 9],
  [58, 62, 10], [63, 63, 11], [64, 64, 12], [65, 65, 13], [66, 66, 14], [67, 67, 15], [68, 68, 16], [69, 69, 17],
  [187, 187, 50], [195, 195, 50], [217, 217, 52], [219, 219, 53], [220, 220, 54], [221, 221, 55], [222, 222, 56],
  [258, 259, 62],
]

export const moveOfState = (state: number): number | null =>
  RANGES.find(([low, high]) => state >= low && state <= high)?.[2] ?? null
