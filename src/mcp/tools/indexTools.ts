import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { indexFiles } from '../../index/indexFiles.js'
import { indexStatus } from '../../index/indexStatus.js'
import { withSession, type AppContext } from '../context.js'
import { indexFilesInput } from '../schemas/tools.js'
import { errorResult, textResult } from '../schemas/shared.js'

export const registerIndexTools = (server: McpServer, ctx: AppContext): void => {
  server.registerTool(
    'index_files',
    {
      description:
        'Index .slp replays (1v1 only; doubles are reported as unsupported). Pass files or directories; unchanged files are skipped.',
      inputSchema: indexFilesInput,
    },
    async (args, extra) => {
      try {
        const token = extra._meta?.progressToken
        const report = indexFiles(ctx.writer(), {
          paths: args.paths,
          recursive: args.recursive,
          force: args.force,
          onProgress: (done, total, name) => {
            if (token !== undefined) void extra.sendNotification({ method: 'notifications/progress', params: { progressToken: token, progress: done, total, message: name } })
          },
        })
        return textResult(report)
      } catch (error) {
        return errorResult(error)
      }
    },
  )
  server.registerTool(
    'index_status',
    {
      description: 'Counts of indexed files, games, events and frames, by character.',
      inputSchema: {},
    },
    async () => {
      try {
        return textResult(withSession(ctx, indexStatus))
      } catch (error) {
        return errorResult(error)
      }
    },
  )
}
