import type { FileRow } from '../store/files.js'
import { fileNameOf, nameKey } from '../utils/names/fileName.js'

export type WorkItem = { path: string; name: string; fingerprint: string }

export type IndexPlan = { toIndex: WorkItem[]; skipped: string[] }

const firstPerName = (paths: readonly string[]): string[] =>
  [...new Map([...paths].reverse().map((path) => [nameKey(fileNameOf(path)), path] as const)).values()].reverse()

export const planIndexWork = (
  paths: readonly string[],
  known: Record<string, FileRow>,
  fingerprintOf: (path: string) => string,
  deriveVersion: string,
  force: boolean,
): IndexPlan => {
  const entries = firstPerName(paths).map((path) => ({ path, name: fileNameOf(path), fingerprint: fingerprintOf(path) }))
  const isCurrent = ({ name, fingerprint }: WorkItem): boolean =>
    !force && known[nameKey(name)]?.fingerprint === fingerprint && known[nameKey(name)]?.derive_version === deriveVersion
  return { toIndex: entries.filter((entry) => !isCurrent(entry)), skipped: entries.filter(isCurrent).map((entry) => entry.name) }
}
