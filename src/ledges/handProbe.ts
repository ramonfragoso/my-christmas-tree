import { MathUtils, Vector3 } from "three"
import { aimRay, type PhysicsWorld, type SceneRay } from "@/world/sceneQueries"
import { ledgeSight } from "./ledgeSight"

export type HandRays = { wall: SceneRay; top: SceneRay; filter: number }

export type HandSpot = { edge: Vector3; outward: Vector3; found: boolean }

export type HandSpacing = { handSpacing: number; minHandSpacing: number }

export type HandPlacement = { handOutFromWall: number; handAboveLedge: number }

export const LEFT_HAND = -1

export const RIGHT_HAND = 1

const NARROWING_STEPS = 4

const WALL_RAY_BACK = 0.25

const WALL_RAY_DEPTH = 0.3

const BELOW_TOP = 0.08

const ONTO_TOP = 0.04

const ABOVE_TOP = 0.2

const UNDER_TOP = 0.2

const FLAT_ENOUGH = 0.7

const UPRIGHT_ENOUGH = 0.3

const SOLID = true

const UP = new Vector3(0, 1, 0)

const DOWN = new Vector3(0, -1, 0)

const along = new Vector3()

const inward = new Vector3()

const from = new Vector3()

export function createHandSpot(): HandSpot {
  return { edge: new Vector3(), outward: new Vector3(), found: false }
}

export function probeHand(
  world: PhysicsWorld,
  rays: HandRays,
  side: number,
  spacing: HandSpacing,
  spot: HandSpot,
) {
  along.crossVectors(UP, ledgeSight.outward).normalize()
  inward.copy(ledgeSight.outward).negate()
  const widest = spacing.handSpacing / 2
  const narrowest = Math.min(spacing.minHandSpacing / 2, widest)
  for (let step = 0; step <= NARROWING_STEPS; step++) {
    const sideways = MathUtils.lerp(widest, narrowest, step / NARROWING_STEPS) * side
    if (findEdge(world, rays, sideways, spot)) return
  }
  spot.found = false
  spot.outward.copy(ledgeSight.outward)
  spot.edge.copy(ledgeSight.wallPoint).addScaledVector(along, narrowest * side).y = ledgeSight.top
}

function findEdge(world: PhysicsWorld, rays: HandRays, sideways: number, spot: HandSpot) {
  from
    .copy(ledgeSight.wallPoint)
    .addScaledVector(along, sideways)
    .addScaledVector(ledgeSight.outward, WALL_RAY_BACK).y = ledgeSight.top - BELOW_TOP
  const wall = world.castRayAndGetNormal(
    aimRay(rays.wall, from, inward),
    WALL_RAY_BACK + WALL_RAY_DEPTH,
    SOLID,
    rays.filter,
  )
  if (!wall || Math.abs(wall.normal.y) >= UPRIGHT_ENOUGH) return false
  spot.outward.set(wall.normal.x, 0, wall.normal.z).normalize()
  spot.edge.copy(from).addScaledVector(inward, wall.timeOfImpact)

  from.copy(spot.edge).addScaledVector(spot.outward, -ONTO_TOP).y = ledgeSight.top + ABOVE_TOP
  const top = world.castRayAndGetNormal(
    aimRay(rays.top, from, DOWN),
    ABOVE_TOP + UNDER_TOP,
    SOLID,
    rays.filter,
  )
  if (!top || top.normal.y <= FLAT_ENOUGH) return false
  spot.edge.y = from.y - top.timeOfImpact
  spot.found = true
  return true
}

export function wristOver(spot: HandSpot, placement: HandPlacement, wrist: Vector3) {
  wrist.copy(spot.edge).addScaledVector(spot.outward, placement.handOutFromWall).y +=
    placement.handAboveLedge
  return wrist
}
