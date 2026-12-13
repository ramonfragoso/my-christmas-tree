import { Euler, type Quaternion, type Vector3 } from "three"
import type { OrbitView } from "@/player/orbitView"

const TURN_THEN_TILT = "YXZ"

const BEND_SHARPNESS = 4

const facing = new Euler()

export type Framing = { distance: number; shoulder: number }

export type BoomLimits = { nearest: number; clearance: number }

export function boomAbove(distance: number, elevation: number, limits: BoomLimits) {
  const nearest = Math.min(limits.nearest, distance)
  const drop = Math.max(-Math.sin(elevation), 0)
  if (drop === 0) return distance
  const reachOfGround = Math.max(limits.clearance, 0) / drop
  if (reachOfGround <= nearest) return nearest
  const crowding = Math.pow(distance / reachOfGround, BEND_SHARPNESS)
  return Math.max(distance / Math.pow(1 + crowding, 1 / BEND_SHARPNESS), nearest)
}

export function followPosition(
  target: Vector3,
  lookAt: Vector3,
  view: OrbitView,
  { distance, shoulder }: Framing,
) {
  const across = Math.cos(view.elevation) * distance
  return target.set(
    lookAt.x + Math.sin(view.yaw) * across + Math.cos(view.yaw) * shoulder,
    lookAt.y + Math.sin(view.elevation) * distance,
    lookAt.z + Math.cos(view.yaw) * across - Math.sin(view.yaw) * shoulder,
  )
}

export function followFacing(target: Quaternion, view: OrbitView) {
  return target.setFromEuler(facing.set(-view.elevation, view.yaw, 0, TURN_THEN_TILT))
}
