import { type Object3D, Quaternion, Vector3 } from "three"

const parentTurn = new Quaternion()

const turn = new Quaternion()

const axisInParent = new Vector3()

export function rotationInModel(node: Object3D, model: Object3D, target: Quaternion) {
  target.identity()
  for (
    let current: Object3D | null = node;
    current && current !== model;
    current = current.parent
  ) {
    target.premultiply(current.quaternion)
  }
  return target
}

export function rotateInModel(bone: Object3D, model: Object3D, axis: Vector3, angle: number) {
  if (angle === 0 || !bone.parent) return
  rotationInModel(bone.parent, model, parentTurn)
  axisInParent.copy(axis).applyQuaternion(parentTurn.invert())
  turn.setFromAxisAngle(axisInParent, angle)
  bone.quaternion.premultiply(turn)
}
