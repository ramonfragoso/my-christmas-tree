import { Vector3 } from "three"

export const ROPE_SEGMENTS = 16

const FIRST = 0

const PASSES = 12

const JUMPED_AWAY = 3

const EACH_HALF = 0.5

const scratch = new Vector3()

const pull = new Vector3()

export type RopeChain = {
  points: Vector3[]
  previous: Vector3[]
  started: boolean
  passes: number
  relaysAfter: number
}

export type RopeTuning = { ropeLength: number; ropeDamping: number }

export function createRopeChain(
  segments = ROPE_SEGMENTS,
  passes = PASSES,
  relaysAfter = JUMPED_AWAY,
): RopeChain {
  return {
    points: Array.from({ length: segments + 1 }, () => new Vector3()),
    previous: Array.from({ length: segments + 1 }, () => new Vector3()),
    started: false,
    passes,
    relaysAfter,
  }
}

export function stepRopeChain(
  rope: RopeChain,
  from: Vector3,
  to: Vector3,
  gravity: number,
  seconds: number,
  tuning: RopeTuning,
) {
  const last = rope.points.length - 1
  if (!rope.started || rope.points[last].distanceTo(to) > rope.relaysAfter) {
    layStraight(rope, from, to)
  }
  const keep = 1 - tuning.ropeDamping
  const fall = gravity * seconds * seconds
  for (let index = FIRST + 1; index < last; index++) {
    const point = rope.points[index]
    scratch.subVectors(point, rope.previous[index]).multiplyScalar(keep)
    rope.previous[index].copy(point)
    point.add(scratch).y += fall
  }
  rope.points[FIRST].copy(from)
  rope.points[last].copy(to)
  const segment = tuning.ropeLength / last
  for (let pass = 0; pass < rope.passes; pass++) keepLengths(rope.points, segment)
}

function keepLengths(points: Vector3[], segment: number) {
  const last = points.length - 1
  for (let index = FIRST; index < last; index++) {
    const near = points[index]
    const far = points[index + 1]
    pull.subVectors(far, near)
    const length = pull.length()
    if (length <= segment || length === 0) continue
    pull.multiplyScalar((length - segment) / length)
    const nearPinned = index === FIRST
    const farPinned = index + 1 === last
    if (nearPinned && farPinned) continue
    if (nearPinned) far.sub(pull)
    else if (farPinned) near.add(pull)
    else {
      near.addScaledVector(pull, EACH_HALF)
      far.addScaledVector(pull, -EACH_HALF)
    }
  }
}

function layStraight(rope: RopeChain, from: Vector3, to: Vector3) {
  const last = rope.points.length - 1
  rope.points.forEach((point, index) => {
    point.lerpVectors(from, to, index / last)
    rope.previous[index].copy(point)
  })
  rope.started = true
}
