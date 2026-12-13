import { statSync } from 'node:fs'
import { resolve, sep } from 'node:path'

const isDirectory = (path: string): boolean => {
  try {
    return statSync(path).isDirectory()
  } catch {
    return false
  }
}

const quote = (text: string): string => `'${text.replaceAll("'", "''")}'`

const pathCondition = (path: string): string => {
  const absolute = resolve(path)
  const prefix = absolute.endsWith(sep) ? absolute : absolute + sep
  return isDirectory(absolute) ? `substr(path, 1, ${prefix.length}) = ${quote(prefix)}` : `path = ${quote(absolute)}`
}

export const scopeCondition = (paths: readonly string[] | undefined): string =>
  paths === undefined || paths.length === 0 ? '1' : paths.map(pathCondition).join(' OR ')
