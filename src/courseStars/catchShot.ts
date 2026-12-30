import { MathUtils, Vector3 } from "three"
import { isCalm } from "@/options/settings"
import type { OrbitView } from "@/player/orbitView"
import { playerSpot } from "@/player/playerSpot"
import type { StarCatchTuning } from "./useStarCatchTuning"

const STAR_SHARE = 0.55

const SHOT_ELEVATION = 0.12

const SETTLED = 0.002

const HIGHEST_TILT = 1.2

const beside = new Vector3()

const swung: OrbitView = { yaw: 0, elevation: 0 }

const tilted: OrbitView = { yaw: 0, elevation: 0 }

export const catchShot = {
  watching: false,
  starting: false,
  swing: 0,
  weight: 0,
  rising: 0,
  tilt: 0,
  caughtAt: new Vector3(),
  star: new Vector3(),
  pivotBeside: (pivot: Vector3) => beside.lerpVectors(pivot, catchShot.caughtAt, STAR_SHARE),
}

export function watchStar(at: Vector3) {
  catchShot.starting = true
  catchShot.watching = true
  catchShot.rising = 0
  catchShot.caughtAt.copy(at)
  catchShot.star.copy(at)
}

export function stopWatchingStar() {
  catchShot.watching = false
}

export function advanceCatchShot({ cameraTime, cameraTilt }: StarCatchTuning, seconds: number) {
  const goal = catchShot.watching && !isCalm() ? 1 : 0
  const keep = Math.exp(-seconds / cameraTime)
  catchShot.weight = settled(MathUtils.lerp(goal, catchShot.weight, keep))
  const tilt = goal * catchShot.rising * cameraTilt
  catchShot.tilt = settled(MathUtils.lerp(tilt, catchShot.tilt, keep))
  return catchShot.weight
}

export function swungBeside(view: OrbitView, sideAngle: number, weight: number) {
  if (catchShot.starting) {
    catchShot.starting = false
    catchShot.swing = swingToSee(view, MathUtils.degToRad(sideAngle))
  }
  if (weight === 0) return view
  swung.yaw = view.yaw + catchShot.swing * weight
  swung.elevation = MathUtils.lerp(view.elevation, SHOT_ELEVATION, weight)
  return swung
}

function swingToSee(view: OrbitView, side: number) {
  const { feet } = playerSpot
  const { caughtAt } = catchShot
  const behindPlayer = Math.atan2(feet.x - caughtAt.x, feet.z - caughtAt.z)
  const off = MathUtils.euclideanModulo(view.yaw - behindPlayer + Math.PI, 2 * Math.PI) - Math.PI
  const wanted = Math.abs(off) >= side ? off : off < 0 ? -side : side
  return wanted - off
}

export function tiltTowardStar(view: OrbitView, from: Vector3, weight: number) {
  if (weight === 0 && catchShot.tilt === 0) return view
  const { star } = catchShot
  const away = Math.hypot(star.x - from.x, star.z - from.z)
  const upToStar = Math.max(-Math.atan2(star.y - from.y, away), -HIGHEST_TILT)
  tilted.yaw = view.yaw
  tilted.elevation = MathUtils.lerp(view.elevation, upToStar, catchShot.tilt)
  return tilted
}

function settled(value: number) {
  if (value < SETTLED) return 0
  return value > 1 - SETTLED ? 1 : value
}
