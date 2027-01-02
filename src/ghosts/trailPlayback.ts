import { Vector3 } from "three"
import type { GhostMotion } from "./ghostAnimator"
import { createSpot, SPOT_MILLISECONDS, type Trail, type TrailSpot } from "./trail"

const PLACED_BEYOND = 4

const MILLISECONDS = 1000

const HALF_TURN = Math.PI

const FULL_TURN = Math.PI * 2

export type GhostPlace = GhostMotion & { feet: Vector3; yaw: number; ended: boolean }

export function createPlayback(trail: Trail) {
  const spots = [createSpot(), createSpot(), createSpot(), createSpot()]
  const place: GhostPlace = {
    feet: new Vector3(),
    yaw: 0,
    groundSpeed: 0,
    upwardSpeed: 0,
    grounded: true,
    hanging: false,
    ended: false,
  }

  return function placeAt(milliseconds: number) {
    const passed = Math.max(milliseconds, 0) / SPOT_MILLISECONDS
    const index = Math.min(Math.floor(passed), trail.length - 1)
    const share = Math.min(passed - index, 1)
    spots.forEach((spot, offset) => trail.at(index + offset - 1, spot))
    const [before, from, to, after] = spots
    const placed = distance(from, to) > PLACED_BEYOND
    const smooth = !placed && distance(before, from) < PLACED_BEYOND
    const flying = spots.every((spot) => !spot.grounded && !spot.hanging)
    const curved = smooth && distance(to, after) < PLACED_BEYOND ? curve : line
    const { feet } = place
    if (placed) feet.set(from.x, from.y, from.z)
    else {
      feet.set(
        curved(before.x, from.x, to.x, after.x, share),
        (flying ? curved : line)(before.y, from.y, to.y, after.y, share),
        curved(before.z, from.z, to.z, after.z, share),
      )
    }
    place.yaw = from.yaw + shortestTurn(to.yaw - from.yaw) * share
    place.grounded = from.grounded
    place.hanging = from.hanging
    place.ended = passed >= trail.length - 1
    const perSecond = placed || place.ended ? 0 : MILLISECONDS / SPOT_MILLISECONDS
    place.groundSpeed = Math.hypot(to.x - from.x, to.z - from.z) * perSecond
    place.upwardSpeed = (to.y - from.y) * perSecond
    return place
  }
}

function distance(from: TrailSpot, to: TrailSpot) {
  return Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z)
}

function line(_before: number, from: number, to: number, _after: number, share: number) {
  return from + (to - from) * share
}

function curve(before: number, from: number, to: number, after: number, share: number) {
  const leaving = (to - before) / 2
  const arriving = (after - from) / 2
  const squared = share * share
  const cubed = squared * share
  return (
    (2 * cubed - 3 * squared + 1) * from +
    (cubed - 2 * squared + share) * leaving +
    (3 * squared - 2 * cubed) * to +
    (cubed - squared) * arriving
  )
}

function shortestTurn(turn: number) {
  return ((((turn + HALF_TURN) % FULL_TURN) + FULL_TURN) % FULL_TURN) - HALF_TURN
}
