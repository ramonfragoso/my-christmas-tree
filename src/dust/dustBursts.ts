import { MathUtils, Vector3 } from "three"
import { createPuff, type PuffPool } from "./puffPool"

const FULL_TURN = Math.PI * 2

const SLOWEST_PUFF = 0.55

const SMALLEST_PUFF = 0.7

const SHORTEST_LIFE = 0.75

const UPWARD_SHARE = 0.12

const SIDEWAYS_SHARE = 0.6

const RING_UNEVENNESS = 0.6

const BORN_WITHIN_STEP = 0.06

const BORN_WITHIN_RING = 0.18

export type BurstShape = {
  count: number
  size: number
  opacity: number
  life: number
  spread: number
}

const puff = createPuff()

const sideways = new Vector3()

const outward = new Vector3()

export function raiseTrail(
  pool: PuffPool,
  now: number,
  at: Vector3,
  heading: Vector3,
  shape: BurstShape,
) {
  sideways.set(-heading.z, 0, heading.x)
  for (let index = 0; index < shape.count; index++) {
    const speed = shape.spread * MathUtils.randFloat(SLOWEST_PUFF, 1)
    puff.velocity
      .copy(heading)
      .negate()
      .addScaledVector(sideways, MathUtils.randFloatSpread(2) * SIDEWAYS_SHARE)
      .multiplyScalar(speed)
    raisePuff(pool, now, at, BORN_WITHIN_STEP, shape)
  }
}

export function raiseRing(pool: PuffPool, now: number, at: Vector3, shape: BurstShape) {
  const turn = Math.random() * FULL_TURN
  for (let index = 0; index < shape.count; index++) {
    const unevenness = MathUtils.randFloatSpread(RING_UNEVENNESS)
    const angle = turn + ((index + unevenness) / shape.count) * FULL_TURN
    outward.set(Math.cos(angle), 0, Math.sin(angle))
    puff.velocity.copy(outward).multiplyScalar(shape.spread * MathUtils.randFloat(SLOWEST_PUFF, 1))
    raisePuff(pool, now, at, BORN_WITHIN_RING, shape)
  }
}

export function weakened(shape: BurstShape, strength: number, weakest: number): BurstShape {
  const share = MathUtils.lerp(weakest, 1, strength)
  return {
    count: Math.max(Math.round(shape.count * share), 1),
    size: shape.size * share,
    opacity: shape.opacity * share,
    life: shape.life * share,
    spread: shape.spread * share,
  }
}

function raisePuff(
  pool: PuffPool,
  now: number,
  at: Vector3,
  within: number,
  { size, opacity, life, spread }: BurstShape,
) {
  puff.velocity.y = spread * UPWARD_SHARE * Math.random()
  puff.at.copy(at)
  puff.at.x += MathUtils.randFloatSpread(within)
  puff.at.z += MathUtils.randFloatSpread(within)
  puff.size = size * MathUtils.randFloat(SMALLEST_PUFF, 1)
  puff.opacity = opacity
  puff.life = life * MathUtils.randFloat(SHORTEST_LIFE, 1)
  pool.raise(puff, now)
}
