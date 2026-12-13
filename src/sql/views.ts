import { EVENT_KINDS } from '../catalog/events.js'
import type { EventKindSpec } from '../catalog/types.js'
import { FRAME_COLUMNS } from '../store/frameColumns.js'

export type ViewSpec = { name: string; description: string; sql: string }

const CORE_COLUMNS = new Set([
  'event_id', 'game_id', 'file', 'kind', 'start_frame', 'end_frame', 'by_port', 'on_port', 'by_char', 'on_char', 'by_character', 'on_character',
  'by_code', 'on_code', 'move_id', 'move_name', 'state_id', 'state_name', 'pct', 'outcome', 'x', 'y', 'payload', 'stage_id', 'stage_name', 'start_at',
])

const snake = (name: string): string => name.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)

const payloadColumn = (name: string): string => `json_extract(payload, '$.${name}') AS "${CORE_COLUMNS.has(snake(name)) ? `payload_${snake(name)}` : snake(name)}"`

export const kindViewName = (kind: string): string => `${kind}_events`

const kindView = (spec: EventKindSpec): ViewSpec => ({
  name: kindViewName(spec.kind),
  description: `${spec.kind} events with payload fields as columns: ${spec.fields.map((f) => snake(f.name)).join(', ')}`,
  sql: `SELECT *, ${spec.fields.map((f) => payloadColumn(f.name)).join(', ')} FROM v_events WHERE kind = '${spec.kind}'`,
})

const frameSelect = (alias: string, prefix: string): string =>
  ['x', 'y', 'percent', 'stocks', 'state_id', 'facing', 'airborne', 'shield', 'jumps', 'offstage'].map((c) => `${alias}.${c} AS ${prefix}_${c}`).join(', ')

const BASE_VIEWS: ViewSpec[] = [
  {
    name: 'v_games',
    description: 'One row per indexed game with file name, stage name and result.',
    sql: `SELECT g.id AS game_id, f.name AS file, g.start_at, g.stage_id, s.name AS stage_name, g.duration, g.end_method, g.winner_port, g.platform, g.replay_version, g.meta
          FROM games g JOIN files f ON f.id = g.file_id LEFT JOIN stages s ON s.id = g.stage_id`,
  },
  {
    name: 'v_players',
    description: 'One row per player per game with character name, tag, display name and connect code.',
    sql: `SELECT p.game_id, p.port, p.char_id, c.name AS character, p.costume, p.tag, p.name, p.code, p.start_stocks, p.meta,
                 (p.port = g.winner_port) AS won
          FROM players p JOIN games g ON g.id = p.game_id LEFT JOIN characters c ON c.id = p.char_id`,
  },
  {
    name: 'v_events',
    description: 'Every event with file name, stage, character names, connect codes, move and state names. Has file, start_frame and end_frame so it can feed select_clips directly.',
    sql: `SELECT e.id AS event_id, e.game_id, vg.file, e.kind, e.start_frame, e.end_frame, e.by_port, e.on_port, e.by_char, e.on_char,
                 bc.name AS by_character, oc.name AS on_character, bp.code AS by_code, op.code AS on_code,
                 e.move_id, m.short_name AS move_name, e.state_id, st.name AS state_name, e.pct, e.outcome, e.x, e.y, e.payload,
                 vg.stage_id, vg.stage_name, vg.start_at
          FROM events e
          JOIN v_games vg ON vg.game_id = e.game_id
          LEFT JOIN characters bc ON bc.id = e.by_char
          LEFT JOIN characters oc ON oc.id = e.on_char
          LEFT JOIN players bp ON bp.game_id = e.game_id AND bp.port = e.by_port
          LEFT JOIN players op ON op.game_id = e.game_id AND op.port = e.on_port
          LEFT JOIN moves m ON m.id = e.move_id
          LEFT JOIN action_states st ON st.id = e.state_id`,
  },
  {
    name: 'v_frames',
    description: 'Every frame of every player with file name and character name. Columns: ' + FRAME_COLUMNS.map((c) => c.column).join(', '),
    sql: `SELECT fr.*, vg.file, vg.stage_name, pl.char_id, c.name AS character
          FROM frames fr JOIN v_games vg ON vg.game_id = fr.game_id
          JOIN players pl ON pl.game_id = fr.game_id AND pl.port = fr.port LEFT JOIN characters c ON c.id = pl.char_id`,
  },
  {
    name: 'v_frame_pairs',
    description: 'One row per frame per player with self_* and opp_* columns side by side (x, y, percent, stocks, state_id, facing, airborne, shield, jumps, offstage) plus dx, dy and distance.',
    sql: `SELECT a.game_id, a.frame, a.port AS self_port, b.port AS opp_port, ${frameSelect('a', 'self')}, ${frameSelect('b', 'opp')}, a.dx, a.dy, a.distance
          FROM frames a JOIN frames b ON b.game_id = a.game_id AND b.frame = a.frame AND b.port <> a.port`,
  },
  {
    name: 'hit_followups',
    description: 'Each hit with the next hit by the same attacker on the same victim: next_move_name, next_frame, gap_frames (NULL when none). Filter gap_frames to implement "after X within N frames".',
    sql: `SELECT h.*, LEAD(h.event_id) OVER w AS next_event_id, LEAD(h.move_id) OVER w AS next_move_id, LEAD(h.move_name) OVER w AS next_move_name,
                 LEAD(h.start_frame) OVER w AS next_frame, LEAD(h.start_frame) OVER w - h.start_frame AS gap_frames
          FROM hit_events h WINDOW w AS (PARTITION BY h.game_id, h.by_port, h.on_port ORDER BY h.start_frame, h.event_id)`,
  },
]

export const KIND_VIEWS: ViewSpec[] = EVENT_KINDS.map(kindView)

export const ALL_VIEWS: ViewSpec[] = [...BASE_VIEWS.slice(0, 4), ...KIND_VIEWS, ...BASE_VIEWS.slice(4)]
