import { Quaternion, Vector3 } from "three"
import type { PropFace } from "@/props/usePropLooks"

const FEWEST_SEGMENTS = 16

export const MOST_TETHER_SEGMENTS = 48

const SEGMENTS_PER_METER = 1

const UP = new Vector3(0, 1, 0)

const DISC_FRONT = new Vector3(0, 0, 1)

const faceTurn = new Quaternion()

const facing = new Vector3()

export function rimTopOf(face: PropFace, scale: number, out: Vector3) {
  faceTurn.fromArray(face.turn)
  facing.copy(DISC_FRONT).applyQuaternion(faceTurn)
  out.copy(UP).addScaledVector(facing, -facing.dot(UP))
  if (out.lengthSq() === 0) out.copy(UP)
  return out
    .normalize()
    .multiplyScalar(face.radius)
    .add(facing.fromArray(face.center))
    .multiplyScalar(scale)
}

export function tetherSegmentsFor(length: number) {
  const wanted = Math.round(length * SEGMENTS_PER_METER)
  return Math.min(MOST_TETHER_SEGMENTS, Math.max(FEWEST_SEGMENTS, wanted))
}
