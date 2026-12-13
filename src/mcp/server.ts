import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { makeContext } from './context.js'
import { registerPrompts } from './prompts.js'
import { registerDoctorTool } from './tools/doctorTool.js'
import { registerIndexTools } from './tools/indexTools.js'
import { registerQueryTools } from './tools/queryTools.js'

export const buildServer = (dbPath?: string): McpServer => {
  const server = new McpServer({ name: 'slippi-query', version: '0.1.0' })
  const ctx = makeContext(dbPath)
  registerIndexTools(server, ctx)
  registerQueryTools(server, ctx)
  registerDoctorTool(server, ctx)
  registerPrompts(server)
  return server
}
