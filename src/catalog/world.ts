import { f, type EventKindSpec } from './types.js'

export const WORLD_KINDS: readonly EventKindSpec[] = [
  {
    kind: 'item',
    description: 'An item or projectile instance, from first to last frame seen. Projectiles have an owner.',
    by: 'owner port (null for stage or random items)', on: 'opponent of the owner', pct: 'unused',
    fields: [
      f('typeId', 'number', 'raw item type id'), f('spawnId', 'number', 'spawn id'), f('ownerPort', 'number', 'owner port'),
      f('ownerChar', 'character', 'owner character'), f('frames', 'number', 'lifetime'),
      f('startX', 'number', 'start x'), f('startY', 'number', 'start y'), f('endX', 'number', 'end x'), f('endY', 'number', 'end y'),
      f('maxDamage', 'number', 'damage taken by the item'), f('missileType', 'number', 'missile type'),
      f('maxChargePower', 'number', 'charge power'), f('direction', 'string', 'initial direction'),
    ],
  },
  {
    kind: 'stage_event',
    description: 'Stage events: Fountain of Dreams platforms, Whispy, Pokemon Stadium transformations.',
    by: 'unused', on: 'unused', pct: 'unused',
    fields: [f('type', 'string', 'platform, whispy or stadium_transformation'), f('data', 'string', 'raw event data (use json_extract in sql)')],
  },
  {
    kind: 'transform',
    description: 'Internal character change (Sheik and Zelda).',
    by: 'transforming player', on: 'opponent', pct: 'own percent',
    fields: [f('fromInternalChar', 'number', 'internal id before'), f('toInternalChar', 'number', 'internal id after')],
  },
]
