import { slippi } from '../parse/slippiJs.js'

const { characters, moves, stages } = slippi

export const characterName = (id: number): string => characters.getCharacterShortName(id)

export const playableCharacters = (): { id: number; name: string; shortName: string }[] =>
  characters.getAllCharacters('playable').map(({ id, name, shortName }) => ({ id, name, shortName }))

export const moveName = (id: number): string => moves.getMoveShortName(id)

export const moveFullName = (id: number): string => moves.getMoveName(id)

export const stageName = (id: number): string => stages.getStageName(id)

export const versionStages = (): { id: number; name: string }[] =>
  stages.getStages('vs').map(({ id, name }) => ({ id, name }))
