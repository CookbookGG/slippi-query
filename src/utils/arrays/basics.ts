export const range = (count: number): number[] => Array.from({ length: Math.max(0, count) }, (_, i) => i)

export const last = <T>(items: readonly T[]): T | undefined => items[items.length - 1]

export const sum = (values: readonly number[]): number => values.reduce((total, value) => total + value, 0)

export const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value))

export const unique = <T>(items: readonly T[]): T[] => [...new Set(items)]

export const compact = <T>(items: readonly (T | null | undefined)[]): T[] =>
  items.filter((item): item is T => item !== null && item !== undefined)

export const take = <T>(count: number) => (items: readonly T[]): T[] => items.slice(0, count)

export const chunk = <T>(size: number) => (items: readonly T[]): T[][] =>
  range(Math.ceil(items.length / size)).map((i) => items.slice(i * size, (i + 1) * size))
