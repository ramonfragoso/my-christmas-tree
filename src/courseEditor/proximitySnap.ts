import { Vector3 } from "three"
import type { ItemBox } from "./itemBoxes"

export type MovableAxes = readonly [boolean, boolean, boolean]

export type MetSide = {
  center: Vector3
  normal: Vector3
  across: Vector3
  along: Vector3
}

export type NearbySnap = {
  shift: Vector3
  snapped: [boolean, boolean, boolean]
  met: MetSide | null
  metKey: string
}

type Flush = {
  axis: number
  direction: Vector3
  distance: number
  neighbour: number
  facing: Vector3
  side: number
}

const PARALLEL = 0.9999

const SMALLEST_MOVE_SHARE = 0.25

const MOVED_AXIS_SHARE = 0.01

const FLOOR = -1

const SIDES = [-1, 1]

const UP = new Vector3(0, 1, 0)

const ACROSS_FLOOR = new Vector3(1, 0, 0)

const ALONG_FLOOR = new Vector3(0, 0, 1)

const WORLD_AXES = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)]

export function snapNearby(
  moving: ItemBox,
  neighbours: readonly ItemBox[],
  movable: MovableAxes,
  reach: number,
): NearbySnap {
  const axes = axesOf(moving)
  const neighbourAxes = neighbours.map(axesOf)
  const flushes = axes.flatMap((direction, axis) => {
    const share = movableShare(direction, movable)
    if (share < SMALLEST_MOVE_SHARE) return []
    const best = closestFlush(moving, axis, direction, neighbours, neighbourAxes, reach)
    return best ? [best] : []
  })
  const used = movable.filter(Boolean).length === 1 ? closestOf(flushes) : flushes
  const shift = new Vector3()
  const snapped: [boolean, boolean, boolean] = [false, false, false]
  for (const flush of used) {
    shift.add(moveAlong(flush.direction, flush.distance, movable))
    markMoved(flush.direction, movable, snapped)
  }
  const met = closestOf(used.filter((flush) => flush.neighbour !== FLOOR))[0]
  if (met) {
    alignEdges(moving, axes, neighbours[met.neighbour], neighbourAxes[met.neighbour], {
      used,
      movable,
      reach,
      shift,
      snapped,
    })
  }
  const first = met ?? closestOf(used)[0]
  return {
    shift,
    snapped,
    met: first ? metSideOf(first, moving.center.clone().add(shift), moving, neighbours) : null,
    metKey: first ? `${first.neighbour}:${first.axis}:${first.side}` : "",
  }
}

function closestFlush(
  moving: ItemBox,
  axis: number,
  direction: Vector3,
  neighbours: readonly ItemBox[],
  neighbourAxes: readonly Vector3[][],
  reach: number,
): Flush | null {
  const candidates = neighbours.flatMap((neighbour, index) =>
    flushesWith(moving, axis, direction, neighbour, neighbourAxes[index], index, reach),
  )
  const floor = floorFlush(moving, axis, direction, reach)
  return closestOf(floor ? [...candidates, floor] : candidates)[0] ?? null
}

function flushesWith(
  moving: ItemBox,
  axis: number,
  direction: Vector3,
  neighbour: ItemBox,
  axes: readonly Vector3[],
  index: number,
  reach: number,
): Flush[] {
  const parallel = axes.findIndex((other) => Math.abs(other.dot(direction)) > PARALLEL)
  if (parallel === -1 || !facesOverlap(moving, axis, neighbour, axes, reach)) return []
  const facing = axes[parallel].clone().multiplyScalar(Math.sign(axes[parallel].dot(direction)))
  const middle = moving.center.dot(direction)
  const half = moving.half.getComponent(axis)
  const center = neighbour.center.dot(direction)
  const reachOut = neighbour.half.getComponent(parallel)
  return SIDES.flatMap((side) => {
    const distance = center - side * reachOut - (middle + side * half)
    if (Math.abs(distance) > reach) return []
    return [
      {
        axis,
        direction,
        distance,
        neighbour: index,
        facing,
        side,
      },
    ]
  })
}

function floorFlush(
  moving: ItemBox,
  axis: number,
  direction: Vector3,
  reach: number,
): Flush | null {
  const upward = direction.dot(UP)
  if (Math.abs(upward) < PARALLEL) return null
  const bottom = moving.center.y - moving.half.getComponent(axis)
  const rise = -bottom
  if (Math.abs(rise) > reach) return null
  return {
    axis,
    direction,
    distance: rise * Math.sign(upward),
    neighbour: FLOOR,
    facing: UP,
    side: -1,
  }
}

