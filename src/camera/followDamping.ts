import { MathUtils, type Vector3 } from "three"

const SNAP_DISTANCE = 10

const INSTANT = 0.001

export type FollowDamping = {
  horizontalTime: number
  verticalTime: number
  verticalMargin: number
}

export type PlayerFooting = { onSomething: boolean; restingLookHeight: number }

export function dampFollow(
  followed: Vector3,
  live: Vector3,
  footing: PlayerFooting,
  damping: FollowDamping,
  delta: number,
) {
  if (followed.distanceToSquared(live) > SNAP_DISTANCE * SNAP_DISTANCE) {
    followed.copy(live)
    return followed
  }
  const targetHeight = footing.onSomething
    ? live.y
    : MathUtils.clamp(footing.restingLookHeight, live.y - damping.verticalMargin, live.y)
  const across = keepUp(damping.horizontalTime, delta)
  followed.x += (live.x - followed.x) * across
  followed.z += (live.z - followed.z) * across
  followed.y += (targetHeight - followed.y) * keepUp(damping.verticalTime, delta)
  return followed
}

export function keepUp(followTime: number, delta: number) {
  if (followTime <= INSTANT) return 1
  return 1 - Math.exp(-delta / followTime)
}
