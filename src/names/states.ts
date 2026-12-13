const LOW_STATES =
  'DeadDown DeadLeft DeadRight DeadUp DeadUpStar DeadUpStarIce DeadUpFall DeadUpFallHitCamera DeadUpFallHitCameraFlat DeadUpFallIce DeadUpFallHitCameraIce Sleep Rebirth RebirthWait Wait WalkSlow WalkMiddle WalkFast Turn TurnRun Dash Run RunDirect RunBrake KneeBend JumpF JumpB JumpAerialF JumpAerialB Fall FallF FallB FallAerial FallAerialF FallAerialB FallSpecial FallSpecialF FallSpecialB DamageFall Squat SquatWait SquatRv Landing LandingFallSpecial Attack11 Attack12 Attack13 Attack100Start Attack100Loop Attack100End AttackDash AttackS3Hi AttackS3HiS AttackS3S AttackS3LwS AttackS3Lw AttackHi3 AttackLw3 AttackS4Hi AttackS4HiS AttackS4S AttackS4LwS AttackS4Lw AttackHi4 AttackLw4 AttackAirN AttackAirF AttackAirB AttackAirHi AttackAirLw LandingAirN LandingAirF LandingAirB LandingAirHi LandingAirLw DamageHi1 DamageHi2 DamageHi3 DamageN1 DamageN2 DamageN3 DamageLw1 DamageLw2 DamageLw3 DamageAir1 DamageAir2 DamageAir3 DamageFlyHi DamageFlyN DamageFlyLw DamageFlyTop DamageFlyRoll'.split(
    ' ',
  )

const HIGH_STATES =
  'GuardOn Guard GuardOff GuardSetOff GuardReflect DownBoundU DownWaitU DownDamageU DownStandU DownAttackU DownForwardU DownBackU DownSpotU DownBoundD DownWaitD DownDamageD DownStandD DownAttackD DownForwardD DownBackD DownSpotD Passive PassiveStandF PassiveStandB PassiveWall PassiveWallJump PassiveCeil ShieldBreakFly ShieldBreakFall ShieldBreakDownU ShieldBreakDownD ShieldBreakStandU ShieldBreakStandD FuraFura Catch CatchPull CatchDash CatchDashPull CatchWait CatchAttack CatchCut ThrowF ThrowB ThrowHi ThrowLw CapturePulledHi CaptureWaitHi CaptureDamageHi CapturePulledLw CaptureWaitLw CaptureDamageLw CaptureCut CaptureJump CaptureNeck CaptureFoot EscapeF EscapeB Escape EscapeAir ReboundStop Rebound ThrownF ThrownB ThrownHi ThrownLw ThrownLwWomen Pass Ottotto OttottoWait FlyReflectWall FlyReflectCeil StopWall StopCeil MissFoot CliffCatch CliffWait CliffClimbSlow CliffClimbQuick CliffEscapeSlow CliffEscapeQuick CliffAttackSlow CliffAttackQuick CliffJumpSlow1 CliffJumpSlow2 CliffJumpQuick1 CliffJumpQuick2 AppealR AppealL'.split(
    ' ',
  )

const HIGH_START = 178
const HIGH_END = HIGH_START + HIGH_STATES.length - 1

export const stateName = (id: number): string =>
  LOW_STATES[id] ?? (id >= HIGH_START && id <= HIGH_END ? HIGH_STATES[id - HIGH_START]! : id >= 341 ? `Special_${id}` : `State_${id}`)

export const stateIdByName = (name: string): number | undefined => {
  const lower = name.toLowerCase()
  const found = [...LOW_STATES.map((n, i) => [n, i] as const), ...HIGH_STATES.map((n, i) => [n, i + HIGH_START] as const)].find(
    ([n]) => n.toLowerCase() === lower,
  )
  return found?.[1]
}

export const allStateNames = (): { id: number; name: string }[] => [
  ...LOW_STATES.map((name, id) => ({ id, name })),
  ...HIGH_STATES.map((name, i) => ({ id: i + HIGH_START, name })),
]
