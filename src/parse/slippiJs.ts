import { createRequire } from 'node:module'

type SlippiModule = typeof import('@slippi/slippi-js/node')

export const slippi = createRequire(import.meta.url)('@slippi/slippi-js/node') as SlippiModule
