import type { PlayerFrame } from '../parse/types.js'
import type { Deriver, Perspective } from './types.js'
import { stateName } from '../names/states.js'
import { deriveConfig } from './config.js'
import { makeEvent } from './utils/event.js'
import { perspectivesOf } from './utils/perspectives.js'
import { runsOf } from './utils/runs/runsOf.js'
import { pairwise } from './utils/runs/pairwise.js'
import { round } from './utils/rounding.js'

const base = ({ me, opp }: Perspective, index: number) => ({
  byPort: me.port,
  onPort: opp.port,
  stateId: me.frames[index]!.state,
  pct: round(me.frames[index]!.percent),
  x: round(me.frames[index]!.x),
  y: round(me.frames[index]!.y),
})

const stateRuns = (me: Perspective['me']) => runsOf((f: PlayerFrame) => f.state)(me.frames)

const jumpEvents = (perspective: Perspective) =>
  stateRuns(perspective.me)
    .filter((run) => run.key >= 25 && run.key <= 28)
    .map((run, _i, _all) => {
      const kneeBend = perspective.me.frames[run.start - 1]?.state === 24
      const kneeFrames = kneeBend ? perspective.me.frames.slice(0, run.start).reverse().findIndex((f) => f.state !== 24) : 0
      const aerial = run.key >= 27
      return makeEvent('jump', perspective.me.frames[run.start]!.frame, perspective.me.frames[run.end]!.frame, {
        ...base(perspective, run.start),
        outcome: aerial ? 'aerial' : kneeFrames <= deriveConfig.shortHopMaxKneeBendFrames ? 'short_hop' : 'full_hop',
        payload: {
          aerial,
          kneeBendFrames: kneeFrames,
          direction: run.key === 25 || run.key === 27 ? 'forward' : 'backward',
          jumpsLeft: perspective.me.frames[run.start]!.jumps,
          stateName: stateName(run.key),
          stickX: perspective.me.frames[run.start]!.stickX,
        },
      })
    })

const landingEvents = (perspective: Perspective) =>
  pairwise(perspective.me.frames).flatMap(([before, now], i) =>
    before.airborne && !now.airborne
      ? [
          makeEvent('landing', now.frame, now.frame, {
            ...base(perspective, i + 1),
            outcome: before.state >= 65 && before.state <= 69 ? 'aerial' : 'plain',
            payload: {
              fromState: stateName(before.state),
              landingState: stateName(now.state),
              fallSpeedY: round(now.y - before.y),
              stickY: now.stickY,
              groundId: now.lastGroundId,
            },
          }),
        ]
      : [],
  )

const lCancelEvents = (perspective: Perspective) =>
  pairwise(perspective.me.frames).flatMap(([before, now], i) =>
    now.lCancel !== before.lCancel && (now.lCancel === 1 || now.lCancel === 2)
      ? [
          makeEvent('l_cancel', now.frame, now.frame, {
            ...base(perspective, i + 1),
            outcome: now.lCancel === 1 ? 'success' : 'fail',
            payload: { success: now.lCancel === 1, trigger: now.trigger, buttons: now.buttons },
          }),
        ]
      : [],
  )

const runEvents = (perspective: Perspective, kind: string, state: number) =>
  stateRuns(perspective.me)
    .filter((run) => run.key === state)
    .map((run) =>
      makeEvent(kind, perspective.me.frames[run.start]!.frame, perspective.me.frames[run.end]!.frame, {
        ...base(perspective, run.start),
        outcome: perspective.me.frames[run.start]!.facing > 0 ? 'right' : 'left',
        payload: {
          frames: run.end - run.start + 1,
          stickX: perspective.me.frames[run.start]!.stickX,
          facing: perspective.me.frames[run.start]!.facing,
          fromState: stateName(perspective.me.frames[run.start - 1]?.state ?? 14),
          oppDistance: round(Math.hypot(perspective.me.frames[run.start]!.x - perspective.opp.frames[run.start]!.x, perspective.me.frames[run.start]!.y - perspective.opp.frames[run.start]!.y)),
        },
      }),
    )

export const deriveJumps: Deriver = (ctx) => perspectivesOf(ctx).flatMap(jumpEvents)
export const deriveLandings: Deriver = (ctx) => perspectivesOf(ctx).flatMap(landingEvents)
export const deriveLCancels: Deriver = (ctx) => perspectivesOf(ctx).flatMap(lCancelEvents)
export const deriveDashes: Deriver = (ctx) => perspectivesOf(ctx).flatMap((p) => runEvents(p, 'dash', 20))
export const deriveTurnarounds: Deriver = (ctx) => perspectivesOf(ctx).flatMap((p) => runEvents(p, 'turnaround', 18))
