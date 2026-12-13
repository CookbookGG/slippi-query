import type { Check, Status } from '../types.js'

const make = (status: Status) => (area: string, name: string, detail: string, fix?: string): Check => ({ area, name, status, detail, ...(fix === undefined ? {} : { fix }) })

export const pass = make('pass')

export const warn = make('warn')

export const fail = make('fail')

export const attempt = async <T>(run: () => T | Promise<T>): Promise<{ ok: true; value: T } | { ok: false; message: string }> => {
  try {
    return { ok: true, value: await run() }
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message.split('\n')[0]! : String(error) }
  }
}
