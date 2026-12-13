import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { walkSlp } from '../../index/utils/walkSlp.js'
import { fileNameOf, nameKey } from '../../utils/names/fileName.js'
import { openDbReadonly } from '../../store/openDb.js'
import type { Check, DoctorInput } from '../types.js'
import { attempt, fail, pass, warn } from '../utils/check.js'

const knownNames = (dbPath: string): Set<string> => {
  const db = openDbReadonly(dbPath)
  try {
    return new Set((db.prepare('SELECT name FROM files').all() as { name: string }[]).map((row) => nameKey(row.name)))
  } finally {
    db.close()
  }
}

const folderCheck = async (folder: string, dbPath: string): Promise<Check> => {
  if (!existsSync(folder)) return fail('replays', folder, 'folder does not exist', 'check the path; under WSL use /mnt/c/... paths')
  const files = walkSlp([folder])
  if (files.length === 0) return warn('replays', folder, 'no .slp files found')
  const known = await attempt(() => knownNames(dbPath))
  if (!known.ok) return pass('replays', folder, `${files.length} .slp files (database not readable, so not compared)`)
  const missing = files.filter((file) => !known.value.has(nameKey(fileNameOf(file))))
  return missing.length === 0
    ? pass('replays', folder, `${files.length} .slp files, all indexed`)
    : warn('replays', folder, `${files.length} .slp files, ${missing.length} not indexed`, `slpq index ${folder} --db ${dbPath}`)
}

export const replayChecks = (input: DoctorInput): Promise<Check[]> =>
  Promise.all(input.replays.map((folder) => folderCheck(resolve(folder), input.dbPath)))
