import { MathUtils, Vector3 } from "three"
import { aimRay, type PhysicsWorld } from "@/world/sceneQueries"
import { createHandSpot, findEdge, type HandSpacing } from "./handProbe"
import { ledgeFound, type LedgeRays } from "./ledgeProbe"
import type { LedgeTuning } from "./useLedgeTuning"

const BELOW_TOP = 0.1

const UPRIGHT_ENOUGH = 0.3

const FACING_PASSES = 2

const HAND_HALF_WIDTH = 0.08

const EDGE_STEP = 0.1

const EDGE_REFINEMENTS = 4

const FARTHEST_SIDESTEP = 0.5

const HANG_GAP = 0.02

const SOLID = true

const UP = new Vector3(0, 1, 0)

const DOWN = new Vector3(0, -1, 0)

const from = new Vector3()

const inward = new Vector3()

const along = new Vector3()

const triedSpot = createHandSpot()

export const ledgeHold = {
  top: 0,
  center: new Vector3(),
  outward: new Vector3(),
  handSpacing: 0,
}

export function findHold(
  world: PhysicsWorld,
  rays: LedgeRays,
  feet: Vector3,
  longestReach: number,
  spacing: HandSpacing,
) {
  ledgeHold.top = feet.y + ledgeFound.height
  ledgeHold.outward.copy(ledgeFound.wallNormal)
  ledgeHold.center.copy(ledgeFound.wallPoint)
  centerOnBody(world, rays, feet, longestReach)
  along.crossVectors(UP, ledgeHold.outward).normalize()

  const towardFound = from.copy(ledgeFound.wallPoint).sub(ledgeHold.center).dot(along)
  const start = firstHoldable(world, rays, towardFound)
  if (start === null) return false
  const farthest = spacing.handSpacing + HAND_HALF_WIDTH
  const left = holdableUntil(world, rays, start, -farthest) + HAND_HALF_WIDTH
  const right = holdableUntil(world, rays, start, farthest) - HAND_HALF_WIDTH

  const handSpacing = Math.min(spacing.handSpacing, right - left)
  const sidestep =
    handSpacing < spacing.handSpacing
      ? (left + right) / 2
      : MathUtils.clamp(0, left + handSpacing / 2, right - handSpacing / 2)
  if (Math.abs(sidestep) > FARTHEST_SIDESTEP) return false
  ledgeHold.handSpacing = Math.max(handSpacing, spacing.minHandSpacing)
  ledgeHold.center.addScaledVector(along, sidestep)
  return true
}

export function hangsClearOfGround(
  world: PhysicsWorld,
  rays: LedgeRays,
  bodyRadius: number,
  tuning: LedgeTuning,
) {
  hangingBody(bodyRadius, from).y = ledgeHold.top - BELOW_TOP
  const ground = world.castRay(
    aimRay(rays.down, from, DOWN),
    tuning.hangHeight - BELOW_TOP + tuning.hangClearance,
    SOLID,
    rays.filter,
    rays.groups,
    undefined,
    undefined,
    rays.scenery,
  )
  return ground === null
}

export function hangingBody(bodyRadius: number, target: Vector3) {
  return target.copy(ledgeHold.center).addScaledVector(ledgeHold.outward, bodyRadius + HANG_GAP)
}

function centerOnBody(world: PhysicsWorld, rays: LedgeRays, feet: Vector3, longestReach: number) {
  const { center, outward, top } = ledgeHold
  for (let pass = 0; pass < FACING_PASSES; pass++) {
    from.copy(feet).y = top - BELOW_TOP
    inward.copy(outward).negate()
    const wall = world.castRayAndGetNormal(
      aimRay(rays.wall, from, inward),
      longestReach,
      SOLID,
      rays.filter,
      rays.groups,
      undefined,
      undefined,
      rays.scenery,
    )
    if (!wall || wall.timeOfImpact === 0 || Math.abs(wall.normal.y) >= UPRIGHT_ENOUGH) {
      const gap = from.sub(center).dot(outward)
      center.copy(feet).addScaledVector(outward, -gap).y = top
      return
    }
    center.copy(from).addScaledVector(inward, wall.timeOfImpact).y = top
    outward.set(wall.normal.x, 0, wall.normal.z).normalize()
  }
}

function holdableAt(world: PhysicsWorld, rays: LedgeRays, sideways: number) {
  return findEdge(world, rays, ledgeHold, sideways, triedSpot)
}

function firstHoldable(world: PhysicsWorld, rays: LedgeRays, towardFound: number) {
  const steps = Math.ceil(Math.abs(towardFound) / EDGE_STEP)
  for (let step = 0; step <= steps; step++) {
    const sideways = steps === 0 ? 0 : (towardFound * step) / steps
    if (holdableAt(world, rays, sideways)) return sideways
  }
  return null
}

function holdableUntil(world: PhysicsWorld, rays: LedgeRays, start: number, farthest: number) {
  const steps = Math.ceil(Math.abs(farthest) / EDGE_STEP)
  let reached = start
  for (let step = 1; step <= steps; step++) {
    const tried = start + (farthest * step) / steps
    if (!holdableAt(world, rays, tried)) return refineEnd(world, rays, reached, tried)
    reached = tried
  }
  return reached
}

function refineEnd(world: PhysicsWorld, rays: LedgeRays, holdable: number, missing: number) {
  for (let pass = 0; pass < EDGE_REFINEMENTS; pass++) {
    const middle = (holdable + missing) / 2
    if (holdableAt(world, rays, middle)) holdable = middle
    else missing = middle
  }
  return holdable
}
