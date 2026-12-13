import { allStateNames } from '../../names/states.js'
import { moveFullName, moveName, playableCharacters, versionStages } from '../../names/slippi.js'
import { normalizeName } from '../../utils/strings/normalize.js'
import { optionOf } from '../../derive/utils/actionStates/optionOf.js'
import { range } from '../../utils/arrays/basics.js'
import type { Db } from '../openDb.js'
import { CHARACTER_ALIASES, MOVE_ALIASES, STAGE_ALIASES } from './aliasData.js'

type AliasRow = { kind: string; alias: string; refId: number; charId: number | null }

const characterRows = () => playableCharacters()
const knownMoveIds = (): number[] => range(70).filter((id) => id > 0 && moveName(id).toLowerCase() !== 'unknown')

const characterAliasRows = (): AliasRow[] =>
  characterRows().flatMap(({ id, name, shortName }) => [
    ...[name, shortName, ...(CHARACTER_ALIASES[name] ?? [])].map((alias) => ({ kind: 'character', alias: normalizeName(alias), refId: id, charId: null })),
  ])

const stageAliasRows = (): AliasRow[] =>
  versionStages().flatMap(({ id, name }) =>
    [name, ...(STAGE_ALIASES[id] ?? [])].map((alias) => ({ kind: 'stage', alias: normalizeName(alias), refId: id, charId: null })),
  )

const moveAliasRows = (): AliasRow[] =>
  [
    ...knownMoveIds().flatMap((id) => [moveName(id), moveFullName(id)].map((alias) => ({ kind: 'move', alias: normalizeName(alias), refId: id, charId: null }))),
    ...MOVE_ALIASES.flatMap((m) => (m.chars ?? [null]).map((charId) => ({ kind: 'move', alias: m.alias, refId: m.moveId, charId }))),
  ]

const dedupeAliases = (rows: AliasRow[]): AliasRow[] =>
  [...new Map(rows.map((row) => [`${row.kind}|${row.alias}|${row.refId}|${row.charId}`, row])).values()]

const insertAll = <T>(db: Db, sql: string, rows: T[]): void => {
  const statement = db.prepare(sql)
  rows.forEach((row) => statement.run(row))
}

export const seedLookups = (db: Db): void =>
  db.transaction(() => {
    ;['characters', 'moves', 'action_states', 'stages', 'aliases'].forEach((table) => db.exec(`DELETE FROM ${table}`))
    insertAll(db, 'INSERT INTO characters (id, name, short_name) VALUES (@id, @name, @shortName)', characterRows())
    insertAll(
      db,
      'INSERT INTO moves (id, name, short_name) VALUES (@id, @name, @shortName)',
      knownMoveIds().map((id) => ({ id, name: moveFullName(id), shortName: moveName(id) })),
    )
    insertAll(
      db,
      'INSERT INTO action_states (id, name, option) VALUES (@id, @name, @option)',
      allStateNames().map(({ id, name }) => ({ id, name, option: optionOf(id) })),
    )
    insertAll(db, 'INSERT INTO stages (id, name) VALUES (@id, @name)', versionStages())
    insertAll(
      db,
      'INSERT OR IGNORE INTO aliases (kind, alias, ref_id, char_id) VALUES (@kind, @alias, @refId, @charId)',
      dedupeAliases([...characterAliasRows(), ...stageAliasRows(), ...moveAliasRows()]),
    )
  })()

