import { type Object3D, Vector3, type Vector3Tuple } from "three"

type Box = { center: Vector3Tuple; half: Vector3Tuple }

const local = new Vector3()

const nearestPoint = new Vector3()

export function gapToBox(object: Object3D, { center, half }: Box, scale: number, from: Vector3) {
  object.worldToLocal(local.copy(from)).divideScalar(scale)
  nearestPoint.set(
    clampAround(local.x, center[0], half[0]),
    clampAround(local.y, center[1], half[1]),
    clampAround(local.z, center[2], half[2]),
  )
  return local.distanceTo(nearestPoint) * scale
}

function clampAround(value: number, center: number, half: number) {
  return Math.min(Math.max(value, center - half), center + half)
}
