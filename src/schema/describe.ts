import { EVENT_KINDS } from '../catalog/events.js'
import { OPTION_VALUES } from '../catalog/options.js'
import { ALL_VIEWS, kindViewName } from '../sql/views.js'
import { EXAMPLES } from './examples.js'
import { TABLES } from './tables.js'

const CONVENTIONS = [
  'SQL (SQLite dialect) is the only query interface. Use the sql tool for answers and select_clips for watching results.',
  'Roles: by is the actor and on is the target (for hit, by = attacker and on = victim; for death, by = killer and on = the player who died; for solo actions such as jump or shield, by = the acting player and on = the opponent).',
  'Ports are 1-4. Frames count from -123; frames before -39 are not stored. 60 frames = 1 second.',
  'Every <kind>_events view exposes the core columns plus the payload fields as snake_case columns. Boolean payload fields are 1/0. The raw JSON is also available as payload (json_extract(payload, "$.fieldName")).',
  'Names resolve through joins: characters.name, moves.short_name, action_states.name, stages.name, and aliases (alias is lowercase letters and digits, e.g. shine, utilt, puff, bf).',
  'Replays are identified by file base name only (column file, case-insensitive); no folder paths are stored. Queries cover all indexed games.',
  'Queries run on a read-only connection; only SELECT or WITH ... SELECT is accepted, with a row limit (default 100, max 1000).',
  'For sequences ("A then B within N frames") self-join events on game_id and ports with start_frame BETWEEN a.start_frame AND a.end_frame + N, or use hit_followups.',
  'Hit damage detection uses percent increases, so 0-damage hits are missed; shield_hit covers hits on shields. Character-specific special moves in the move kind have move_id NULL and moveName special; use state_id or hit events for move ids.',
]

export const describeSchema = (kind?: string) => ({
  conventions: CONVENTIONS,
  tables: TABLES,
  views: [...ALL_VIEWS.map(({ name, description }) => ({ name, description }))],
  eventKinds: EVENT_KINDS.filter((spec) => kind === undefined || spec.kind === kind).map((spec) => ({
    kind: spec.kind,
    view: kindViewName(spec.kind),
    description: spec.description,
    roles: { by: spec.by, on: spec.on },
    coreColumns: { move_id: spec.moveId ?? null, state_id: spec.stateId ?? null, pct: spec.pct, outcome: spec.outcome ?? null },
    payloadFields: spec.fields,
  })),
  optionLabels: OPTION_VALUES,
  examples: EXAMPLES,
})
