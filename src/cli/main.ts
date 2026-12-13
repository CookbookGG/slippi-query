import { Command } from 'commander'
import { createRequire } from 'node:module'
import { registerDataCommands } from './commands/data.js'
import { registerDoctorCommand } from './commands/doctor.js'
import { registerQueryCommands } from './commands/query.js'

const { version } = createRequire(import.meta.url)('../../package.json') as { version: string }

const buildProgram = (): Command => {
  const program = new Command('slpq')
    .description('index Slippi replays into SQLite and query them with SQL')
    .version(version)
    .option('--db <name|path>', 'database to use: a name under ~/.slippi-query (cody), or a path; defaults to SLPQ_DB, then index.db')
    .showHelpAfterError()
  registerDataCommands(program)
  registerQueryCommands(program)
  registerDoctorCommand(program)
  return program
}

await buildProgram()
  .parseAsync(process.argv)
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : String(error))
    process.exitCode = 1
  })
