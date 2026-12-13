import type { Db } from './openDb.js'
import type { EventRow } from '../derive/types.js'
import type { FrameRow } from '../derive/frameRows.js'
import type { GameRecord } from '../parse/types.js'
import { FRAME_COLUMNS } from './frameColumns.js'

const insertGame = (db: Db, fileId: number, record: GameRecord): number =>
  Number(
    db
      .prepare(
        `INSERT INTO games (file_id, start_at, stage_id, duration, end_method, winner_port, replay_version, platform, meta)
         VALUES (@fileId, @startAt, @stageId, @duration, @endMethod, @winnerPort, @replayVersion, @platform, @meta)`,
      )
      .run({
        fileId,
        startAt: record.startAt,
        stageId: record.stageId,
        duration: record.durationFrames,
        endMethod: record.endMethod,
        winnerPort: record.winnerPort,
        replayVersion: record.replayVersion,
        platform: record.platform,
        meta: JSON.stringify(record.meta),
      }).lastInsertRowid,
  )

const insertPlayers = (db: Db, gameId: number, record: GameRecord): void => {
  const statement = db.prepare(
    `INSERT INTO players (game_id, port, char_id, costume, tag, name, code, start_stocks, meta)
     VALUES (@gameId, @port, @charId, @costume, @tag, @name, @code, @startStocks, @meta)`,
  )
  record.players.forEach((player) => statement.run({ ...player, gameId, meta: JSON.stringify(player.meta) }))
}

const insertEvents = (db: Db, gameId: number, events: EventRow[]): void => {
  const statement = db.prepare(
    `INSERT INTO events (game_id, kind, start_frame, end_frame, by_port, on_port, by_char, on_char, move_id, state_id, pct, outcome, x, y, payload)
     VALUES (@gameId, @kind, @startFrame, @endFrame, @byPort, @onPort, @byChar, @onChar, @moveId, @stateId, @pct, @outcome, @x, @y, @payload)`,
  )
  events.forEach((event) => statement.run({ ...event, gameId, payload: JSON.stringify(event.payload) }))
}

const insertFrames = (db: Db, gameId: number, rows: FrameRow[]): void => {
  const columns = FRAME_COLUMNS.map((c) => c.column)
  const statement = db.prepare(
    `INSERT INTO frames (game_id, port, frame, ${columns.join(', ')}) VALUES (?, ?, ?, ${columns.map(() => '?').join(', ')})`,
  )
  rows.forEach((row) => statement.run(gameId, row.port, row.frame, ...FRAME_COLUMNS.map((c) => row[c.key])))
}

export type GameWrite = { record: GameRecord; events: EventRow[]; frames: FrameRow[] }

export const writeGame = (db: Db, fileId: number, write: GameWrite): number =>
  db.transaction(() => {
    const gameId = insertGame(db, fileId, write.record)
    insertPlayers(db, gameId, write.record)
    insertEvents(db, gameId, write.events)
    insertFrames(db, gameId, write.frames)
    return gameId
  })()
