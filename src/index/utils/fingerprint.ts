import { createHash } from 'node:crypto'
import { closeSync, openSync, readSync, statSync } from 'node:fs'

const HEAD_BYTES = 64 * 1024

const headHash = (path: string): string => {
  const fd = openSync(path, 'r')
  const buffer = Buffer.alloc(HEAD_BYTES)
  const read = readSync(fd, buffer, 0, HEAD_BYTES, 0)
  closeSync(fd)
  return createHash('sha1').update(buffer.subarray(0, read)).digest('hex')
}

export const fingerprintOf = (path: string): string => {
  const stat = statSync(path)
  return `${stat.size}:${Math.trunc(stat.mtimeMs)}:${headHash(path)}`
}
