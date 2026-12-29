import { MathUtils, type Vector3 } from "three"
import { readGamepad } from "@/input/gamepad"
import type { OrbitView } from "@/player/orbitView"
import { playerSpot } from "@/player/playerSpot"
import { stageSize } from "@/touch/stage"
import type { WardrobeTuning } from "./useWardrobeTuning"
import { isWardrobeOpen, type WardrobeTab, wardrobeTab } from "./wardrobePanel"

export type ShotFraming = { distance: number; shoulder: number; lift: number }

const TABS_NEAR_THE_HEAD: readonly WardrobeTab[] = ["hair", "face", "skin"]

const RADIANS_PER_PIXEL = 0.012

const RESTING_ELEVATION = 0.05

const SETTLED = 0.002

export const wardrobeShot = {
  weight: 0,
  close: 0,
  towardWardrobe: 0,
  turn: 0,
  covered: 0,
  framing: { distance: 0, shoulder: 0, lift: 0 } as ShotFraming,
}

export function startWardrobeShot(wardrobe: Vector3) {
  const { feet } = playerSpot
  wardrobeShot.towardWardrobe = Math.atan2(feet.x - wardrobe.x, feet.z - wardrobe.z)
  wardrobeShot.turn = 0
}

export function keepClearOfPanel(coveredPixels: number) {
  wardrobeShot.covered = coveredPixels
}

export function turnWithDrag(pixels: number) {
  wardrobeShot.turn += pixels * RADIANS_PER_PIXEL
}

export function dressingYaw() {
  return isWardrobeOpen() ? wardrobeShot.towardWardrobe + Math.PI + wardrobeShot.turn : null
}

export function advanceWardrobeShot(view: OrbitView, tuning: WardrobeTuning, seconds: number) {
  const open = isWardrobeOpen()
  const keep = Math.exp(-seconds / tuning.shotTime)
  wardrobeShot.weight = settle(MathUtils.lerp(open ? 1 : 0, wardrobeShot.weight, keep))
  if (wardrobeShot.weight === 0) return 0
  const nearHead = TABS_NEAR_THE_HEAD.includes(wardrobeTab())
  wardrobeShot.close = MathUtils.lerp(nearHead ? 1 : 0, wardrobeShot.close, keep)
  if (open) {
    wardrobeShot.turn += readGamepad().rightStick.x * tuning.turnRate * seconds
    view.yaw = turnedToward(view.yaw, wardrobeShot.towardWardrobe, 1 - keep)
    view.elevation = MathUtils.lerp(RESTING_ELEVATION, view.elevation, keep)
  }
  const { framing, close } = wardrobeShot
  framing.distance = MathUtils.lerp(tuning.bodyDistance, tuning.headDistance, close)
  framing.shoulder = centeredBesidePanel(framing.distance, tuning.shotFov)
  framing.lift = MathUtils.lerp(tuning.bodyLift, tuning.headLift, close)
  return MathUtils.smoothstep(wardrobeShot.weight, 0, 1)
}

function centeredBesidePanel(distance: number, fov: number) {
  const halfHeight = distance * Math.tan(MathUtils.degToRad(fov) / 2)
  return (halfHeight * wardrobeShot.covered) / stageSize().height
}

function settle(weight: number) {
  if (weight < SETTLED) return 0
  return weight > 1 - SETTLED ? 1 : weight
}

function turnedToward(from: number, to: number, share: number) {
  const shortest = MathUtils.euclideanModulo(to - from + Math.PI, 2 * Math.PI) - Math.PI
  return from + shortest * share
}
