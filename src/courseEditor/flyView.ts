import { Euler, MathUtils, Quaternion, Vector3, type Vector3Tuple } from "three"

const LOOK_ORDER = "YXZ"

const LOWEST_PITCH = -1.5

const HIGHEST_PITCH = 1.5

const BEHIND_SPAWN = 12

const ABOVE_SPAWN = 7

const LOOK_DOWN = -0.45

const FOCUS_DISTANCE = 8

export const flyView = {
  position: new Vector3(0, ABOVE_SPAWN, BEHIND_SPAWN),
  yaw: 0,
  pitch: LOOK_DOWN,
}

const orientation = new Euler(0, 0, 0, LOOK_ORDER)

const facing = new Quaternion()

const forward = new Vector3()

export function flyFacing() {
  return facing.setFromEuler(orientation.set(flyView.pitch, flyView.yaw, 0, LOOK_ORDER))
}

export function flyForward() {
  return forward.set(0, 0, -1).applyQuaternion(flyFacing())
}

export function turnFlyView(sideways: number, upward: number) {
  flyView.yaw -= sideways
  flyView.pitch = MathUtils.clamp(flyView.pitch - upward, LOWEST_PITCH, HIGHEST_PITCH)
}

export function viewFromBehind([x, y, z]: Vector3Tuple, yawDegrees: number) {
  const yaw = MathUtils.degToRad(yawDegrees)
  flyView.yaw = yaw
  flyView.pitch = LOOK_DOWN
  flyView.position.set(
    x + Math.sin(yaw) * BEHIND_SPAWN,
    y + ABOVE_SPAWN,
    z + Math.cos(yaw) * BEHIND_SPAWN,
  )
}

export function focusOn(target: Vector3Tuple) {
  flyView.position.fromArray(target).addScaledVector(flyForward(), -FOCUS_DISTANCE)
}

export function pointAhead(distance: number) {
  const ahead = flyForward()
  const across = Math.hypot(ahead.x, ahead.z) || 1
  return [
    flyView.position.x + (ahead.x / across) * distance,
    flyView.position.z + (ahead.z / across) * distance,
  ] as const
}
