import { Vector3 } from "three"

export const ROPE_SEGMENTS = 16

const ROPE_POINTS = ROPE_SEGMENTS + 1

const FIRST = 0

const LAST = ROPE_SEGMENTS

const PASSES = 12

const JUMPED_AWAY = 3

const EACH_HALF = 0.5

const scratch = new Vector3()

const pull = new Vector3()

export type RopeChain = {
  points: Vector3[]
  previous: Vector3[]
  started: boolean
}

export type RopeTuning = { ropeLength: number; ropeDamping: number }

export function createRopeChain(): RopeChain {
  return {
    points: Array.from({ length: ROPE_POINTS }, () => new Vector3()),
    previous: Array.from({ length: ROPE_POINTS }, () => new Vector3()),
    started: false,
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
  if (!rope.started || rope.points[LAST].distanceTo(to) > JUMPED_AWAY) layStraight(rope, from, to)
  const keep = 1 - tuning.ropeDamping
  const fall = gravity * seconds * seconds
  for (let index = FIRST + 1; index < LAST; index++) {
    const point = rope.points[index]
    scratch.subVectors(point, rope.previous[index]).multiplyScalar(keep)
    rope.previous[index].copy(point)
    point.add(scratch).y += fall
  }
  rope.points[FIRST].copy(from)
  rope.points[LAST].copy(to)
  const segment = tuning.ropeLength / ROPE_SEGMENTS
  for (let pass = 0; pass < PASSES; pass++) keepLengths(rope.points, segment)
}

function keepLengths(points: Vector3[], segment: number) {
  for (let index = FIRST; index < LAST; index++) {
    const near = points[index]
    const far = points[index + 1]
    pull.subVectors(far, near)
    const length = pull.length()
    if (length <= segment || length === 0) continue
    pull.multiplyScalar((length - segment) / length)
    const nearPinned = index === FIRST
    const farPinned = index + 1 === LAST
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
  rope.points.forEach((point, index) => {
    point.lerpVectors(from, to, index / ROPE_SEGMENTS)
    rope.previous[index].copy(point)
  })
  rope.started = true
}
