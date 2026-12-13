export const MIN_REPLAY_VERSION = '2.0.0'

const parts = (version: string): number[] => version.split('.').map((part) => Number(part) || 0)

export const isOlderThan = (version: string, minimum: string): boolean => {
  const [a, b] = [parts(version), parts(minimum)]
  const firstDifference = [0, 1, 2].map((i) => (a[i] ?? 0) - (b[i] ?? 0)).find((diff) => diff !== 0)
  return (firstDifference ?? 0) < 0
}
