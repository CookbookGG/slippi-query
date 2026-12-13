import { homedir } from 'node:os'
import { basename, isAbsolute, join, resolve } from 'node:path'

export type DbSource = 'flag' | 'env' | 'default'

export type DbSelection = { path: string; source: DbSource }

export const dbHome = (): string => join(homedir(), '.slippi-query')

const DEFAULT_NAME = 'index.db'

const isBareName = (value: string): boolean => basename(value) === value && !isAbsolute(value)

const withExtension = (name: string): string => (name.endsWith('.db') ? name : `${name}.db`)

export const resolveDbValue = (value: string): string => (isBareName(value) ? join(dbHome(), withExtension(value)) : resolve(value))

export const selectDb = (flag?: string, env: NodeJS.ProcessEnv = process.env): DbSelection =>
  flag !== undefined && flag !== ''
    ? { path: resolveDbValue(flag), source: 'flag' }
    : env.SLPQ_DB !== undefined && env.SLPQ_DB !== ''
      ? { path: resolveDbValue(env.SLPQ_DB), source: 'env' }
      : { path: join(dbHome(), DEFAULT_NAME), source: 'default' }
