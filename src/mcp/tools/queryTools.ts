import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { selectClips } from '../../clips/selectClips.js'
import { describeSchema } from '../../schema/describe.js'
import { runSql } from '../../sql/runSql.js'
import { ensureIndexed, withSession, type AppContext } from '../context.js'
import { errorResult, textResult } from '../schemas/shared.js'
import { describeSchemaInput, selectClipsInput, sqlInput } from '../schemas/tools.js'

export const registerQueryTools = (server: McpServer, ctx: AppContext): void => {
  server.registerTool(
    'describe_schema',
    {
      description:
        'Call this first. Lists every table, view, event kind with its payload fields, naming conventions and example SQL for common questions (offstage hits, shine hits offstage, what follows an uptilt, distances, l-cancels).',
      inputSchema: describeSchemaInput,
    },
    async (args) => textResult(describeSchema(args.kind)),
  )
  server.registerTool(
    'sql',
    {
      description:
        'Run one read-only SELECT against the replay index (SQLite). Prefer the <kind>_events views, v_events, v_frames, v_frame_pairs and hit_followups; resolve names with the characters, moves, aliases tables. Pass scope to limit to specific files or directories (indexed on demand). On an error, fix the SQL and retry.',
      inputSchema: sqlInput,
    },
    async (args) => {
      try {
        const indexed = ensureIndexed(ctx, args.scope)
        const result = withSession(ctx, args.scope, (db) => runSql(db, args.sql, args.limit))
        return textResult({ ...result, indexed })
      } catch (error) {
        return errorResult(error)
      }
    },
  )
  server.registerTool(
    'select_clips',
    {
      description:
        'Turn any SELECT that returns path, start_frame and optionally end_frame and label into a list of clips (padded and clamped to the game). Paths are absolute on this machine. Pass the list to a player or renderer. v_events and every <kind>_events view already have those columns.',
      inputSchema: selectClipsInput,
    },
    async (args) => {
      try {
        ensureIndexed(ctx, args.scope)
        const { clips, ...rest } = withSession(ctx, args.scope, (db) => selectClips(db, args))
        return textResult({ ...rest, count: clips.length, clips: clips.slice(0, 50) })
      } catch (error) {
        return errorResult(error)
      }
    },
  )
}
