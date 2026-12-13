import type { FileRow } from '../store/files.js'

export type IndexPlan = { toIndex: { path: string; fingerprint: string }[]; skipped: string[] }

export const planIndexWork = (
  paths: readonly string[],
  known: Record<string, FileRow>,
  fingerprintOf: (path: string) => string,
  deriveVersion: string,
  force: boolean,
): IndexPlan => {
  const entries = paths.map((path) => ({ path, fingerprint: fingerprintOf(path) }))
  const isCurrent = ({ path, fingerprint }: { path: string; fingerprint: string }): boolean =>
    !force && known[path]?.fingerprint === fingerprint && known[path]?.derive_version === deriveVersion
  return { toIndex: entries.filter((entry) => !isCurrent(entry)), skipped: entries.filter(isCurrent).map((entry) => entry.path) }
}
