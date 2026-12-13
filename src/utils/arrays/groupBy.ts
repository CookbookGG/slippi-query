export const groupBy = <T>(keyOf: (item: T) => string) => (items: readonly T[]): Record<string, T[]> =>
  items.reduce<Record<string, T[]>>(
    (groups, item) => ({ ...groups, [keyOf(item)]: [...(groups[keyOf(item)] ?? []), item] }),
    {},
  )
