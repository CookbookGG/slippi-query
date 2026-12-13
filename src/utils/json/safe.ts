export const parseJsonOr = <T>(fallback: T) => (text: string | null): T => {
  if (text === null) return fallback
  try {
    return JSON.parse(text) as T
  } catch {
    return fallback
  }
}
