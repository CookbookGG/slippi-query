import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { selectDb } from '../../store/dbPath.js'
import type { Check, DoctorInput } from '../types.js'
import { attempt, fail, pass, warn } from '../utils/check.js'

type Registration = { args?: string[]; env?: Record<string, string> }

const serverEntry = (): string => join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'mcp', 'main.js')

const findRegistrations = (node: unknown): Registration[] =>
  typeof node !== 'object' || node === null
    ? []
    : Object.entries(node as Record<string, unknown>).flatMap(([key, value]) =>
        key === 'slippi-query' && typeof value === 'object' && value !== null ? [value as Registration] : findRegistrations(value),
      )

const claudeConfig = (): string => process.env.CLAUDE_CONFIG ?? join(homedir(), '.claude.json')

const dbFlagOf = (registration: Registration): string | undefined => {
  const at = registration.args?.indexOf('--db') ?? -1
  return at < 0 ? undefined : registration.args?.[at + 1]
}

const registeredDb = (registration: Registration): string => selectDb(dbFlagOf(registration), registration.env ?? {}).path

const registrationCheck = async (input: DoctorInput): Promise<Check> => {
  if (!existsSync(claudeConfig())) return warn('mcp', 'registration', `${claudeConfig()} not found; Claude Code not configured here`, 'claude mcp add slippi-query -- node <path>/dist/mcp/main.js --db <name>')
  const parsed = await attempt(() => JSON.parse(readFileSync(claudeConfig(), 'utf8')) as unknown)
  if (!parsed.ok) return warn('mcp', 'registration', `could not read ${claudeConfig()}`, parsed.message)
  const found = findRegistrations(parsed.value)
  if (found.length === 0) return warn('mcp', 'registration', 'slippi-query is not registered in Claude Code', `claude mcp add slippi-query -- node ${serverEntry()}`)
  const databases = [...new Set(found.map(registeredDb))]
  return databases.includes(input.dbPath)
    ? pass('mcp', 'registration', `registered, using ${databases.join(', ')}`)
    : warn('mcp', 'registration', `registered, but using ${databases.join(', ')} instead of ${input.dbPath}`, `claude mcp remove slippi-query; claude mcp add slippi-query -- node ${serverEntry()} --db ${input.dbPath}, then restart Claude Code`)
}

const entryCheck = (): Check =>
  existsSync(serverEntry()) ? pass('mcp', 'server build', serverEntry()) : fail('mcp', 'server build', `${serverEntry()} missing`, 'run pnpm build')

export const mcpChecks = async (input: DoctorInput): Promise<Check[]> =>
  input.dbSource === 'server' ? [entryCheck()] : [entryCheck(), await registrationCheck(input)]

