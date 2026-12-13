# Plan: move playback out of slippi-query

## Goal

slippi-query selects moments from replays and says where they are. Everything about playing, rendering or converting paths for Dolphin lives in slippi-clips.

## What exists today

slippi-query `src/clips/`:
- `clipsFromRows`: reads `path`, `start_frame`, optional `end_frame` and `label` from query rows and pads the range. Domain logic, stays.
- `toQueue`, `writeQueue`: write a Dolphin playback queue to `SLPQ_HOME/queue.json`.
- `toPlaybackPath`: shells out to `wslpath` when `SLPQ_PLAYBACK_PATHS=windows`.
- `exportClips`: the three above plus `runSql`.

slippi-clips:
- `src/input/queueFile.ts` reads a queue file and already converts Windows paths with `toWslPath`.
- `src/input/query.ts` imports slippi-query's built `dist/mcp/context.js` and `dist/clips/exportClips.js` and calls `makeContext`, `ensureIndexed`, `withSession` and `exportClips` directly, passing `pathStyle: 'posix'` so the conversion is never used.
- Path conversion in both directions already lives in `src/utils/paths/wsl.ts`.

Two findings: the `wslpath` conversion in slippi-query is dead weight for slippi-clips, and slippi-clips depends on slippi-query internals that are not a public contract.

## Target contract

One neutral shape, produced by slippi-query and consumed by anything:

```json
{ "clips": [{ "path": "/abs/path/Game.slp", "startFrame": 100, "endFrame": 400, "label": "x" }], "truncated": false }
```

- `path` is an absolute path in the OS slippi-query runs on, exactly as stored.
- Frames are padded and clamped to the game, as `clipsFromRows` does now.
- No Dolphin, WSL or output-folder knowledge.

## slippi-query changes

1. `src/clips/selectClips.ts`: `selectClips(db, { sql, padBefore, padAfter, maxClips })` returns `{ clips, truncated }`. No file writes, no path conversion. It is the current `exportClips` minus `toQueue`, `writeQueue` and `convert`.
2. CLI `slpq clips "<select>" [--scope] [--pad-before] [--pad-after] [--limit] [--out file]` prints the contract JSON, or writes it with `--out`. This is the public interface other tools call.
3. MCP tool `select_clips` with the same shape. Keep `export_clips` for one release as a deprecated alias that returns the same data.
4. Keep a Dolphin queue as an optional output format only if wanted standalone: `slpq clips ... --format queue` writes the standard `mode: queue` file with paths unchanged. Delete `toPlaybackPath.ts`, `pathStyleFromEnv`, `SLPQ_PLAYBACK_PATHS` and `SLPQ_HOME`.
5. Docs: update README and `describe_schema` examples to `select_clips`. Update `src/mcp/prompts.ts` and the `export_clips` mentions in `schema/describe.ts` and `sql/views.ts` comments-free text.
6. Remove the `wsl paths` mention from doctor docs (the check is already gone).

## slippi-clips changes

1. New input `slclip clips <clips.json>` reading the contract. Keep `queue` working as it does now.
2. Replace the direct imports in `src/input/query.ts` with a call to the slippi-query CLI: run `slpq clips "<select>" ... --out <tmp>` and read the JSON. Command found through `SLCLIP_QUERY_CMD`, else `slpq` on PATH, else `../slippi-query/dist/cli/main.js`. Pass `--db` through.
3. Convert `path` to the form Dolphin needs inside slippi-clips, using the existing `toWslPath` and `toWindowsPath`. No conversion logic remains in slippi-query.
4. MCP `render_clips` keeps `sql`, `queuePath`, `clips`. Add `clipsPath` for the new file.
5. README: replace "reuses the built slippi-query project" with "calls the `slpq` CLI".

## Order

1. slippi-query: add `selectClips`, `slpq clips`, `select_clips`. Keep everything else. Verify the output against the current `export_clips` on the same query and database.
2. slippi-clips: switch `query.ts` to the CLI and add `clips`. Render the same 3 clips before and after and compare the paths and frame ranges.
3. slippi-query: remove `toPlaybackPath`, `SLPQ_PLAYBACK_PATHS`, `SLPQ_HOME` and `export_clips` after callers have moved.

Steps 1 and 2 can ship alone. Step 3 breaks anyone still using the old names.

## Callers to update

- The `clip-posts` agent, the `creating-cookbook-clip-posts` skill and `tools/publish-clips` use `export_clips` and `slclip query`/`queue`. Check each before step 3.
- Scratch scripts that import `exportClips` directly.

## Risks

- WSL path form: slippi-query stores `/mnt/c/...` paths when run in WSL. slippi-clips already accepts both forms, so no change is needed, but test a Windows-native `slpq` against a WSL `slclip` and the reverse.
- Startup cost: calling the CLI adds a process start (about 1 s with the `enet` load) per query instead of an in-process import. Acceptable for rendering.
- The `slpq` CLI becomes a public contract, so the JSON shape needs a `version` field from the start.

## Tests

- `slpq clips` on a fixed query returns the same clips as today's `export_clips` for the same database.
- A query missing `path` or `start_frame` fails with the current message.
- Padding and clamping at game start and end.
- slippi-clips renders from `clips.json` and from `query` with identical results.
