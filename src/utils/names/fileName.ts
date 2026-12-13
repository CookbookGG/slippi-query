import { basename } from 'node:path'

export const fileNameOf = (path: string): string => basename(path)

export const nameKey = (name: string): string => name.toLowerCase()
