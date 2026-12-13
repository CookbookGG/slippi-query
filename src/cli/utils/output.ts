export const print = (value: unknown): void => console.log(JSON.stringify(value, (_k, v) => (typeof v === 'bigint' ? Number(v) : v), 2))
