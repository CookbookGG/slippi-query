import type { Command } from 'commander'
import { print } from '../utils/output.js'
import { scopeOf, selectionOf } from '../utils/selection.js'

const contextOf = async (command: Command) => (await import('../../mcp/context.js')).makeContext(selectionOf(command).path)

export const registerDataCommands = (program: Command): void => {
  program
    .command('index')
    .description('index .slp files or folders into the database; unchanged files are skipped')
    .argument('<paths...>', 'files or folders of .slp replays')
    .action(async (paths: string[], _options, command: Command) => {
      const { indexFiles } = await import('../../index/indexFiles.js')
      const ctx = await contextOf(command)
      print(indexFiles(ctx.writer(), { paths, onProgress: (done, total, path) => console.error(`[${done}/${total}] ${path}`) }))
    })
  program
    .command('status')
    .description('counts of files, games, events and frames')
    .option('--scope <paths...>', 'only count these files or folders')
    .action(async (options: { scope?: string[] }, command: Command) => {
      const { withSession } = await import('../../mcp/context.js')
      const { indexStatus } = await import('../../index/indexStatus.js')
      print(withSession(await contextOf(command), scopeOf(options.scope), indexStatus))
    })
  program
    .command('schema')
    .description('describe the tables, views and event kinds, or one event kind')
    .argument('[kind]', 'an event kind such as hit or ledge_grab')
    .action(async (kind: string | undefined) => {
      const { describeSchema } = await import('../../schema/describe.js')
      print(describeSchema(kind))
    })
}