function facesOverlap(
  moving: ItemBox,
  axis: number,
  neighbour: ItemBox,
  neighbourAxes: readonly Vector3[],
  reach: number,
) {
  const axes = axesOf(moving)
  return axes.every((direction, other) => {
    if (other === axis) return true
    const middle = moving.center.dot(direction)
    const half = moving.half.getComponent(other)
    const center = neighbour.center.dot(direction)
    const spread = extentAlong(neighbour, neighbourAxes, direction)
    return middle + half > center - spread - reach && middle - half < center + spread + reach
  })
}

type Alignment = {
  used: readonly Flush[]
  movable: MovableAxes
  reach: number
  shift: Vector3
  snapped: [boolean, boolean, boolean]
}

function alignEdges(
  moving: ItemBox,
  axes: readonly Vector3[],
  neighbour: ItemBox,
  neighbourAxes: readonly Vector3[],
  { used, movable, reach, shift, snapped }: Alignment,
) {
  axes.forEach((direction, axis) => {
    if (used.some((flush) => flush.axis === axis)) return
    if (movableShare(direction, movable) < SMALLEST_MOVE_SHARE) return
    const parallel = neighbourAxes.findIndex((other) => Math.abs(other.dot(direction)) > PARALLEL)
    if (parallel === -1) return
    const middle = moving.center.dot(direction) + shift.dot(direction)
    const half = moving.half.getComponent(axis)
    const center = neighbour.center.dot(direction)
    const reachOut = neighbour.half.getComponent(parallel)
    const lowEdge = center - reachOut - (middle - half)
    const highEdge = center + reachOut - (middle + half)
    const distance = Math.abs(lowEdge) <= Math.abs(highEdge) ? lowEdge : highEdge
    if (Math.abs(distance) > reach) return
    shift.add(moveAlong(direction, distance, movable))
    markMoved(direction, movable, snapped)
  })
}

function metSideOf(
  flush: Flush,
  movedCenter: Vector3,
  moving: ItemBox,
  neighbours: readonly ItemBox[],
): MetSide {
  if (flush.neighbour === FLOOR) {
    const axes = axesOf(moving)
    return {
      center: new Vector3(movedCenter.x, 0, movedCenter.z),
      normal: UP.clone(),
      across: ACROSS_FLOOR.clone().multiplyScalar(extentAlong(moving, axes, ACROSS_FLOOR)),
      along: ALONG_FLOOR.clone().multiplyScalar(extentAlong(moving, axes, ALONG_FLOOR)),
    }
  }
  const neighbour = neighbours[flush.neighbour]
  const axes = axesOf(neighbour)
  const parallel = axes.findIndex((axis) => Math.abs(axis.dot(flush.direction)) > PARALLEL)
  const others = [0, 1, 2].filter((axis) => axis !== parallel)
  const out = flush.facing.clone().multiplyScalar(flush.side)
  return {
    center: neighbour.center.clone().addScaledVector(out, -neighbour.half.getComponent(parallel)),
    normal: out.negate(),
    across: axes[others[0]].clone().multiplyScalar(neighbour.half.getComponent(others[0])),
    along: axes[others[1]].clone().multiplyScalar(neighbour.half.getComponent(others[1])),
  }
}

function axesOf({ turn }: ItemBox) {
  return WORLD_AXES.map((axis) => axis.clone().applyQuaternion(turn))
}

function extentAlong(box: ItemBox, axes: readonly Vector3[], direction: Vector3) {
  return axes.reduce(
    (spread, axis, index) => spread + box.half.getComponent(index) * Math.abs(axis.dot(direction)),
    0,
  )
}

function movableShare(direction: Vector3, movable: MovableAxes) {
  return direction
    .toArray()
    .reduce((share, part, axis) => share + (movable[axis] ? part * part : 0), 0)
}

function moveAlong(direction: Vector3, distance: number, movable: MovableAxes) {
  const share = movableShare(direction, movable)
  const parts = direction.toArray().map((part, axis) => (movable[axis] ? part : 0))
  return new Vector3().fromArray(parts).multiplyScalar(distance / share)
}

function markMoved(direction: Vector3, movable: MovableAxes, snapped: boolean[]) {
  direction.toArray().forEach((part, axis) => {
    if (movable[axis] && Math.abs(part) > MOVED_AXIS_SHARE) snapped[axis] = true
  })
}

function closestOf(flushes: readonly Flush[]) {
  if (flushes.length === 0) return []
  return [
    flushes.reduce((best, flush) =>
      Math.abs(flush.distance) < Math.abs(best.distance) ? flush : best,
    ),
  ]
}
