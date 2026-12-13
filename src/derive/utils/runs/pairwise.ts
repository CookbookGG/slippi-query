export const pairwise = <T>(items: readonly T[]): [T, T][] =>
  items.slice(1).map((item, index): [T, T] => [items[index]!, item])
