import { existsSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { unique } from '../../utils/arrays/basics.js'

const isSlp = (path: string): boolean => path.toLowerCase().endsWith('.slp')

const isDirectory = (path: string): boolean => {
  try {
    return statSync(path).isDirectory()
  } catch {
    return false
  }
}

const listDirectory = (directory: string, recursive: boolean): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const full = join(directory, entry.name)
    return entry.isDirectory() ? (recursive ? listDirectory(full, recursive) : []) : isSlp(full) ? [full] : []
  })

export const walkSlp = (paths: readonly string[], recursive = true): string[] =>
  unique(paths.map((path) => resolve(path)).flatMap((path) => (isDirectory(path) ? listDirectory(path, recursive) : isSlp(path) && existsSync(path) ? [path] : []))).sort()
