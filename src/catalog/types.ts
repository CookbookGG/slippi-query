export type FieldType = 'number' | 'boolean' | 'string' | 'character' | 'move' | 'state' | 'stage' | 'option'

export type FieldSpec = { name: string; type: FieldType; description: string; values?: readonly string[] }

export type EventKindSpec = {
  kind: string
  description: string
  by: string
  on: string
  moveId?: string
  stateId?: string
  pct: string
  outcome?: readonly string[]
  fields: readonly FieldSpec[]
}

export const f = (name: string, type: FieldType, description: string, values?: readonly string[]): FieldSpec =>
  values === undefined ? { name, type, description } : { name, type, description, values }
