# slippi-query

Index Slippi `.slp` replays (1v1 only) into SQLite and query them with SQL through an MCP server, so an AI assistant can answer questions such as "find Fox shining Marth offstage" or "what happens after an uptilt on Fox above 40%?" and list the matching moments as clips for a separate player or renderer.

SQL is the only query interface. There is no custom DSL.

## Setup

```
pnpm install
pnpm build
```

Requires Node 20 or newer. `@slippi/slippi-js` is loaded through its CommonJS build (`src/parse/slippiJs.ts`).

## Register the MCP server in Claude Code

```
claude mcp add slippi-query -- node <path to this repo>/dist/mcp/main.js --db <name or path>
```

Pick the database with `--db <name or path>` (a bare name such as `cody` means `~/.slippi-query/cody.db`), else `SLPQ_DB`, else `~/.slippi-query/index.db`. 

## Tools

| Tool | Purpose |
|---|---|
| `describe_schema` | Every table, view, event kind with payload fields, conventions, example SQL per question type |
| `index_files` | Index files or directories; unchanged files are skipped, doubles are reported as unsupported |
| `index_status` | Counts of files, games, events, frames; scoped with `paths` |
| `sql` | One read-only SELECT with a row limit (default 100, max 1000) |
| `doctor` | Which database the server uses, its contents and derive versions, failed files, and replay folders with unindexed files |
| `select_clips` | Any SELECT returning `path`, `start_frame` and optionally `end_frame`, `label` becomes a clip list: absolute paths, padded and clamped frame ranges, versioned JSON |

`sql` and `select_clips` accept `scope`, a list of files and/or directories (the working set). Only those games are searched, games not yet indexed are indexed first, and already indexed games are reused. Without a scope, everything indexed is searched.

The prompt `ask_replays` and the resource `slpq://schema` give a client model the schema and examples.

## What is stored

- `frames`: every playable frame of every player (position, state, percent, stocks, facing, airborne, shield, jumps, hitlag, inputs, offstage flag, dx, dy and distance to the opponent). `WITHOUT ROWID`, primary key `(game_id, port, frame)`.
- `events`: a generic table with typed core columns plus a JSON `payload`. Kinds: hit, shield_hit, death, stock, conversion, grab, offstage, offstage_after_hit, ledge_grab, tech, state_change, move, shield, roll, spotdodge, airdodge, jump, landing, l_cancel, dash, turnaround, item, stage_event, transform.
- Lookups: `characters`, `moves`, `action_states`, `stages`, `aliases` (for names like `shine`, `utilt`, `puff`, `bf`; move aliases can be restricted to characters).
- Views: `v_games`, `v_players`, `v_events`, `v_frames`, `v_frame_pairs`, `hit_followups`, and one `<kind>_events` view per kind with the payload fields as columns.

Queries run on a read-only connection (`query_only`); only a single `SELECT` or `WITH ... SELECT` is accepted.

## Example

```
SELECT o.path, o.start_frame, o.end_frame, o.outcome
FROM offstage_after_hit_events o
JOIN hit_events h ON h.game_id = o.game_id AND h.by_port = o.by_port AND h.on_port = o.on_port
  AND h.offstage = 1 AND h.start_frame BETWEEN o.start_frame AND o.end_frame
JOIN aliases a ON a.kind = 'move' AND a.alias = 'shine' AND a.ref_id = h.move_id AND (a.char_id IS NULL OR a.char_id = h.by_char)
WHERE o.by_character = 'Fox' AND o.on_character = 'Marth'
```

`offstage_after_hit` is a factual segment, not a judgement that an edgeguard happened. Build the situation you mean from hits, moves and positions, and check the frames. More examples are in `describe_schema`.

## CLI

```
slpq [--db <name|path>] index <paths...>
slpq [--db ...] status [--scope <paths...>]
slpq schema [kind]
slpq [--db ...] sql "<select>" [--scope <paths...>] [--limit N]
slpq [--db ...] clips "<select>" [--scope <paths...>] [--pad-before N] [--pad-after N] [--limit N] [--out clips.json]
slpq [--db ...] doctor [--replays <folders...>] [--json]
```

`slpq --help` and `slpq <command> --help` list every option. `slpq doctor` checks the runtime, the selected database (contents, derive version, failed files), the MCP registration and replay folders, prints a fix for each problem, and exits non-zero when something fails.

## Known limits

- Hits are detected from percent increases (0-damage hits are missed; shield hits are a separate kind). Character special moves in `move` events have no move id.
- Edgeguard thresholds live in `src/derive/config.ts`; changing them changes `derive_version` and re-derives on the next `index_files`.
- Stage geometry covers FD, Battlefield, Dreamland, Yoshi's, Fountain and Stadium; other stages use defaults.
- Ice Climbers followers are not recorded. No tests are included by request.
