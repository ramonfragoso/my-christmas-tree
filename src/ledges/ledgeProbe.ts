import { Vector3 } from "three"
import { aimRay, type PhysicsWorld, type SceneRay } from "@/world/sceneQueries"
import type { LedgeTuning } from "./useLedgeTuning"

const ABOVE_BAND = 0.1

const LOWEST_LEDGE = 0.02

const FLAT_ENOUGH = 0.7

const UPRIGHT_ENOUGH = 0.3

const BELOW_TOP = 0.1

const WALL_SLACK = 0.1

const SOLID = true

const DOWN = new Vector3(0, -1, 0)

export type LedgeRays = { down: SceneRay; wall: SceneRay; filter: number }

export type LedgeProbeTrace = {
  active: boolean
  downFrom: Vector3
  downTo: Vector3
  downHit: boolean
  wallFrom: Vector3
  wallTo: Vector3
  wallHit: boolean
}

export const ledgeTrace: LedgeProbeTrace = {
  active: false,
  downFrom: new Vector3(),
  downTo: new Vector3(),
  downHit: false,
  wallFrom: new Vector3(),
  wallTo: new Vector3(),
  wallHit: false,
}

export const ledgeFound = {
  height: 0,
  wallPoint: new Vector3(),
  wallNormal: new Vector3(),
}

export function probeLedge(
  world: PhysicsWorld,
  rays: LedgeRays,
  feet: Vector3,
  direction: Vector3,
  bodyRadius: number,
  tuning: LedgeTuning,
) {
  const lookAhead = bodyRadius + tuning.ledgeReach
  const bandTop = Math.max(tuning.ledgeGrabHigh, tuning.ledgeAssistHeight) + ABOVE_BAND
  const downLength = bandTop - LOWEST_LEDGE
  ledgeTrace.active = true
  ledgeTrace.downFrom.copy(feet).addScaledVector(direction, lookAhead).y += bandTop
  ledgeTrace.downTo.copy(ledgeTrace.downFrom).y -= downLength
  ledgeTrace.wallHit = false
  ledgeTrace.wallFrom.copy(feet)
  ledgeTrace.wallTo.copy(feet)

  const top = world.castRayAndGetNormal(
    aimRay(rays.down, ledgeTrace.downFrom, DOWN),
    downLength,
    SOLID,
    rays.filter,
  )
  ledgeTrace.downHit = top !== null && top.normal.y > FLAT_ENOUGH
  if (!top || !ledgeTrace.downHit) return false
  const height = bandTop - top.timeOfImpact
  ledgeTrace.downTo.copy(ledgeTrace.downFrom).y -= top.timeOfImpact

  const wallLength = lookAhead + WALL_SLACK
  ledgeTrace.wallFrom.copy(feet).y += Math.max(height - BELOW_TOP, height / 2)
  ledgeTrace.wallTo.copy(ledgeTrace.wallFrom).addScaledVector(direction, wallLength)
  const wall = world.castRayAndGetNormal(
    aimRay(rays.wall, ledgeTrace.wallFrom, direction),
    wallLength,
    SOLID,
    rays.filter,
  )
  ledgeTrace.wallHit = wall !== null && Math.abs(wall.normal.y) < UPRIGHT_ENOUGH
  if (!wall || !ledgeTrace.wallHit) return false
  ledgeTrace.wallTo.copy(ledgeTrace.wallFrom).addScaledVector(direction, wall.timeOfImpact)

  ledgeFound.height = height
  ledgeFound.wallPoint.copy(ledgeTrace.wallTo)
  ledgeFound.wallNormal.set(wall.normal.x, 0, wall.normal.z).normalize()
  return true
}
