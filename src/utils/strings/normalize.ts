export const normalizeName = (text: string): string => text.toLowerCase().replace(/[^a-z0-9]/g, '')

export const quoteIfNeeded = (text: string): string => (/^[A-Za-z_][A-Za-z0-9_]*$/.test(text) ? text : JSON.stringify(text))
