import { Group, type Object3D, Vector3 } from "three"
import { AnimeFace } from "@/animeFace/AnimeFace"
import { measureHead } from "@/animeFace/headFit"

export const FACE_ANCHOR = { mesh: "head", bone: "mixamorigHead", frontTurn: Math.PI }

const MAX_HEAD_RADII_FROM_BONE = 2

export function attachPlayerFace(model: Object3D) {
  const headMesh = nodeNamed(model, FACE_ANCHOR.mesh)
  const bone = nodeNamed(model, FACE_ANCHOR.bone)
  model.updateMatrixWorld(true)
  const mount = mountOnBone(bone, model)
  const head = measureHead(headMesh, mount, model)
  const headCenter = mount.localToWorld(new Vector3().copy(head.center))
  requireFaceOnHead(headCenter, head.radius, bone)
  const face = new AnimeFace()
  face.root.rotation.y = FACE_ANCHOR.frontTurn
  mount.add(face.root)
  return { face, head, headCenter }
}

function requireFaceOnHead(center: Vector3, radius: number, bone: Object3D) {
  const distance = center.distanceTo(bone.getWorldPosition(new Vector3()))
  if (!(radius > 0) || distance > radius * MAX_HEAD_RADII_FROM_BONE)
    throw new Error(
      `The face would sit ${distance.toFixed(2)} m from the "${FACE_ANCHOR.bone}" bone, on a head of radius ${radius.toFixed(2)} m; export the Player Model again`,
    )
}

function nodeNamed(model: Object3D, name: string) {
  const node = model.getObjectByName(name)
  if (!node) throw new Error(`The Player Model has no "${name}" node; export it again`)
  return node
}

function mountOnBone(bone: Object3D, model: Object3D) {
  const mount = new Group()
  mount.name = "faceMount"
  mount.matrixAutoUpdate = false
  mount.matrix.copy(bone.matrixWorld).invert().multiply(model.matrixWorld)
  bone.add(mount)
  model.updateMatrixWorld(true)
  return mount
}
