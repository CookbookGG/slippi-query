import { ACTION_KINDS } from './actions.js'
import { COMBAT_KINDS } from './combat.js'
import { SITUATION_KINDS } from './situations.js'
import type { EventKindSpec, FieldSpec } from './types.js'
import { WORLD_KINDS } from './world.js'

export const EVENT_KINDS: readonly EventKindSpec[] = [...COMBAT_KINDS, ...SITUATION_KINDS, ...ACTION_KINDS, ...WORLD_KINDS]

export const kindSpec = (kind: string): EventKindSpec | undefined => EVENT_KINDS.find((spec) => spec.kind === kind)

export const kindNames = (): string[] => EVENT_KINDS.map((spec) => spec.kind)

export const payloadField = (kind: string, name: string): FieldSpec | undefined =>
  kindSpec(kind)?.fields.find((field) => field.name === name)
