export type Segment = { start: number; end: number }

const extend = (segments: Segment[], index: number): Segment[] => [
  ...segments.slice(0, -1),
  { start: segments[segments.length - 1]!.start, end: index },
]

export const segmentsWhere = <T>(predicate: (item: T, index: number) => boolean) => (items: readonly T[]): Segment[] =>
  items.reduce<{ segments: Segment[]; open: boolean }>(
    (state, item, index) => {
      const hit = predicate(item, index)
      if (!hit) return { segments: state.segments, open: false }
      return {
        segments: state.open ? extend(state.segments, index) : [...state.segments, { start: index, end: index }],
        open: true,
      }
    },
    { segments: [], open: false },
  ).segments
