import { existsSync, statSync } from 'node:fs'
import { readdirSync } from 'node:fs'
import { deriveVersion } from '../../derive/config.js'
import { indexStatus } from '../../index/indexStatus.js'
import { dbHome } from '../../store/dbPath.js'
import { LEGACY_SCHEMA_FIX, LEGACY_SCHEMA_MESSAGE, hasLegacySchema } from '../../store/legacySchema.js'
import { openDbReadonly, type Db } from '../../store/openDb.js'
import type { Check, DoctorInput } from '../types.js'
import { attempt, fail, pass, warn } from '../utils/check.js'

const sizeLabel = (bytes: number): string => (bytes >= 1e9 ? `${(bytes / 1e9).toFixed(1)} GB` : `${Math.round(bytes / 1e6)} MB`)

const sourceLabel = (input: DoctorInput): string =>
  ({ flag: '--db flag', env: 'SLPQ_DB', default: 'default location', server: 'MCP server setting' })[input.dbSource]

const otherDatabases = (selected: string): string[] =>
  existsSync(dbHome()) ? readdirSync(dbHome()).filter((name) => name.endsWith('.db')).map((name) => `${dbHome()}/${name}`).filter((path) => path !== selected) : []

const selectionCheck = (input: DoctorInput): Check => {
  const others = otherDatabases(input.dbPath)
  const detail = `${input.dbPath} (${sourceLabel(input)})${others.length === 0 ? '' : `; other databases: ${others.map((p) => p.split('/').pop()).join(', ')}`}`
  return existsSync(input.dbPath)
    ? pass('database', 'selected', detail)
    : fail('database', 'selected', `${input.dbPath} does not exist (${sourceLabel(input)})`, others.length > 0 ? `pass --db with one of: ${others.join(', ')}, or run slpq index <folder> to create it` : 'run slpq index <folder of .slp files> to create it')
}

const staleCount = (db: Db): number =>
  Number((db.prepare("SELECT COUNT(*) AS n FROM files WHERE status = 'indexed' AND derive_version <> ?").get(deriveVersion()) as { n: number }).n)

const withoutEvents = (db: Db): number =>
  Number((db.prepare('SELECT COUNT(*) AS n FROM games g WHERE NOT EXISTS (SELECT 1 FROM events e WHERE e.game_id = g.id)').get() as { n: number }).n)

const contentChecks = (db: Db, input: DoctorInput): Check[] => {
  const status = indexStatus(db)
  const stale = staleCount(db)
  const empty = withoutEvents(db)
  return [
    status.games > 0
      ? pass('database', 'contents', `${status.games} games, ${status.files} files, ${status.events} events, ${status.oldestStartAt?.slice(0, 10)} to ${status.newestStartAt?.slice(0, 10)}`)
      : warn('database', 'contents', 'no games indexed', `run slpq index <folder> --db ${input.dbPath}`),
    stale === 0
      ? pass('database', 'derive version', `all files at ${status.deriveVersion}`)
      : warn('database', 'derive version', `${stale} files were derived with an older version`, 'run slpq index on the same folders to re-derive them'),
    empty === 0 ? pass('database', 'events', 'every game has events') : warn('database', 'events', `${empty} games have no events`, 'run slpq index on the same folders to re-derive them'),
    status.failedFiles === 0 ? pass('database', 'failed files', 'none') : warn('database', 'failed files', `${status.failedFiles} files failed to parse`, `SELECT name, error FROM files WHERE status = 'failed'`),
    status.unsupportedFiles === 0 ? pass('database', 'unsupported files', 'none') : warn('database', 'unsupported files', `${status.unsupportedFiles} files skipped (doubles or unsupported mode)`),
  ]
}

export const databaseChecks = async (input: DoctorInput): Promise<Check[]> => {
  const selection = selectionCheck(input)
  if (selection.status === 'fail') return [selection]
  const opened = await attempt(() => openDbReadonly(input.dbPath))
  if (!opened.ok) return [selection, fail('database', 'open', opened.message, 'the file may be corrupt or not a slippi-query database')]
  const legacy = await attempt(() => hasLegacySchema(opened.value))
  if (legacy.ok && legacy.value) {
    opened.value.close()
    return [selection, fail('database', 'schema', LEGACY_SCHEMA_MESSAGE, LEGACY_SCHEMA_FIX)]
  }
  const size = pass('database', 'size', sizeLabel(statSync(input.dbPath).size))
  const content = await attempt(() => contentChecks(opened.value, input))
  opened.value.close()
  return content.ok ? [selection, size, ...content.value] : [selection, size, fail('database', 'schema', content.message, 'the database may predate this version; run slpq index to upgrade it')]
}
