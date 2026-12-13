import type { Command } from 'commander'
import { runDoctor } from '../../doctor/runDoctor.js'
import { renderReport } from '../../doctor/renderReport.js'
import { print } from '../utils/output.js'
import { selectionOf } from '../utils/selection.js'

type DoctorOptions = { replays?: string[]; json?: boolean }

export const registerDoctorCommand = (program: Command): void => {
  program
    .command('doctor')
    .description('check the install, the selected database, the MCP registration and replay folders, with a fix for anything missing')
    .option('--replays <folders...>', 'also check these replay folders for files that are not indexed yet')
    .option('--json', 'print the report as JSON')
    .action(async (options: DoctorOptions, command: Command) => {
      const selection = selectionOf(command)
      const report = await runDoctor({ dbPath: selection.path, dbSource: selection.source, replays: options.replays ?? [] })
      if (options.json) print(report)
      else console.log(renderReport(report))
      process.exitCode = report.ok ? 0 : 1
    })
}
