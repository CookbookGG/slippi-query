import { FRAME_COLUMNS } from '../store/frameColumns.js'

export type ColumnDoc = { name: string; type: string; description: string }
export type TableDoc = { name: string; description: string; columns: ColumnDoc[] }

const col = (name: string, type: string, description: string): ColumnDoc => ({ name, type, description })

export const TABLES: TableDoc[] = [
  {
    name: 'files',
    description: 'Indexed replay files. status is indexed, unsupported (doubles, old versions, wrong mode) or failed.',
    columns: [col('id', 'INTEGER', 'file id'), col('name', 'TEXT', 'replay file base name, unique, case-insensitive'), col('fingerprint', 'TEXT', 'size:mtime:sha1 of first 64KB'), col('status', 'TEXT', 'indexed | unsupported | failed'), col('error', 'TEXT', 'reason when not indexed'), col('derive_version', 'TEXT', 'hash of the derivation thresholds'), col('parsed_at', 'TEXT', 'ISO timestamp')],
  },
  {
    name: 'games',
    description: 'One row per indexed 1v1 game. meta is JSON (game mode, timer, items, PAL, ...).',
    columns: [col('id', 'INTEGER', 'game id'), col('file_id', 'INTEGER', 'files.id'), col('start_at', 'TEXT', 'ISO start time from metadata'), col('stage_id', 'INTEGER', 'stages.id'), col('duration', 'INTEGER', 'last frame number'), col('end_method', 'TEXT', 'game | timeout | lras | no_contest | resolved | unknown'), col('winner_port', 'INTEGER', 'winning port or NULL'), col('replay_version', 'TEXT', 'slp version'), col('platform', 'TEXT', 'dolphin | network | nintendont'), col('meta', 'TEXT', 'JSON settings')],
  },
  {
    name: 'players',
    description: 'Two rows per game. port is 1-4. meta is JSON (cpu level, handicap, team, ...).',
    columns: [col('game_id', 'INTEGER', 'games.id'), col('port', 'INTEGER', 'controller port 1-4'), col('char_id', 'INTEGER', 'characters.id'), col('costume', 'INTEGER', 'costume index'), col('tag', 'TEXT', 'nametag'), col('name', 'TEXT', 'display name'), col('code', 'TEXT', 'connect code such as ABCD#123'), col('start_stocks', 'INTEGER', 'starting stocks'), col('meta', 'TEXT', 'JSON')],
  },
  {
    name: 'events',
    description: 'Generic derived event table: typed core columns plus a JSON payload. Prefer the <kind>_events views, which flatten the payload into columns.',
    columns: [
      col('id', 'INTEGER', 'event id'), col('game_id', 'INTEGER', 'games.id'), col('kind', 'TEXT', 'event kind, see eventKinds'),
      col('start_frame', 'INTEGER', 'first frame'), col('end_frame', 'INTEGER', 'last frame (equal to start_frame for instant events)'),
      col('by_port', 'INTEGER', 'actor port (see the kind roles)'), col('on_port', 'INTEGER', 'target / opponent port'),
      col('by_char', 'INTEGER', 'actor characters.id'), col('on_char', 'INTEGER', 'target characters.id'),
      col('move_id', 'INTEGER', 'moves.id when the event involves a move'), col('state_id', 'INTEGER', 'action_states.id when relevant'),
      col('pct', 'REAL', 'percent of the subject player (see the kind pct description)'), col('outcome', 'TEXT', 'kind-specific outcome label'),
      col('x', 'REAL', 'x position of the subject'), col('y', 'REAL', 'y position of the subject'), col('payload', 'TEXT', 'JSON with the kind-specific fields'),
    ],
  },
  {
    name: 'frames',
    description: 'Every playable frame (from -39) of every player: positions, state, percent, stocks, inputs and relation to the opponent. Primary key (game_id, port, frame), WITHOUT ROWID.',
    columns: [col('game_id', 'INTEGER', 'games.id'), col('port', 'INTEGER', 'player port'), col('frame', 'INTEGER', 'frame number'), ...FRAME_COLUMNS.map((c) => col(c.column, c.type, c.description))],
  },
  { name: 'characters', description: 'Character lookup.', columns: [col('id', 'INTEGER', 'external character id'), col('name', 'TEXT', 'full name'), col('short_name', 'TEXT', 'short name')] },
  { name: 'moves', description: 'Move lookup (ids used by move_id).', columns: [col('id', 'INTEGER', 'move id'), col('name', 'TEXT', 'full name'), col('short_name', 'TEXT', 'short name such as utilt, fair, downb')] },
  { name: 'action_states', description: 'Generic action state names with a coarse option label. Character specific states (id 341 and up) are named Special_<id>.', columns: [col('id', 'INTEGER', 'state id'), col('name', 'TEXT', 'state name'), col('option', 'TEXT', 'coarse label (jump, airdodge, attack, shield, ...)')] },
  { name: 'stages', description: 'Stage lookup.', columns: [col('id', 'INTEGER', 'stage id'), col('name', 'TEXT', 'stage name')] },
  {
    name: 'aliases',
    description: "Nicknames. alias is lowercase letters and digits. kind is character, move or stage; ref_id is the characters/moves/stages id. char_id restricts a move alias to one character: shine is move 21 for Fox (2) and Falco (20) only. Join with (char_id IS NULL OR char_id = e.by_char).",
    columns: [col('kind', 'TEXT', 'character | move | stage'), col('alias', 'TEXT', 'normalized alias'), col('ref_id', 'INTEGER', 'target id'), col('char_id', 'INTEGER', 'character restriction or NULL')],
  },
]
