import type { Command } from 'commander'
import { writeFileSync } from 'node:fs'
import { print } from '../utils/output.js'
import { scopeOf, selectionOf } from '../utils/selection.js'

const contextOf = async (command: Command) => (await import('../../mcp/context.js')).makeContext(selectionOf(command).path)

export const registerQueryCommands = (program: Command): void => {
  program
    .command('clips')
    .description('turn a SELECT returning path, start_frame and optionally end_frame and label into a clip list as JSON, with absolute paths and padded frame ranges')
    .argument('<select>', 'a SELECT or WITH ... SELECT statement')
    .option('--scope <paths...>', 'search only these files or folders, indexing any that are new')
    .option('--pad-before <frames>', 'frames before each clip (default 90)', Number)
    .option('--pad-after <frames>', 'frames after each clip (default 60)', Number)
    .option('--limit <clips>', 'maximum clips (default and maximum 1000)', Number)
    .option('--out <file>', 'write the JSON here instead of printing it')
    .action(async (select: string, options: { scope?: string[]; padBefore?: number; padAfter?: number; limit?: number; out?: string }, command: Command) => {
      const { ensureIndexed, withSession } = await import('../../mcp/context.js')
      const { selectClips } = await import('../../clips/selectClips.js')
      const ctx = await contextOf(command)
      const scope = scopeOf(options.scope)
      ensureIndexed(ctx, scope)
      const selection = withSession(ctx, scope, (db) => selectClips(db, { sql: select, padBefore: options.padBefore, padAfter: options.padAfter, maxClips: options.limit }))
      if (options.out === undefined) return print(selection)
      writeFileSync(options.out, JSON.stringify(selection, null, 2))
      console.error(`${selection.clips.length} clips written to ${options.out}`)
    })
  program
    .command('sql')
    .description('run one read-only SELECT and print the rows as JSON')
    .argument('<select>', 'a SELECT or WITH ... SELECT statement')
    .option('--scope <paths...>', 'search only these files or folders, indexing any that are new')
    .option('--limit <rows>', 'maximum rows to return (default 100, maximum 1000)', Number)
    .action(async (select: string, options: { scope?: string[]; limit?: number }, command: Command) => {
      const { ensureIndexed, withSession } = await import('../../mcp/context.js')
      const { runSql } = await import('../../sql/runSql.js')
      const ctx = await contextOf(command)
      const scope = scopeOf(options.scope)
      ensureIndexed(ctx, scope)
      print(withSession(ctx, scope, (db) => runSql(db, select, options.limit)))
    })
}
