import { databaseChecks } from './checks/database.js'
import { mcpChecks } from './checks/mcp.js'
import { replayChecks } from './checks/replays.js'
import { runtimeChecks } from './checks/runtime.js'
import type { Check, DoctorInput, DoctorReport, Status } from './types.js'

const countBy = (checks: readonly Check[]): Record<Status, number> =>
  checks.reduce<Record<Status, number>>((totals, check) => ({ ...totals, [check.status]: totals[check.status] + 1 }), { pass: 0, warn: 0, fail: 0 })

export const runDoctor = async (input: DoctorInput): Promise<DoctorReport> => {
  const groups = await Promise.all([runtimeChecks(), databaseChecks(input), mcpChecks(input), replayChecks(input)])
  const checks = groups.flat()
  const counts = countBy(checks)
  return { ok: counts.fail === 0, counts, checks }
}
