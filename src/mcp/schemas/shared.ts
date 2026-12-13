import { z } from 'zod'

export const scopeField = z
  .array(z.string())
  .optional()
  .describe('Working set: absolute paths of .slp files and/or directories. Only these games are searched, and any not yet indexed are indexed first. Omit to search everything indexed.')

export const textResult = (value: unknown) => ({
  content: [{ type: 'text' as const, text: JSON.stringify(value, (_key, v) => (typeof v === 'bigint' ? Number(v) : v), 2) }],
})

export const errorResult = (error: unknown) => ({
  isError: true as const,
  content: [{ type: 'text' as const, text: error instanceof Error ? error.message : String(error) }],
})
