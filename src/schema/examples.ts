export type Example = { question: string; sql: string }

const SHINE_JOIN = `JOIN aliases a ON a.kind = 'move' AND a.alias = 'shine' AND a.ref_id = h.move_id AND (a.char_id IS NULL OR a.char_id = h.by_char)`

export const EXAMPLES: Example[] = [
  {
    question: 'Candidate Fox edgeguards on Marth: Marth went offstage after being hit and Fox hit him again offstage. Candidates only; check the frames before calling one an edgeguard',
    sql: `SELECT * FROM (SELECT o.path, o.start_frame, o.end_frame, o.outcome, o.pct, o.start_at,
  (SELECT COUNT(*) FROM hit_events h WHERE h.game_id = o.game_id AND h.by_port = o.by_port AND h.on_port = o.on_port AND h.offstage = 1 AND h.start_frame BETWEEN o.start_frame AND o.end_frame) AS offstage_hits
FROM offstage_after_hit_events o
WHERE o.by_character = 'Fox' AND o.on_character = 'Marth')
WHERE offstage_hits > 0
ORDER BY start_at LIMIT 25`,
  },
  {
    question: 'Fox hitting Marth offstage with a shine',
    sql: `SELECT h.path, h.start_frame, h.end_frame
FROM hit_events h
${SHINE_JOIN}
WHERE h.by_character = 'Fox' AND h.on_character = 'Marth' AND h.offstage = 1`,
  },
  {
    question: 'What can I do after uptilting Fox above 40%? (next hit by the same attacker within 60 frames)',
    sql: `SELECT CASE WHEN h.gap_frames <= 60 THEN h.next_move_name ELSE '(none)' END AS next_move, COUNT(*) AS n
FROM hit_followups h
JOIN aliases a ON a.kind = 'move' AND a.alias = 'utilt' AND a.ref_id = h.move_id AND (a.char_id IS NULL OR a.char_id = h.by_char)
WHERE h.on_character = 'Fox' AND h.pct >= 40
GROUP BY 1 ORDER BY n DESC`,
  },
  {
    question: 'How does Fox react to that uptilt?',
    sql: `SELECT exit_action, COUNT(*) AS n FROM hit_events WHERE move_name = 'utilt' AND on_character = 'Fox' AND pct >= 40 GROUP BY exit_action ORDER BY n DESC`,
  },
  {
    question: 'How do offstage stretches after a hit end, Fox vs Marth, split by whether Fox hit him again offstage',
    sql: `SELECT o.outcome, o.attacker_hits > 0 AS hit_again, COUNT(*) AS n
FROM offstage_after_hit_events o
WHERE o.by_character = 'Fox' AND o.on_character = 'Marth'
GROUP BY 1, 2 ORDER BY n DESC`,
  },
  {
    question: 'Marth fthrow into fair on Fox below 30%',
    sql: `SELECT h1.path, h1.start_frame, h2.start_frame AS end_frame
FROM hit_events h1 JOIN hit_events h2 ON h2.game_id = h1.game_id AND h2.by_port = h1.by_port AND h2.on_port = h1.on_port AND h2.start_frame BETWEEN h1.start_frame + 1 AND h1.start_frame + 40
WHERE h1.by_character = 'Marth' AND h1.on_character = 'Fox' AND h1.move_name = 'fthrow' AND h1.pct < 30 AND h2.move_name = 'fair'`,
  },
  {
    question: 'Jigglypuff getting killed early',
    sql: `SELECT path, start_frame, pct, last_move FROM death_events WHERE on_character = 'Jigglypuff' AND pct < 80 ORDER BY pct`,
  },
  {
    question: 'My offstage shines (replace the connect code)',
    sql: `SELECT h.path, h.start_frame, h.end_frame, h.damage FROM hit_events h
${SHINE_JOIN}
WHERE h.by_code = 'ABCD#123' AND h.offstage = 1 LIMIT 20`,
  },
  {
    question: 'What do Marths do off the ledge against Fox, and do they get punished within 30 frames?',
    sql: `SELECT l.ledge_option, COUNT(*) AS n, SUM(EXISTS (SELECT 1 FROM hit_events h WHERE h.game_id = l.game_id AND h.on_port = l.by_port AND h.start_frame BETWEEN l.end_frame AND l.end_frame + 30)) AS punished
FROM ledge_grab_events l WHERE l.by_character = 'Marth' AND l.on_character = 'Fox' GROUP BY l.ledge_option`,
  },
  {
    question: 'Distance between the players around a specific moment',
    sql: `SELECT frame, self_x, self_y, opp_x, opp_y, distance FROM v_frame_pairs WHERE game_id = 1 AND self_port = 1 AND frame BETWEEN 1000 AND 1060`,
  },
  {
    question: 'Frames where Fox is below the stage and within 30 units of the opponent',
    sql: `SELECT path, game_id, port, frame, x, y, distance FROM v_frames WHERE character = 'Fox' AND offstage = 1 AND y < -10 AND distance < 30 LIMIT 50`,
  },
  {
    question: 'Every action a player took in a time window',
    sql: `SELECT start_frame, state_name, option, frames FROM state_change_events WHERE game_id = 1 AND by_port = 1 AND start_frame BETWEEN 1000 AND 1200 ORDER BY start_frame`,
  },
  {
    question: 'Which moves does each character use most, and how often do they land?',
    sql: `SELECT by_character, move_name, COUNT(*) AS used, SUM(outcome = 'landed') AS landed FROM move_events WHERE move_name IS NOT NULL GROUP BY 1, 2 ORDER BY used DESC LIMIT 30`,
  },
  {
    question: 'L-cancel success rate by player code',
    sql: `SELECT by_code, COUNT(*) AS attempts, ROUND(100.0 * SUM(success) / COUNT(*), 1) AS success_pct FROM l_cancel_events GROUP BY by_code`,
  },
  {
    question: 'Export clips: any query that returns path, start_frame and end_frame (optional label) works with select_clips',
    sql: `SELECT path, start_frame, end_frame, 'offstage ' || outcome AS label FROM offstage_after_hit_events WHERE by_character = 'Fox' AND on_character = 'Marth' LIMIT 20`,
  },
]
