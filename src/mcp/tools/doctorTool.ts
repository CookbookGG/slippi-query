import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { runDoctor } from '../../doctor/runDoctor.js'
import type { AppContext } from '../context.js'
import { errorResult, textResult } from '../schemas/shared.js'

export const registerDoctorTool = (server: McpServer, ctx: AppContext): void => {
  server.registerTool(
    'doctor',
    {
      description:
        'Check this server setup: which database it is using and its contents, derive versions, failed files, and whether replay folders have files that are not indexed. Call it when queries return nothing or look wrong, then tell the user the fix it reports.',
      inputSchema: { replays: z.array(z.string()).optional().describe('Replay folders to compare against the index') },
    },
    async (args) => {
      try {
        return textResult(await runDoctor({ dbPath: ctx.dbPath, dbSource: 'server', replays: args.replays ?? [] }))
      } catch (error) {
        return errorResult(error)
      }
    },
  )
}
