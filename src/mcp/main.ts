import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { selectDb } from '../store/dbPath.js'
import { buildServer } from './server.js'

const dbFlag = (args: readonly string[]): string | undefined => {
  const at = args.indexOf('--db')
  return at < 0 ? undefined : args[at + 1]
}

await buildServer(selectDb(dbFlag(process.argv.slice(2))).path).connect(new StdioServerTransport())
