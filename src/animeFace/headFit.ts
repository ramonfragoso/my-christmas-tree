import { Box3, type Object3D, Vector3, type Vector3Tuple } from "three"
import type { AnimeFace } from "./AnimeFace"

export type HeadFit = { center: Vector3; radius: number; metersPerUnit: number }

const AXES = 3

const HALF = 0.5

const offsetInAnchor = new Vector3()

const fittedCenter = new Vector3()

export function measureHead(headMesh: Object3D, anchor: Object3D, modelRoot: Object3D): HeadFit {
  modelRoot.updateWorldMatrix(true, true)
  const box = new Box3().setFromObject(headMesh)
  const halfSize = box.getSize(new Vector3()).multiplyScalar(HALF)
  const center = anchor.worldToLocal(box.getCenter(new Vector3()))
  const metersPerUnit = anchor.getWorldScale(new Vector3()).x
  return { center, radius: (halfSize.x + halfSize.y + halfSize.z) / AXES, metersPerUnit }
}

export function fitFaceToHead(
  face: AnimeFace,
  head: HeadFit,
  centerOffset: Vector3Tuple,
  radius: number,
) {
  offsetInAnchor
    .fromArray(centerOffset)
    .applyEuler(face.root.rotation)
    .divideScalar(head.metersPerUnit)
  fittedCenter.copy(head.center).add(offsetInAnchor)
  face.setHeadFit(fittedCenter, radius / head.metersPerUnit)
}
