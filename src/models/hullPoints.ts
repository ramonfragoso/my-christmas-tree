import type { BufferGeometry } from "three"
import { Vector3 } from "three"

export type HullBins = {
  around: number
  up: number
  fromShare?: number
  reachDown?: boolean
}

const NONE = -1

const FULL_TURN = Math.PI * 2

export function outerHullPoints(
  geometry: BufferGeometry,
  { around, up, fromShare = 0, reachDown = false }: HullBins,
): Vector3[] {
  const position = geometry.getAttribute("position")
  const box = boundsOf(geometry)
  const bottom = box.min.y + (box.max.y - box.min.y) * fromShare
  const height = box.max.y - bottom
  const farthest = new Array<number>(around * up).fill(NONE)
  const reach = new Array<number>(around * up).fill(0)
  let highest = NONE

  for (let index = 0; index < position.count; index++) {
    const x = position.getX(index)
    const y = position.getY(index)
    const z = position.getZ(index)
    if (y < bottom) continue
    if (highest === NONE || y > position.getY(highest)) highest = index
    const bin = binOf(x, y - bottom, z, height, around, up)
    const distance = x * x + z * z
    if (distance <= reach[bin]) continue
    reach[bin] = distance
    farthest[bin] = index
  }

  const points = farthest
    .filter((index) => index !== NONE)
    .map((index) => new Vector3().fromBufferAttribute(position, index))
  if (highest !== NONE) points.push(new Vector3().fromBufferAttribute(position, highest))
  if (reachDown) points.push(...lowestBand(farthest, position, around, box.min.y))
  return points
}

function boundsOf(geometry: BufferGeometry) {
  if (!geometry.boundingBox) geometry.computeBoundingBox()
  return geometry.boundingBox!
}

function binOf(x: number, rise: number, z: number, height: number, around: number, up: number) {
  const turn = (Math.atan2(z, x) + Math.PI) / FULL_TURN
  const side = Math.min(around - 1, Math.floor(turn * around))
  const level = Math.min(up - 1, Math.floor((rise / height) * up))
  return level * around + side
}

function lowestBand(
  farthest: number[],
  position: ReturnType<BufferGeometry["getAttribute"]>,
  around: number,
  downTo: number,
) {
  return farthest
    .slice(0, around)
    .filter((index) => index !== NONE)
    .map((index) => new Vector3(position.getX(index), downTo, position.getZ(index)))
}

export function flattenPoints(points: readonly Vector3[], transform: (point: Vector3) => void) {
  const flat = new Float32Array(points.length * 3)
  const scratch = new Vector3()
  points.forEach((point, index) => {
    transform(scratch.copy(point))
    scratch.toArray(flat, index * 3)
  })
  return flat
}
