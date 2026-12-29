import { MathUtils, Vector3 } from "three"
import { aimRay, type PhysicsWorld, type SceneRay, type SceneryTest } from "@/world/sceneQueries"
import type { LedgeTuning } from "./useLedgeTuning"

const ABOVE_BAND = 0.1

const LOWEST_LEDGE = 0.02

const FLAT_ENOUGH = 0.7

const UPRIGHT_ENOUGH = 0.3

const BELOW_TOP = 0.1

const WALL_SLACK = 0.1

const SOLID = true

const DOWN = new Vector3(0, -1, 0)

const UP = new Vector3(0, 1, 0)

const FAN_FROM_THE_MIDDLE = [0, 0.5, -0.5, 1, -1]

const direction = new Vector3()

export type LedgeRays = {
  down: SceneRay
  wall: SceneRay
  filter: number
  groups: number
  scenery: SceneryTest
}

export type LedgeProbeTrace = {
  cast: boolean
  downFrom: Vector3
  downTo: Vector3
  downHit: boolean
  wallFrom: Vector3
  wallTo: Vector3
  wallHit: boolean
}

export const ledgeTrace = {
  active: false,
  probes: FAN_FROM_THE_MIDDLE.map(createProbeTrace),
}

function createProbeTrace(): LedgeProbeTrace {
  return {
    cast: false,
    downFrom: new Vector3(),
    downTo: new Vector3(),
    downHit: false,
    wallFrom: new Vector3(),
    wallTo: new Vector3(),
    wallHit: false,
  }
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
  front: Vector3,
  bodyRadius: number,
  tuning: LedgeTuning,
) {
  const halfAngle = MathUtils.degToRad(tuning.ledgeAngle) / 2
  ledgeTrace.active = true
  for (const trace of ledgeTrace.probes) trace.cast = false
  return FAN_FROM_THE_MIDDLE.some((share, index) => {
    direction.copy(front).applyAxisAngle(UP, share * halfAngle)
    return probeAlong(world, rays, feet, bodyRadius, tuning, ledgeTrace.probes[index])
  })
}

export function wallRayLength(bodyRadius: number, tuning: LedgeTuning) {
  return bodyRadius + tuning.ledgeReach + WALL_SLACK
}

function probeAlong(
  world: PhysicsWorld,
  rays: LedgeRays,
  feet: Vector3,
  bodyRadius: number,
  tuning: LedgeTuning,
  trace: LedgeProbeTrace,
) {
  const lookAhead = bodyRadius + tuning.ledgeReach
  trace.cast = true
  const bandTop = Math.max(tuning.ledgeGrabHigh, tuning.ledgeAssistHeight) + ABOVE_BAND
  const downLength = bandTop - LOWEST_LEDGE
  trace.downFrom.copy(feet).addScaledVector(direction, lookAhead).y += bandTop
  trace.downTo.copy(trace.downFrom).y -= downLength
  trace.wallHit = false
  trace.wallFrom.copy(feet)
  trace.wallTo.copy(feet)

  const top = world.castRayAndGetNormal(
    aimRay(rays.down, trace.downFrom, DOWN),
    downLength,
    SOLID,
    rays.filter,
    rays.groups,
    undefined,
    undefined,
    rays.scenery,
  )
  trace.downHit = top !== null && top.normal.y > FLAT_ENOUGH
  if (!top || !trace.downHit) return false
  const height = bandTop - top.timeOfImpact
  trace.downTo.copy(trace.downFrom).y -= top.timeOfImpact

  const wallLength = wallRayLength(bodyRadius, tuning)
  trace.wallFrom.copy(feet).y += Math.max(height - BELOW_TOP, height / 2)
  trace.wallTo.copy(trace.wallFrom).addScaledVector(direction, wallLength)
  const wall = world.castRayAndGetNormal(
    aimRay(rays.wall, trace.wallFrom, direction),
    wallLength,
    SOLID,
    rays.filter,
    rays.groups,
    undefined,
    undefined,
    rays.scenery,
  )
  trace.wallHit = wall !== null && Math.abs(wall.normal.y) < UPRIGHT_ENOUGH
  if (!wall || !trace.wallHit) return false
  trace.wallTo.copy(trace.wallFrom).addScaledVector(direction, wall.timeOfImpact)

  ledgeFound.height = height
  ledgeFound.wallPoint.copy(trace.wallTo)
  ledgeFound.wallNormal.set(wall.normal.x, 0, wall.normal.z).normalize()
  return true
}
