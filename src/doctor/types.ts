import type { DbSource } from '../store/dbPath.js'

export type Status = 'pass' | 'warn' | 'fail'

export type Check = { area: string; name: string; status: Status; detail: string; fix?: string }

export type DoctorInput = { dbPath: string; dbSource: DbSource | 'server'; replays: string[] }

export type DoctorReport = { ok: boolean; counts: Record<Status, number>; checks: Check[] }
