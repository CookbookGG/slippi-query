import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { z } from 'zod'
import { describeSchema } from '../schema/describe.js'

const guidance = (question: string): string =>
  [
    'Answer the question about the user\'s Slippi replays by writing SQLite SQL and running it with the sql tool.',
    'Call describe_schema first if you have not seen the schema. Use the <kind>_events views, hit_followups, v_frame_pairs and the aliases table for names like shine or utilt.',
    'For "show me" questions finish with select_clips so the user can watch the clips. Show the SQL you ran.',
    'Examples:',
    ...describeSchema().examples.map((example) => `Q: ${example.question}\n${example.sql}`),
    `Question: ${question}`,
  ].join('\n\n')

export const registerPrompts = (server: McpServer): void => {
  server.registerPrompt(
    'ask_replays',
    { description: 'Answer a question about Slippi replays with SQL', argsSchema: { question: z.string() } },
    ({ question }) => ({ messages: [{ role: 'user', content: { type: 'text', text: guidance(question) } }] }),
  )
  server.registerResource(
    'schema',
    'slpq://schema',
    { description: 'Tables, views, event kinds and example SQL', mimeType: 'application/json' },
    (uri) => ({ contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(describeSchema(), null, 2) }] }),
  )
}
