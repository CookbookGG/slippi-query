export const firstIndexFrom = <T>(items: readonly T[], from: number, to: number, predicate: (item: T, index: number) => boolean): number =>
  items.findIndex((item, index) => index >= from && index <= to && predicate(item, index))

export const firstAfter = <T>(items: readonly T[], from: number, window: number, predicate: (item: T, index: number) => boolean): T | undefined => {
  const index = firstIndexFrom(items, from, from + window, predicate)
  return index < 0 ? undefined : items[index]
}

export const anyBetween = <T>(items: readonly T[], from: number, to: number, predicate: (item: T, index: number) => boolean): boolean =>
  firstIndexFrom(items, from, to, predicate) >= 0
