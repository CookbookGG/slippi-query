export type Run<K> = { start: number; end: number; key: K }

export const runsOf = <T, K>(keyOf: (item: T) => K) => (items: readonly T[]): Run<K>[] =>
  items.reduce<Run<K>[]>((runs, item, index) => {
    const key = keyOf(item)
    const previous = runs[runs.length - 1]
    return previous !== undefined && previous.key === key
      ? [...runs.slice(0, -1), { ...previous, end: index }]
      : [...runs, { start: index, end: index, key }]
  }, [])
