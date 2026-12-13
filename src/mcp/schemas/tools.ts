import { z } from 'zod'
import { scopeField } from './shared.js'

export const indexFilesInput = {
  paths: z.array(z.string()).min(1).describe('Absolute paths of .slp files and/or directories'),
  recursive: z.boolean().optional().describe('Recurse into directories (default true)'),
  force: z.boolean().optional().describe('Re-index files even when unchanged'),
}

export const indexStatusInput = { paths: scopeField }

export const describeSchemaInput = { kind: z.string().optional().describe('Only describe this event kind') }

export const sqlInput = {
  sql: z.string().describe('A single SELECT (or WITH ... SELECT) statement in SQLite dialect'),
  scope: scopeField,
  limit: z.number().int().min(1).max(1000).optional().describe('Max rows returned (default 100)'),
}

export const selectClipsInput = {
  sql: z.string().describe('SELECT returning columns path (or file), start_frame (or frame), optionally end_frame and label'),
  scope: scopeField,
  padBefore: z.number().int().min(0).optional().describe('Frames before each clip (default 90)'),
  padAfter: z.number().int().min(0).optional().describe('Frames after each clip (default 60)'),
  maxClips: z.number().int().min(1).max(1000).optional(),
}
