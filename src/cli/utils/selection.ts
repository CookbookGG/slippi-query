import type { Command } from 'commander'
import { selectDb, type DbSelection } from '../../store/dbPath.js'

export const selectionOf = (command: Command): DbSelection => selectDb((command.optsWithGlobals() as { db?: string }).db)
