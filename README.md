# slippi-query

## Setup

Requires Node 20 or newer and pnpm.

```
pnpm install
pnpm build
node dist/cli/main.js index <replay folder>
node dist/cli/main.js doctor
```

Add the MCP server to Claude Code, then restart it:

```
claude mcp add slippi-query -- node <path to this repo>/dist/mcp/main.js
```

## Choosing a database

`--db <name or path>` on the CLI or the MCP command. A bare name such as `cody` means `~/.slippi-query/cody.db`. Otherwise `SLPQ_DB`, then `~/.slippi-query/index.db`.

## MCP tools

| Tool | Purpose |
|---|---|
| `describe_schema` | Tables, views, event kinds and example SQL |
| `index_files` | Index files or folders; unchanged files are skipped |
| `index_status` | Counts of files, games, events and frames |
| `sql` | One read-only SELECT (default 100 rows, max 1000) |
| `select_clips` | A SELECT returning `file`, `start_frame` and optionally `end_frame`, `label`, `interaction_frame` becomes a padded clip list |
| `doctor` | Which database is in use, what it contains, and what is missing |

Replays are identified by file base name (for example `Game_20251223T191635.slp`, compared case-insensitively). The database stores no folder paths; folders are only read when indexing. Queries cover every indexed game. A database built by an older version is rejected: re-index into a new one.

## Clip list (version 2)

`select_clips` and `slpq clips` return:

```json
{
  "version": 2,
  "truncated": false,
  "clips": [
    { "file": "Game_20251223T191635.slp", "startFrame": 8729, "endFrame": 8960, "label": "marth killer", "interactionFrame": 8819 }
  ]
}
```

- `version` is always `2`. Consumers must reject any other value.
- `truncated` is `true` when the query matched more rows than the limit.
- `file` is a base name; the consumer finds the file on disk. Compare it case-insensitively.
- `startFrame` and `endFrame` are replay frames, already padded.
- `label` is a string or `null`.
- `interactionFrame` is optional: a replay frame, not padded, that marks the moment the clip is about. It is present when the query returns an `interaction_frame` column. Consumers must accept clips without it and ignore it when they do not need it.

Third-party producers can write the same file; the fields above are the whole contract.

## CLI

```
slpq [--db <name|path>] index <paths...>
slpq status
slpq schema [kind]
slpq sql "<select>" [--limit N]
slpq clips "<select>" [--pad-before N] [--pad-after N] [--limit N] [--out clips.json]
slpq doctor [--replays <folders...>] [--json]
```

`slpq <command> --help` lists every option.

## What is stored

- `frames`: every frame of every player, with position, state, percent, stocks, inputs, hitlag and distance to the opponent.
- `events`: typed columns plus a JSON `payload`. Kinds: hit, shield_hit, death, stock, conversion, grab, offstage, offstage_after_hit, ledge_grab, tech, state_change, move, shield, roll, spotdodge, airdodge, jump, landing, l_cancel, dash, turnaround, item, stage_event, transform.
- Lookups: `characters`, `moves`, `action_states`, `stages`, `aliases` (names like `shine`, `utilt`, `bf`).
- Views: `v_games`, `v_players`, `v_events`, `v_frames`, `v_frame_pairs`, `hit_followups`, and one `<kind>_events` view per kind.

## Example

```
SELECT o.file, o.start_frame, o.end_frame
FROM offstage_after_hit_events o
JOIN hit_events h ON h.game_id = o.game_id AND h.by_port = o.by_port AND h.on_port = o.on_port
  AND h.offstage = 1 AND h.start_frame BETWEEN o.start_frame AND o.end_frame
JOIN aliases a ON a.kind = 'move' AND a.alias = 'shine' AND a.ref_id = h.move_id AND (a.char_id IS NULL OR a.char_id = h.by_char)
WHERE o.by_character = 'Fox' AND o.on_character = 'Marth'
```

`offstage_after_hit` only says a player went offstage soon after being hit. It does not say an edgeguard happened, so check the frames.

## Known limits

- Hits come from percent increases, so 0-damage hits are missed.
- Special moves have no move id, and lasers are not linked to hits.
- Stage geometry covers FD, Battlefield, Dreamland, Yoshi's, Fountain and Stadium; other stages use defaults.
- Ice Climbers followers are not recorded.
- No tests yet.
