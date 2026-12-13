import type { FrameRow } from '../derive/frameRows.js'

export type FrameColumn = { key: keyof FrameRow; column: string; type: 'INTEGER' | 'REAL'; description: string }

export const FRAME_COLUMNS: readonly FrameColumn[] = [
  { key: 'x', column: 'x', type: 'REAL', description: 'x position of the player' },
  { key: 'y', column: 'y', type: 'REAL', description: 'y position of the player' },
  { key: 'percent', column: 'percent', type: 'REAL', description: 'damage percent' },
  { key: 'stocks', column: 'stocks', type: 'INTEGER', description: 'stocks remaining' },
  { key: 'state', column: 'state_id', type: 'INTEGER', description: 'action state id' },
  { key: 'stateCounter', column: 'state_counter', type: 'REAL', description: 'frames spent in the current action state' },
  { key: 'facing', column: 'facing', type: 'INTEGER', description: '1 facing right, -1 facing left' },
  { key: 'airborne', column: 'airborne', type: 'INTEGER', description: '1 when airborne' },
  { key: 'shield', column: 'shield', type: 'REAL', description: 'shield size (60 is full)' },
  { key: 'jumps', column: 'jumps', type: 'INTEGER', description: 'jumps remaining' },
  { key: 'hitlag', column: 'hitlag', type: 'REAL', description: 'hitlag frames remaining' },
  { key: 'offstage', column: 'offstage', type: 'INTEGER', description: '1 when offstage by the stage geometry rule' },
  { key: 'dx', column: 'dx', type: 'REAL', description: 'opponent x minus own x' },
  { key: 'dy', column: 'dy', type: 'REAL', description: 'opponent y minus own y' },
  { key: 'distance', column: 'distance', type: 'REAL', description: 'distance to the opponent' },
  { key: 'stickX', column: 'stick_x', type: 'REAL', description: 'main stick x input' },
  { key: 'stickY', column: 'stick_y', type: 'REAL', description: 'main stick y input' },
  { key: 'cStickX', column: 'c_stick_x', type: 'REAL', description: 'c-stick x input' },
  { key: 'cStickY', column: 'c_stick_y', type: 'REAL', description: 'c-stick y input' },
  { key: 'trigger', column: 'trigger_value', type: 'REAL', description: 'analog trigger input' },
  { key: 'buttons', column: 'buttons', type: 'INTEGER', description: 'button bitmask' },
  { key: 'lastAttack', column: 'last_attack', type: 'INTEGER', description: 'move id of the last attack this player landed' },
  { key: 'lastHitBy', column: 'last_hit_by', type: 'INTEGER', description: 'player index that last hit this player' },
  { key: 'lastGroundId', column: 'last_ground_id', type: 'INTEGER', description: 'id of the last ground touched' },
]
