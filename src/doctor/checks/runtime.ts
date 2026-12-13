import type { Check } from '../types.js'
import { attempt, fail, pass } from '../utils/check.js'

const MIN_NODE_MAJOR = 20

const nodeCheck = (): Check => {
  const major = Number(process.versions.node.split('.')[0])
  return major >= MIN_NODE_MAJOR
    ? pass('runtime', 'node', `v${process.versions.node}`)
    : fail('runtime', 'node', `v${process.versions.node}, need ${MIN_NODE_MAJOR} or newer`, `install Node ${MIN_NODE_MAJOR}+ and run pnpm install`)
}

const sqliteCheck = async (): Promise<Check> => {
  const result = await attempt(async () => {
    const { default: Database } = await import('better-sqlite3')
    new Database(':memory:').close()
  })
  return result.ok
    ? pass('runtime', 'better-sqlite3', 'native module loads')
    : fail('runtime', 'better-sqlite3', result.message, 'run pnpm rebuild better-sqlite3')
}

const slippiCheck = async (): Promise<Check> => {
  const result = await attempt(() => import('../../parse/slippiJs.js'))
  return result.ok ? pass('runtime', 'slippi-js', 'replay parser loads') : fail('runtime', 'slippi-js', result.message, 'run pnpm install')
}

export const runtimeChecks = async (): Promise<Check[]> => [nodeCheck(), await sqliteCheck(), await slippiCheck()]
